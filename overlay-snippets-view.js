(() => {
  'use strict';
  const CS = globalThis.CleanShelf;
  if (!CS || CS.aborted) return;

  /*
   * overlay-snippets-view.js — refactor slice 3A.6 part a, split out of overlay-snippets.js.
   *
   * JOB OF THIS FILE: building the DOM for one snippet card and one subfolder
   * header, the folder/subfolder drag-and-drop targets, relative timestamps,
   * and subfolder rename/delete writes. The list/grid page renderers join this
   * file in part b (CS.snippetsView grows from 6 to the final 10 members);
   * until then they live in overlay-snippets.js and call these builders
   * late-bound via CS.snippetsView.*.
   *
   * ORDER THAT MUST NOT CHANGE: buildSnippetCard binds its drag listeners and
   * the F1 click handler (copy first, then CS.snippets.startEdit) together on
   * the card element; buildSubfolderHeader binds rename/delete/drop handlers
   * on the header it returns. Moved-item markers and edge auto-scroll are NOT
   * owned here — they belong to CS.snippetsState (3A.2); storage writes go
   * through CS.snippetsState.enqueueWrite + CS.storage so failures surface
   * (Milestone 2.6). This file injects before overlay-snippets.js, so
   * anything from the staying renderers arrives only via CS.snippets.* at
   * CALL time — never capture at load time.
   *
   * VERIFIED: static checks + reviewer diff proving verbatim bodies; browser
   * smoke deferred to the final batch test (user waiver 2026-12-15). NOT
   * battle tested; there is always possibility for bugs.
   *
   * WHERE A BUG WOULD BE, by symptom:
   *   - card time wrong, drag dead, click no longer copies -> buildSnippetCard / timeAgo
   *   - drop lands in wrong folder -> buildSubfolderHeader / bindFolderDragDrop handlers
   *   - subfolder rename/delete writes the wrong list -> renameSubfolder / deleteSubfolder write+load order
   */

  function timeAgo(ts) {
    if (!ts) return '';
    const lang = CS.state.settings.language === 'tr' ? 'tr' : 'en';
    const diff = Date.now() - ts;
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return CS.i18n.t('time_just_now');
    if (mins < 60) return CS.i18n.t('time_minutes', { count: mins });
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return CS.i18n.t('time_hours', { count: hrs });
    const days = Math.floor(hrs / 24);
    if (days < 30) return CS.i18n.t('time_days', { count: days });
    return new Date(ts).toLocaleDateString(lang === 'tr' ? 'tr-TR' : undefined);
  }

  async function renameSubfolder(subfolder, newName) {
    const lang = CS.state.settings.language === 'tr' ? 'tr' : 'en';
    try {
      const snippets = await CS.storage.getSnippets();
      const marker = snippets.find(s => s.id === subfolder.id && s.type === 'subfolder');
      if (!marker) return;

      const oldName = marker.title || '';
      const folder = marker.folder || '';
      const collision = snippets.some(
        s =>
          s.type === 'subfolder' &&
          s.id !== marker.id &&
          (s.folder || '') === folder &&
          (s.title || '').toLocaleLowerCase(lang) === newName.toLocaleLowerCase(lang)
      );
      if (collision) {
        CS.toast.showToast(CS.i18n.t('err_folder_exists'), 'error');
        return;
      }

      marker.title = newName;
      for (const s of snippets) {
        if (s.type !== 'subfolder' && (s.folder || '') === folder && s.subfolder === oldName) {
          s.subfolder = newName;
        }
      }

      await CS.snippetsState.enqueueWrite(() => CS.storage.saveSnippets(snippets));
      if (CS.state.collapsedSubfolders.has(oldName)) {
        CS.state.collapsedSubfolders.delete(oldName);
        CS.state.collapsedSubfolders.add(newName);
      }
      await CS.snippetsPersistence.load();
      CS.toast.showToast(CS.i18n.t('toast_saved'));
    } catch (err) {
      CS.recordError('subfolder/rename', err);
      CS.toast.showToast(CS.i18n.t('err_save'), 'error');
    }
  }

  async function deleteSubfolder(subfolder) {
    try {
      const snippets = await CS.storage.getSnippets();
      const marker = snippets.find(s => s.id === subfolder.id && s.type === 'subfolder');
      const title = marker ? marker.title || '' : subfolder.title || '';
      const folder = marker ? marker.folder || '' : subfolder.folder || '';
      const affectedIds = snippets
        .filter(s => s.type !== 'subfolder' && (s.folder || '') === folder && s.subfolder === title)
        .map(s => s.id);

      const filtered = snippets.filter(s => !(s.type === 'subfolder' && s.id === subfolder.id));
      for (const s of filtered) {
        if (affectedIds.includes(s.id)) delete s.subfolder;
      }

      await CS.snippetsState.enqueueWrite(() => CS.storage.saveSnippets(filtered));
      CS.state.collapsedSubfolders.delete(title);
      await CS.snippetsPersistence.load();
      CS.toast.showToast(
        CS.i18n.t('toast_subfolder_deleted'),
        'success',
        CS.i18n.t('btn_undo'),
        async () => {
          const current = await CS.storage.getSnippets();
          if (marker) current.push(marker);
          for (const s of current) {
            if (affectedIds.includes(s.id) && !s.subfolder) s.subfolder = title;
          }
          await CS.snippetsState.enqueueWrite(() => CS.storage.saveSnippets(current));
          await CS.snippetsPersistence.load();
          CS.toast.showToast(CS.i18n.t('toast_restored'));
        }
      );
    } catch (err) {
      CS.recordError('subfolder/delete', err);
      CS.toast.showToast(CS.i18n.t('err_save'), 'error');
    }
  }

  function buildSubfolderHeader(subfolder) {
    const { el } = CS.dom;
    const header = el('div', 'cs-subfolder-header');
    const isCollapsed = CS.state.collapsedSubfolders.has(subfolder.title);
    header.appendChild(el('span', 'cs-folder-caret', isCollapsed ? '▸' : '▾'));
    header.appendChild(el('span', 'cs-subfolder-title', subfolder.title || CS.i18n.t('untitled')));

    if (CS.snippetsState.getMovedSubfolderId() === subfolder.id) {
      header.classList.add('cs-drop-settle');
      CS.snippetsState.setMovedSubfolderId(null);
    }

    // Reorder: move up/down by one position among same-folder subfolders.
    // Synchronous here (buildSubfolderHeader is not async); disable state comes
    // from the already-loaded CS.state.snippets.
    const stateSnippets = CS.state.snippets || [];
    const siblings = CS.snippetsHelpers.orderedSubfolders(stateSnippets, subfolder.folder);
    const myIdx = siblings.findIndex(s => s.id === subfolder.id);

    const t = CS.i18n && CS.i18n.t ? CS.i18n.t : k => k;
    const upBtn = el('button', 'cs-subfolder-kb cs-subfolder-kb-up', '▲');
    upBtn.type = 'button';
    upBtn.setAttribute('aria-label', t('btn_move_up'));
    upBtn.disabled = myIdx <= 0;
    upBtn.addEventListener('click', e => {
      e.stopPropagation();
      moveSubfolderTo(subfolder, 'up');
    });
    header.appendChild(upBtn);

    const downBtn = el('button', 'cs-subfolder-kb cs-subfolder-kb-down', '▼');
    downBtn.type = 'button';
    downBtn.setAttribute('aria-label', t('btn_move_down'));
    downBtn.disabled = myIdx === siblings.length - 1;
    downBtn.addEventListener('click', e => {
      e.stopPropagation();
      moveSubfolderTo(subfolder, 'down');
    });
    header.appendChild(downBtn);

    // `myIdx` is only used for the disabled state on render; the actual target
    // is recomputed at click time so a stale render can't no-op or move the
    // wrong box.
    async function moveSubfolderTo(sub, direction) {
      try {
        const fresh = await CS.storage.getSnippets();
        CS.snippetsFolders.normalizeSubfolderOrder(fresh, sub.folder);
        const freshSiblings = CS.snippetsHelpers.orderedSubfolders(fresh, sub.folder);
        const curIdx = freshSiblings.findIndex(s => s.id === sub.id);
        const targetIdx = direction === 'up' ? curIdx - 1 : curIdx + 1;
        if (curIdx === -1 || targetIdx < 0 || targetIdx >= freshSiblings.length) return;
        const target = freshSiblings.splice(curIdx, 1)[0];
        freshSiblings.splice(targetIdx, 0, target);
        freshSiblings.forEach((s, idx) => {
          s.sortOrder = idx;
        });
        CS.state.sortMode = 'manual';
        CS.snippetsState.setMovedSubfolderId(target.id);
        await CS.snippetsState.enqueueWrite(() => CS.storage.saveSnippets(fresh));
        await CS.snippetsPersistence.load();
      } catch (err) {
        CS.recordError('subfolder-kb-move', err);
      }
    }

    header.addEventListener('click', () => {
      if (CS.state.collapsedSubfolders.has(subfolder.title)) {
        CS.state.collapsedSubfolders.delete(subfolder.title);
      } else {
        CS.state.collapsedSubfolders.add(subfolder.title);
      }
      renderSnippets();
    });

    header.addEventListener('dblclick', async e => {
      e.stopPropagation();
      const newName = prompt(CS.i18n.t('prompt_rename_subfolder'), subfolder.title || '');
      if (newName !== null && newName.trim() && newName.trim() !== subfolder.title) {
        await renameSubfolder(subfolder, newName.trim());
      }
    });

    header.addEventListener('contextmenu', async e => {
      e.preventDefault();
      e.stopPropagation();
      if (confirm(CS.i18n.t('confirm_delete_subfolder', { name: subfolder.title }))) {
        await deleteSubfolder(subfolder);
      }
    });

    // Header is a snippet drop target only (drag a snippet onto a subfolder
    // header to move it into that subfolder).
    header.addEventListener('dragover', e => {
      e.preventDefault();
      e.stopPropagation();
      e.dataTransfer.dropEffect = 'move';
      header.classList.add('cs-drag-over');
    });
    header.addEventListener('dragleave', e => {
      if (!header.contains(e.relatedTarget)) {
        header.classList.remove('cs-drag-over');
      }
    });
    header.addEventListener('drop', async e => {
      e.preventDefault();
      e.stopPropagation();
      header.classList.remove('cs-drag-over');

      const draggedId = CS.state.draggingSnippetId || e.dataTransfer.getData('text/plain');
      if (!draggedId) return;

      try {
        const snippets = await CS.storage.getSnippets();
        const dragged = snippets.find(s => s.id === draggedId);
        if (dragged && dragged.type !== 'subfolder' && dragged.subfolder !== subfolder.title) {
          dragged.subfolder = subfolder.title;
          dragged.folder = subfolder.folder;

          const maxOrder = Math.max(
            0,
            ...snippets.filter(s => s.subfolder === subfolder.title).map(s => s.sortOrder || 0)
          );
          dragged.sortOrder = maxOrder + 1;

          CS.state.sortMode = 'manual';
          await CS.snippetsState.enqueueWrite(() => CS.storage.saveSnippets(snippets));
          await CS.snippetsPersistence.load();
          CS.toast.showToast(CS.i18n.t('toast_moved', { folder: subfolder.title }));
        }
      } catch (err) {
        CS.recordError('move-subfolder', err);
      }
    });

    return header;
  }

  function buildSnippetCard(snippet) {
    const { el } = CS.dom;
    // (The isSubfolder check and header rendering are now gone, because it's in Chunk 1)

    const cardEl = el('div', 'cs-item');
    cardEl.setAttribute('role', 'button');
    cardEl.setAttribute('tabindex', '0');
    cardEl.title = CS.i18n.t('card_hint');
    cardEl.draggable = true;
    cardEl.dataset.id = snippet.id;
    if (CS.snippetsState.getMovedSnippetId() === snippet.id) {
      cardEl.classList.add('cs-drop-settle');
      CS.snippetsState.setMovedSnippetId(null);
    }
    if (CS.state.editingSnippetId === snippet.id) cardEl.classList.add('cs-editing');
    cardEl.appendChild(el('div', 'cs-item-title', snippet.title || CS.i18n.t('untitled')));
    cardEl.appendChild(el('p', 'cs-item-content', snippet.content || ''));

    const timeStr = timeAgo(snippet.updatedAt || snippet.createdAt);
    if (timeStr) cardEl.appendChild(el('div', 'cs-item-time', timeStr));
    cardEl.appendChild(el('span', 'cs-item-copy', CS.i18n.t('copy')));

    // F1 (targets v1.2.15): primary click copies AND loads the snippet into the edit
    // boxes via the same public entry the right-click Edit uses. The copy is started
    // but NOT awaited so the form always reflects the LAST click even if an older
    // clipboard write resolves late; copy failures still surface through CS.clipboard's
    // own toast. When the view/edit refactor slices move this builder, keep the call
    // late-bound as CS.snippets.startEdit(...) — never capture the function.
    cardEl.addEventListener('click', () => {
      CS.clipboard.copySnippet(snippet);
      CS.snippets.startEdit(snippet);
    });
    cardEl.addEventListener('contextmenu', e => {
      e.preventDefault();
      e.stopPropagation();
      if (CS.ui && CS.ui.contextMenu) {
        CS.ui.contextMenu.show('snippet', snippet, e.clientX, e.clientY);
      }
    });

    cardEl.addEventListener('dragstart', e => {
      CS.state.draggingSnippetId = snippet.id;
      e.dataTransfer.setData('text/plain', snippet.id);
      e.dataTransfer.effectAllowed = 'move';
      setTimeout(() => cardEl.classList.add('cs-dragging'), 0);
    });

    cardEl.addEventListener('dragend', () => {
      CS.snippetsState.stopEdgeScroll();
      CS.state.draggingSnippetId = null;
      cardEl.classList.remove('cs-dragging');
      CS.snippetsHelpers
        .queryOverlay('.cs-drop-before, .cs-drop-after, .cs-drag-over')
        .forEach(el => {
          el.classList.remove('cs-drop-before', 'cs-drop-after', 'cs-drag-over');
        });
    });

    cardEl.addEventListener('dragover', e => {
      e.preventDefault();
      e.stopPropagation();
      e.dataTransfer.dropEffect = 'move';

      CS.snippetsHelpers.queryOverlay('.cs-drop-before, .cs-drop-after').forEach(el => {
        if (el !== cardEl) el.classList.remove('cs-drop-before', 'cs-drop-after');
      });

      const rect = cardEl.getBoundingClientRect();
      const offset = e.clientY - rect.top;

      if (offset < rect.height / 2) {
        cardEl.classList.add('cs-drop-before');
        cardEl.classList.remove('cs-drop-after');
      } else {
        cardEl.classList.add('cs-drop-after');
        cardEl.classList.remove('cs-drop-before');
      }

      // Record pointer Y; the rAF loop handles continuous edge auto-scroll
      CS.snippetsState.startEdgeScroll(e.clientY);
    });

    cardEl.addEventListener('dragleave', () => {
      cardEl.classList.remove('cs-drop-before', 'cs-drop-after');
    });

    // Drop to reorder
    cardEl.addEventListener('drop', async e => {
      e.preventDefault();
      e.stopPropagation();
      CS.snippetsState.stopEdgeScroll();

      const isBefore = cardEl.classList.contains('cs-drop-before');
      cardEl.classList.remove('cs-drop-before', 'cs-drop-after');

      const draggedId = CS.state.draggingSnippetId || e.dataTransfer.getData('text/plain');
      if (!draggedId || draggedId === snippet.id) return;

      try {
        const snippets = await CS.storage.getSnippets();
        const dragged = snippets.find(s => s.id === draggedId);
        if (!dragged) return;

        dragged.folder = snippet.folder;
        dragged.subfolder = snippet.subfolder; // Inherit target's subfolder

        const currentFolderItems = snippets
          .filter(
            s =>
              s.folder === snippet.folder &&
              s.subfolder === snippet.subfolder &&
              s.type !== 'subfolder'
          )
          .sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));

        const targetIdx = currentFolderItems.findIndex(s => s.id === snippet.id);
        let insertIdx = isBefore ? targetIdx : targetIdx + 1;

        const draggedIdx = currentFolderItems.findIndex(s => s.id === draggedId);
        if (draggedIdx !== -1) {
          currentFolderItems.splice(draggedIdx, 1);
          if (draggedIdx < insertIdx) insertIdx--;
        }

        currentFolderItems.splice(insertIdx, 0, dragged);

        currentFolderItems.forEach((s, idx) => {
          s.sortOrder = idx;
        });

        CS.state.sortMode = 'manual';
        CS.snippetsState.setMovedSnippetId(draggedId);
        await CS.snippetsState.enqueueWrite(() => CS.storage.saveSnippets(snippets));
        await CS.snippetsPersistence.load();
      } catch (err) {
        CS.recordError('drag-reorder', err);
      }
    });

    return cardEl;
  }

  function bindFolderDragDrop(element, folderName) {
    if (folderName === CS.constants.UNFILED) return;
    element.addEventListener('dragover', e => {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
      element.classList.add('cs-drag-over');
    });
    element.addEventListener('dragleave', () => {
      element.classList.remove('cs-drag-over');
    });
    element.addEventListener('drop', async e => {
      e.preventDefault();
      e.stopPropagation();
      element.classList.remove('cs-drag-over');
      const snippetId = CS.state.draggingSnippetId || e.dataTransfer.getData('text/plain');
      if (!snippetId) return;

      await CS.snippetsFolders.moveSnippetToFolder(snippetId, folderName);
    });
  }

  function renderFolderList(snippets) {
    const datalist = CS.ui && CS.ui.folderDatalist;
    if (!datalist) return;
    datalist.innerHTML = '';

    const folderSet = new Set(CS.state.folders || []);
    for (const s of snippets) if (s && s.folder) folderSet.add(s.folder);
    const lang = CS.state.settings.language === 'tr' ? 'tr' : 'en';

    for (const f of [...folderSet].sort((a, b) => a.localeCompare(b, lang))) {
      const opt = document.createElement('option');
      opt.value = f;
      datalist.appendChild(opt);
    }
  }

  function renderListView() {
    const { el } = CS.dom;
    const listEl = CS.ui.listEl;
    if (!listEl) return;
    const panel = listEl.parentElement;
    if (panel) {
      const stale = panel.querySelector('.cs-drill-header');
      if (stale) stale.remove();
    }
    listEl.innerHTML = '';
    const snippets = CS.snippetsHelpers.getFilteredSnippets();
    const groups = CS.snippetsHelpers.groupByFolder(snippets);

    if (groups.length === 0) {
      listEl.appendChild(el('p', 'cs-empty', CS.i18n.t('empty_no_snippets')));
      return;
    }

    const frag = document.createDocumentFragment();
    for (const group of groups) {
      const wrap = el('section', 'cs-folder');
      if (CS.state.collapsedFolders.has(group.name)) wrap.classList.add('collapsed');

      const headerBtn = el('button', 'cs-folder-header');
      headerBtn.type = 'button';
      headerBtn.appendChild(
        el('span', 'cs-folder-caret', CS.state.collapsedFolders.has(group.name) ? '▸' : '▾')
      );
      const nameSpan = el('span', null, group.name);
      headerBtn.appendChild(nameSpan);
      headerBtn.appendChild(
        el(
          'span',
          'cs-folder-count',
          group.subfolders > 0
            ? `${group.snippetCount} · ${group.subfolders}sf`
            : String(group.snippetCount)
        )
      );

      CS.snippetsFolders.bindFolderContextMenu(headerBtn, group.name);
      bindFolderDragDrop(headerBtn, group.name);

      headerBtn.addEventListener('click', e => {
        if (e.target.tagName === 'INPUT') return;
        if (CS.state.collapsedFolders.has(group.name)) CS.state.collapsedFolders.delete(group.name);
        else CS.state.collapsedFolders.add(group.name);
        renderSnippets();
      });

      const items = el('div', 'cs-folder-items');

      // Root Drop Zone for List View
      items.addEventListener('dragover', e => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        if (e.target === items) items.classList.add('cs-drag-over');
      });
      items.addEventListener('dragleave', e => {
        if (!items.contains(e.relatedTarget)) items.classList.remove('cs-drag-over');
      });
      items.addEventListener('drop', async e => {
        items.classList.remove('cs-drag-over');

        e.preventDefault();
        e.stopPropagation();

        const draggedId = CS.state.draggingSnippetId || e.dataTransfer.getData('text/plain');
        if (!draggedId) return;

        try {
          const snippets = await CS.storage.getSnippets();
          const dragged = snippets.find(s => s.id === draggedId);

          if (dragged && dragged.type !== 'subfolder' && dragged.subfolder) {
            delete dragged.subfolder;
            dragged.sortOrder = -1;
            await CS.snippetsState.enqueueWrite(() => CS.storage.saveSnippets(snippets));
            await CS.snippetsPersistence.load();
            CS.toast.showToast(CS.i18n.t('toast_moved_main'));
          }
        } catch (err) {
          CS.recordError('move-main', err);
          CS.toast.showToast(CS.i18n.t('err_save'), 'error');
        }
      });

      const searching = CS.snippetsHelpers.isSearchActive();
      const subfolders = searching ? [] : group.items.filter(s => s.type === 'subfolder');
      const unassigned = group.items.filter(
        s => s.type !== 'subfolder' && (searching || !s.subfolder)
      );

      for (const s of unassigned) {
        items.appendChild(buildSnippetCard(s));
      }

      for (const sub of subfolders) {
        items.appendChild(buildSubfolderHeader(sub));
        const isCollapsed = CS.state.collapsedSubfolders.has(sub.title);
        if (!isCollapsed) {
          const subItems = group.items.filter(
            s => s.type !== 'subfolder' && s.subfolder === sub.title
          );
          if (subItems.length > 0) {
            const subContainer = el('div', 'cs-subfolder-items');
            for (const s of subItems) subContainer.appendChild(buildSnippetCard(s));
            items.appendChild(subContainer);
          }
        }
      }

      wrap.appendChild(headerBtn);
      wrap.appendChild(items);
      frag.appendChild(wrap);
    }
    listEl.appendChild(frag);
  }

  function renderSnippets() {
    CS.snippetsFolders.updateLeftActionBtn();
    CS.snippetsFolders.updateFolderInputState(); // Sync input state with drilledFolder on every render
    if (CS.state.settings.layout === 'grid') renderGridView();
    else renderListView();
    CS.snippetsState.setMovedSnippetId(null);
    CS.snippetsState.setMovedSubfolderId(null);
  }

  function renderGridView() {
    const { el, makeFolderIcon } = CS.dom;
    const listEl = CS.ui.listEl;
    if (!listEl) return;
    listEl.innerHTML = '';
    const snippets = CS.snippetsHelpers.getFilteredSnippets();
    const groups = CS.snippetsHelpers.groupByFolder(snippets);

    if (CS.state.drilledFolder !== null) {
      const group = groups.find(g => g.name === CS.state.drilledFolder);
      if (!group) {
        const searching = CS.snippetsHelpers.isSearchActive();
        CS.state.drilledFolder = null;
        if (CS.ui.folderInput && (!searching || !CS.state.editingSnippetId)) {
          CS.ui.folderInput.value = '';
        }
        if (!searching && CS.state.editingSnippetId) CS.snippetsEdit.cancelEdit();
        CS.snippetsFolders.updateFolderInputState();
        return renderGridView();
      }
      const drillHeader = el('div', 'cs-drill-header');

      const backBtn = el('button', 'cs-back-btn', CS.i18n.t('btn_back'));
      backBtn.type = 'button';
      backBtn.addEventListener('click', () => {
        CS.state.drilledFolder = null;
        if (CS.state.editingSnippetId) CS.snippetsEdit.cancelEdit();
        if (CS.ui.folderInput) CS.ui.folderInput.value = '';
        CS.snippetsFolders.updateFolderInputState();
        renderSnippets();
      });
      drillHeader.appendChild(backBtn);

      const titleSpan = el('span', 'cs-drill-title', group.name);
      drillHeader.appendChild(titleSpan);

      const countSpan = el(
        'span',
        'cs-drill-count',
        group.subfolders > 0
          ? `${group.snippetCount} · ${group.subfolders}sf`
          : String(group.snippetCount)
      );
      drillHeader.appendChild(countSpan);

      // Density toggle: cycle expanded -> compact -> minimum -> expanded
      const densityLabels = {
        expanded: 'btn_compact',
        compact: 'btn_minimum',
        minimum: 'btn_expand',
      };
      const densityBtn = el(
        'button',
        'cs-back-btn',
        CS.i18n.t(densityLabels[CS.snippetsState.currentDensity()])
      );
      densityBtn.type = 'button';
      densityBtn.style.marginLeft = '8px';
      densityBtn.style.fontSize = 'var(--cs-fs-xs)';
      densityBtn.addEventListener('click', () => {
        const order = CS.snippetsState.DENSITIES;
        const cur = CS.snippetsState.currentDensity();
        const next = order[(order.indexOf(cur) + 1) % order.length];
        CS.state.settings.density = next;
        CS.storage.persistSettings();
        renderSnippets();
      });
      drillHeader.appendChild(densityBtn);

      // Context menu toggle button
      const ctxBtn = el('button', 'cs-back-btn cs-ctx-btn', '...');
      ctxBtn.type = 'button';
      ctxBtn.addEventListener('click', e => {
        e.stopPropagation();
        const rect = ctxBtn.getBoundingClientRect();
        if (CS.ui && CS.ui.contextMenu) {
          CS.ui.contextMenu.show('folder', group.name, rect.left, rect.bottom + 4);
        }
      });
      drillHeader.appendChild(ctxBtn);

      // NEW: Allow right-clicking anywhere on the header
      CS.snippetsFolders.bindFolderContextMenu(drillHeader, group.name);

      const panel = listEl.parentElement;
      if (panel) {
        const stale = panel.querySelector('.cs-drill-header');
        if (stale) stale.remove();
        panel.insertBefore(drillHeader, listEl);
      } else {
        listEl.appendChild(drillHeader);
      }
      const itemsContainer = el('div', 'cs-drill-items');
      const d = CS.snippetsState.currentDensity();
      if (d === 'compact') itemsContainer.classList.add('cs-compact');
      else if (d === 'minimum') {
        itemsContainer.classList.add('cs-compact', 'cs-minimum');
      }

      // 1. Root Drop Zone Logic (to drag OUT of a subfolder)
      itemsContainer.addEventListener('dragover', e => {
        e.preventDefault();
        // #advisory: stop propagation so the listEl stepped auto-scroll doesn't
        // double-fire with the rAF edge loop over gaps between cards.
        e.stopPropagation();
        e.dataTransfer.dropEffect = 'move';
        if (e.target === itemsContainer) itemsContainer.classList.add('cs-drag-over');
      });
      itemsContainer.addEventListener('dragleave', e => {
        if (!itemsContainer.contains(e.relatedTarget))
          itemsContainer.classList.remove('cs-drag-over');
      });
      itemsContainer.addEventListener('drop', async e => {
        itemsContainer.classList.remove('cs-drag-over');
        // REMOVED: if (e.target !== itemsContainer) return;
        e.preventDefault();
        e.stopPropagation();

        const draggedId = CS.state.draggingSnippetId || e.dataTransfer.getData('text/plain');
        if (!draggedId) return;

        try {
          const snippets = await CS.storage.getSnippets();
          const dragged = snippets.find(s => s.id === draggedId);

          if (dragged && dragged.type !== 'subfolder' && dragged.subfolder) {
            delete dragged.subfolder;
            dragged.sortOrder = -1;
            await CS.snippetsState.enqueueWrite(() => CS.storage.saveSnippets(snippets));
            await CS.snippetsPersistence.load();
            CS.toast.showToast(CS.i18n.t('toast_moved_main'));
          }
        } catch (err) {
          CS.recordError('move-main', err);
          CS.toast.showToast(CS.i18n.t('err_save'), 'error');
        }
      });

      const searching = CS.snippetsHelpers.isSearchActive();
      const subfolders = searching ? [] : group.items.filter(s => s.type === 'subfolder');
      const unassigned = group.items.filter(
        s => s.type !== 'subfolder' && (searching || !s.subfolder)
      );

      // 2. Render unassigned snippets (Minimum density hides them behind a count)
      if (CS.snippetsState.currentDensity() === 'minimum') {
        if (unassigned.length > 0) {
          const hint = el('p', 'cs-loose-hint');
          const key = 'loose_snippets_hint';
          const txt = CS.i18n && CS.i18n.t ? CS.i18n.t(key, { count: unassigned.length }) : key;
          hint.textContent = /\\{count\\}/.test(txt)
            ? txt.replace('{count}', String(unassigned.length))
            : '+' + unassigned.length + ' loose snippets';
          itemsContainer.appendChild(hint);
        }
      } else {
        for (const s of unassigned) {
          itemsContainer.appendChild(buildSnippetCard(s));
        }
      }

      // 3. Render subfolder boxes
      for (let i = 0; i < subfolders.length; i++) {
        const sub = subfolders[i];
        const box = el('div', 'cs-subfolder-box');

        // Box Drop Zone Logic (to drag INTO a subfolder with a snippet).
        box.addEventListener('dragover', e => {
          e.preventDefault();
          e.stopPropagation();
          e.dataTransfer.dropEffect = 'move';
          box.classList.add('cs-drag-over');
        });
        box.addEventListener('dragleave', e => {
          if (!box.contains(e.relatedTarget)) box.classList.remove('cs-drag-over');
        });
        box.addEventListener('drop', async e => {
          box.classList.remove('cs-drag-over');
          // REMOVED: if (e.target !== box) return;
          e.preventDefault();
          e.stopPropagation();

          const draggedId = CS.state.draggingSnippetId || e.dataTransfer.getData('text/plain');
          if (!draggedId) return;

          try {
            const snippets = await CS.storage.getSnippets();
            const dragged = snippets.find(s => s.id === draggedId);
            if (dragged && dragged.type !== 'subfolder' && dragged.subfolder !== sub.title) {
              dragged.subfolder = sub.title;
              dragged.folder = sub.folder;

              const maxOrder = Math.max(
                0,
                ...snippets.filter(s => s.subfolder === sub.title).map(s => s.sortOrder || 0)
              );
              dragged.sortOrder = maxOrder + 1;

              CS.state.sortMode = 'manual';
              await CS.snippetsState.enqueueWrite(() => CS.storage.saveSnippets(snippets));
              await CS.snippetsPersistence.load();
              CS.toast.showToast(CS.i18n.t('toast_moved', { folder: sub.title }));
            }
          } catch (err) {
            CS.recordError('move-subfolder', err);
          }
        });

        box.appendChild(buildSubfolderHeader(sub));

        const isCollapsed = CS.state.collapsedSubfolders.has(sub.title);
        if (!isCollapsed) {
          const density = CS.snippetsState.currentDensity();
          // Minimum density: only render header, no child snippet cards
          if (density !== 'minimum') {
            const subItems = group.items.filter(
              s => s.type !== 'subfolder' && s.subfolder === sub.title
            );
            if (subItems.length > 0) {
              const subContainer = el('div', 'cs-subfolder-items');
              for (const s of subItems) subContainer.appendChild(buildSnippetCard(s));
              box.appendChild(subContainer);
            }
          }
        }

        itemsContainer.appendChild(box);
      }

      if (group.items.length === 0) {
        itemsContainer.appendChild(el('p', 'cs-empty', CS.i18n.t('empty_folder')));
      }

      listEl.appendChild(itemsContainer);
      return;
    }

    const _panel = listEl.parentElement;
    if (_panel) {
      const _stale = _panel.querySelector('.cs-drill-header');
      if (_stale) _stale.remove();
    }

    if (groups.length === 0) {
      listEl.appendChild(el('p', 'cs-empty', CS.i18n.t('empty_no_snippets')));
      return;
    }

    const grid = el('div', 'cs-folder-grid');
    for (const group of groups) {
      const tile = el('button', 'cs-folder-tile');
      tile.type = 'button';
      tile.appendChild(makeFolderIcon());
      const nameDiv = el('div', 'cs-folder-tile-name', group.name);
      tile.appendChild(nameDiv);
      tile.appendChild(
        el(
          'div',
          'cs-folder-tile-count',
          group.subfolders > 0
            ? `${group.snippetCount} · ${group.subfolders}sf`
            : String(group.snippetCount)
        )
      );

      CS.snippetsFolders.bindFolderContextMenu(tile, group.name);
      bindFolderDragDrop(tile, group.name);

      tile.addEventListener('click', e => {
        if (e.target.tagName === 'INPUT') return;
        CS.state.drilledFolder = group.name;
        if (CS.state.editingSnippetId) CS.snippetsEdit.cancelEdit();
        renderSnippets();
      });
      grid.appendChild(tile);
    }
    listEl.appendChild(grid);
  }

  CS.snippetsView = {
    timeAgo,
    renameSubfolder,
    deleteSubfolder,
    buildSubfolderHeader,
    buildSnippetCard,
    bindFolderDragDrop,
    renderFolderList,
    renderListView,
    renderSnippets,
    renderGridView,
  };
})();
