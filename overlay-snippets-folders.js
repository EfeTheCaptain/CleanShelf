(() => {
  'use strict';
  const CS = globalThis.CleanShelf;
  if (!CS || CS.aborted) return;

  /*
   * overlay-snippets-folders.js — refactor slice 3A.4, split out of overlay-snippets.js.
   *
   * JOB OF THIS FILE: everything about FOLDERS and SUBFOLDERS — the left folder list's
   * inputs, rename/delete/insert flows, the folder context menu, and the left action
   * button's mode (new folder / add snippet / insert subfolder). It writes storage only
   * through CS.snippetsState.enqueueWrite + CS.storage (Milestone 2.6 error surfacing
   * stays in overlay-storage.js) and reloads through CS.snippetsPersistence.load().
   *
   * ORDER THAT MUST NOT CHANGE: normalizeSubfolderOrder runs at the START of every
   * subfolder mutation for a folder; deleteFolder's Undo closure captures the deleted
   * items and restores them through the same write queue.
   *
   *     * Two-key pair mutations (renameFolder, deleteFolder, and deleteFolder's Undo)
   * use CS.storage.writeBoth; deleteFolder Undo restores the queued `removed` items
   * by id; reserved/collision checks use plain .toLowerCase(); every err_save toast
   * is guarded by !csStorageToastShown; success toasts run only when load() is
   * non-null.
   *
   * This file injects BEFORE overlay-snippets.js, so every call back into view/edit code
   * (renderSnippets, renderFolderList, cancelEdit) goes through CS.snippets.* at CALL
   * time. Never capture those functions at load time.
   *
   * VERIFIED: static checks + reviewer diff proving verbatim bodies; brief user smoke
   * tests. NOT battle tested.
   *
   * WHERE A BUG WOULD BE, by symptom:
   *   - rename commits to the wrong folder/name -> startRenameFolder/renameFolder above
   *   - deleting a folder removes too much/little, or Undo restores wrong set -> deleteFolder
   *   - subfolder order scrambles after a move -> normalizeSubfolderOrder (start-of-mutation)
   *   - left button does the wrong action for the current view -> updateLeftActionBtn mode
   *     branches (drilled folder? editing? searching?)
   *   - folder input enabled/disabled wrongly -> updateFolderInputState
   */

  // Normalize-on-write: renumber every same-folder subfolder to a clean 0..n-1
  // block, in its current orderedSubfolders order. Called at the START of every
  // mutation for the folder so it stays normalized forever after.
  function normalizeSubfolderOrder(snippets, folder) {
    CS.snippetsHelpers.orderedSubfolders(snippets, folder).forEach((s, idx) => {
      s.sortOrder = idx;
    });
  }

  function updateFolderInputState() {
    const ui = CS.ui;
    if (!ui || !ui.folderInput) return;

    if (CS.state.drilledFolder !== null) {
      ui.folderInput.value = CS.state.drilledFolder;
      ui.folderInput.disabled = true;
      ui.folderInput.placeholder = CS.i18n.t('folder_locked');
    } else {
      ui.folderInput.disabled = false;
      ui.folderInput.placeholder = CS.i18n.t('folder_placeholder');
    }
  }

  function bindFolderContextMenu(element, folderName) {
    if (folderName === CS.constants.UNFILED) return;
    element.addEventListener('contextmenu', e => {
      e.preventDefault();
      e.stopPropagation();
      if (CS.ui && CS.ui.contextMenu) {
        CS.ui.contextMenu.show('folder', folderName, e.clientX, e.clientY);
      }
    });
  }

  function startRenameFolder(oldName) {
    const listEl = CS.ui.listEl;
    if (!listEl) return;

    const scope = listEl.parentElement || listEl;
    const roots = [scope, listEl];
    if (CS.ui && CS.ui.shadow && !roots.includes(CS.ui.shadow)) roots.push(CS.ui.shadow);

    let target = null;
    for (const root of roots) {
      if (!root || typeof root.querySelectorAll !== 'function') continue;
      const found = Array.from(
        root.querySelectorAll(
          '.cs-folder-tile-name, .cs-folder-header span:not(.cs-folder-caret):not(.cs-folder-count), .cs-drill-title'
        )
      ).find(el => el.textContent === oldName);
      if (found) {
        target = found;
        break;
      }
    }
    if (!target) return;

    const parent = target.parentElement;
    const input = document.createElement('input');
    input.className = 'cs-input';
    input.style.padding = '2px 4px';
    input.style.fontSize = 'inherit';
    input.style.height = 'auto';
    input.style.width = '100%';
    input.value = oldName;

    parent.replaceChild(input, target);
    input.focus();
    input.select();

    const finish = async save => {
      input.removeEventListener('blur', onBlur);
      input.removeEventListener('keydown', onKey);
      if (save) {
        const newName = input.value.trim();
        if (newName && newName !== oldName) {
          await renameFolder(oldName, newName);
          if (input.isConnected && input.parentNode === parent) parent.replaceChild(target, input);
          return;
        }
      }
      if (input.parentNode === parent) parent.replaceChild(target, input);
    };

    const onBlur = () => finish(true);
    const onKey = e => {
      if (e.key === 'Enter') {
        e.preventDefault();
        finish(true);
      }
      if (e.key === 'Escape') {
        e.preventDefault();
        finish(false);
      }
    };

    input.addEventListener('blur', onBlur);
    input.addEventListener('keydown', onKey);
  }

  async function renameFolder(oldName, newName) {
    const old = String(oldName || '');
    const target = String(newName || '').trim();
    if (!target || target === old) return;
    if (target.toLowerCase() === CS.constants.UNFILED.toLowerCase()) {
      CS.toast.showToast(CS.i18n.t('err_folder_reserved'), 'error');
      return;
    }

    try {
      const outcome = await CS.snippetsState.enqueueWrite(async () => {
        const freshSnippets = await CS.storage.getSnippets();
        const freshFolders = await CS.storage.getFolders();
        if (freshFolders.some(f => f !== old && f.toLowerCase() === target.toLowerCase())) {
          CS.toast.showToast(CS.i18n.t('err_folder_exists'), 'error');
          return { status: 'exists' };
        }
        for (const s of freshSnippets) {
          if (s.folder === old) s.folder = target;
        }
        const nextFolders = freshFolders.map(f => (f === old ? target : f));
        await CS.storage.writeBoth(freshSnippets, nextFolders);
        return { status: 'ok', snippets: freshSnippets, folders: nextFolders };
      });

      if (outcome.status !== 'ok') return;

      // UI updates
      CS.state.folders = new Set(outcome.folders);
      const wasEditingOld = !!(
        CS.state.editingSnippetId &&
        outcome.snippets.some(s => s.id === CS.state.editingSnippetId && s.folder === target)
      );

      // If we are currently inside the folder being renamed, keep us inside it
      if (CS.state.drilledFolder === old) CS.state.drilledFolder = target;
      if (CS.state.collapsedFolders.has(old)) {
        CS.state.collapsedFolders.delete(old);
        CS.state.collapsedFolders.add(target);
      }
      if (wasEditingOld && CS.state.originalEditData) {
        CS.state.originalEditData.folder = target;
      }
      if (
        CS.ui.folderInput &&
        !CS.ui.folderInput.disabled &&
        (wasEditingOld || CS.ui.folderInput.value === old)
      ) {
        CS.ui.folderInput.value = target;
      }

      const loaded = await CS.snippetsPersistence.load();
      if (loaded !== null) CS.toast.showToast(CS.i18n.t('toast_folder_renamed'));
    } catch (err) {
      CS.recordError('folder/rename', err);
      if (!(err && err.csStorageToastShown)) CS.toast.showToast(CS.i18n.t('err_save'), 'error');
    }
  }

  async function deleteFolder(folderName) {
    try {
      const countForPrompt = (CS.state.snippets || []).filter(s => s.folder === folderName).length;
      if (countForPrompt > 0) {
        if (
          !confirm(
            CS.i18n.t('confirm_delete_folder', { count: countForPrompt, folder: folderName })
          )
        )
          return;
      }

      const outcome = await CS.snippetsState.enqueueWrite(async () => {
        const freshSnippets = await CS.storage.getSnippets();
        const freshFolders = await CS.storage.getFolders();
        const removed = freshSnippets.filter(s => s.folder === folderName).map(s => ({ ...s }));
        const remaining = freshSnippets.filter(s => s.folder !== folderName);
        const nextFolders = freshFolders.filter(f => f !== folderName);
        await CS.storage.writeBoth(remaining, nextFolders);
        return { removed, nextFolders };
      });

      // Bookkeeping from outcome.removed (never a pre-confirm list)
      CS.state.folders = new Set(outcome.nextFolders);
      const removedSubTitles = outcome.removed
        .filter(s => s.type === 'subfolder' && s.title)
        .map(s => s.title);
      const editingHere = !!(
        CS.state.editingSnippetId && outcome.removed.some(s => s.id === CS.state.editingSnippetId)
      );
      for (const t of removedSubTitles) CS.state.collapsedSubfolders.delete(t);
      CS.state.collapsedFolders.delete(folderName);
      if (editingHere) CS.snippets.cancelEdit(); // SYNCHRONOUS — no await, outside the queue
      if (CS.state.drilledFolder === folderName) {
        CS.state.drilledFolder = null;
        if (CS.ui.folderInput) CS.ui.folderInput.value = '';
      }

      const loaded = await CS.snippetsPersistence.load();
      if (loaded !== null)
        CS.toast.showToast(
          CS.i18n.t('toast_folder_deleted'),
          'success',
          CS.i18n.t('btn_undo'),
          async () => {
            try {
              let wrote = false;
              let writtenFolders = null;
              await CS.snippetsState.enqueueWrite(async () => {
                const curS = await CS.storage.getSnippets();
                const curF = await CS.storage.getFolders();
                const presentIds = new Set(curS.map(s => s.id));
                const toAdd = outcome.removed.filter(s => !presentIds.has(s.id));
                const nextS = [...curS, ...toAdd];
                const nextF = curF.includes(folderName) ? curF : [...curF, folderName];
                if (toAdd.length > 0 || !curF.includes(folderName)) {
                  await CS.storage.writeBoth(nextS, nextF);
                  wrote = true;
                }
                writtenFolders = nextF;
              });
              if (wrote) CS.state.folders = new Set(writtenFolders);
              const loaded2 = await CS.snippetsPersistence.load();
              if (loaded2 !== null) CS.toast.showToast(CS.i18n.t('toast_restored'));
            } catch (err) {
              CS.recordError('folder/undo', err);
              if (!(err && err.csStorageToastShown))
                CS.toast.showToast(CS.i18n.t('err_save'), 'error');
            }
          }
        );
    } catch (err) {
      CS.recordError('folder/delete', err);
      if (!(err && err.csStorageToastShown)) CS.toast.showToast(CS.i18n.t('err_save'), 'error');
    }
  }

  function updateLeftActionBtn() {
    const btn = CS.ui.leftActionBtn;
    const subBtn = CS.ui.leftSubfolderBtn;
    if (!btn) return;

    if (CS.state.drilledFolder !== null) {
      btn.hidden = true;
      btn.onclick = null;
      if (subBtn) {
        subBtn.hidden = false;
        subBtn.textContent = CS.i18n.t('btn_subfolder');
        subBtn.onclick = e => {
          e.preventDefault();
          insertSubfolder(CS.state.drilledFolder);
        };
      }
    } else {
      btn.hidden = false;
      btn.textContent = CS.i18n.t('btn_folder');
      btn.onclick = e => {
        e.preventDefault();
        createNewFolder();
      };
      if (subBtn) subBtn.hidden = true;
    }
  }

  async function insertSubfolder(folderName) {
    const name = prompt(CS.i18n.t('prompt_new_subfolder'));
    if (!name || !name.trim()) return;

    try {
      await CS.snippetsState.enqueueWrite(async () => {
        const snippets = await CS.storage.getSnippets();
        const lang = CS.state.settings.language === 'tr' ? 'tr' : 'en';
        const base = name.trim();
        let unique = base;
        let counter = 2;
        while (
          snippets.some(
            s =>
              s.type === 'subfolder' &&
              (s.folder || '') === folderName &&
              (s.title || '').toLocaleLowerCase(lang) === unique.toLocaleLowerCase(lang)
          )
        ) {
          unique = `${base} (${counter})`;
          counter++;
        }

        const currentOrder = CS.snippetsHelpers.orderedSubfolders(snippets, folderName);
        const maxOrder = currentOrder.reduce(
          (m, s) => Math.max(m, Number.isInteger(s.sortOrder) ? s.sortOrder : -1),
          -1
        );
        // next sortOrder = displayed last; do NOT normalize here (normalize falls back to storage order while any -1 exists)
        const newSubfolder = {
          id: CS.snippetsHelpers.newId(id => snippets.some(s => s.id === id)),
          type: 'subfolder',
          title: unique,
          folder: folderName,
          createdAt: Date.now(),
          sortOrder: maxOrder + 1,
        };
        snippets.push(newSubfolder);
        await CS.storage.saveSnippets(snippets);
      });
      CS.state.sortMode = 'manual';
      const loaded = await CS.snippetsPersistence.load();
      if (loaded !== null) CS.toast.showToast(CS.i18n.t('toast_subfolder_created'));
    } catch (err) {
      CS.recordError('insert-subfolder', err);
      if (!(err && err.csStorageToastShown)) CS.toast.showToast(CS.i18n.t('err_save'), 'error');
    }
  }

  // F3C: single mutation path for moving a snippet to a folder (context-menu picker
  // and folder drag-drop both call this). Mirrors the historical bindFolderDragDrop
  // drop sequence exactly; UNFILED maps to root (folder: '').
  async function moveSnippetToFolder(snippetId, targetFolderName) {
    try {
      const targetFolder = targetFolderName === CS.constants.UNFILED ? '' : targetFolderName;
      let moved = false;

      await CS.snippetsState.enqueueWrite(async () => {
        const snippets = await CS.storage.getSnippets();
        const idx = snippets.findIndex(s => s.id === snippetId);
        if (idx === -1 || snippets[idx].type === 'subfolder') return;

        const item = snippets[idx];
        if (item.folder !== targetFolder || item.subfolder) {
          item.folder = targetFolder;
          delete item.subfolder;
          item.updatedAt = Date.now();
          item.sortOrder = -1;
          await CS.storage.saveSnippets(snippets);
          moved = true;
        }
      });

      if (!moved) return;

      CS.state.sortMode = 'manual';
      const loaded = await CS.snippetsPersistence.load();
      if (loaded !== null) {
        if (targetFolderName === CS.constants.UNFILED) {
          CS.toast.showToast(CS.i18n.t('toast_moved_main'));
        } else {
          CS.toast.showToast(CS.i18n.t('toast_moved', { folder: targetFolderName }));
        }
      }
    } catch (err) {
      CS.recordError('move', err);
      if (!(err && err.csStorageToastShown)) CS.toast.showToast(CS.i18n.t('err_save'), 'error');
    }
  }

  async function createNewFolder() {
    const name = prompt(CS.i18n.t('prompt_new_folder'));
    if (!name || !name.trim()) return;
    const trimmed = name.trim();

    if (trimmed.toLowerCase() === CS.constants.UNFILED.toLowerCase()) {
      CS.toast.showToast(CS.i18n.t('err_folder_reserved'), 'error');
      return;
    }

    try {
      const outcome = await CS.snippetsState.enqueueWrite(async () => {
        const storedFolders = await CS.storage.getFolders();
        if (storedFolders.some(f => f.toLowerCase() === trimmed.toLowerCase())) {
          CS.toast.showToast(CS.i18n.t('err_folder_exists'), 'error');
          return { status: 'exists' };
        }
        const next = [...storedFolders, trimmed];
        await CS.storage.saveFolders(next);
        return { status: 'ok', folders: next };
      });
      if (outcome.status !== 'ok') return;
      CS.state.folders = new Set(outcome.folders);
      const loaded = await CS.snippetsPersistence.load();
      if (loaded !== null) CS.toast.showToast(CS.i18n.t('toast_folder_created'));
    } catch (err) {
      CS.recordError('folder/create', err);
      if (!(err && err.csStorageToastShown)) CS.toast.showToast(CS.i18n.t('err_save'), 'error');
    }
  }

  CS.snippetsFolders = {
    normalizeSubfolderOrder,
    updateFolderInputState,
    startRenameFolder,
    renameFolder,
    deleteFolder,
    insertSubfolder,
    updateLeftActionBtn,
    createNewFolder,
    bindFolderContextMenu,
    moveSnippetToFolder,
  };
})();
