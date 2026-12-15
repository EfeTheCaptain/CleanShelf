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
          return;
        }
      }
      parent.replaceChild(target, input);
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
    try {
      const snippets = await CS.storage.getSnippets();
      const wasEditingOld =
        CS.state.editingSnippetId &&
        snippets.some(s => s.id === CS.state.editingSnippetId && s.folder === oldName);
      let changed = false;
      for (const s of snippets) {
        if (s.folder === oldName) {
          s.folder = newName;
          changed = true;
        }
      }
      if (changed) {
        await CS.snippetsState.enqueueWrite(() => CS.storage.saveSnippets(snippets));
      }

      if (CS.state.folders) {
        CS.state.folders.delete(oldName);
        CS.state.folders.add(newName);
        await CS.storage.saveFolders([...CS.state.folders]);
      }

      // If we are currently inside the folder being renamed, keep us inside it
      if (CS.state.drilledFolder === oldName) {
        CS.state.drilledFolder = newName;
      }
      if (CS.state.collapsedFolders.has(oldName)) {
        CS.state.collapsedFolders.delete(oldName);
        CS.state.collapsedFolders.add(newName);
      }
      if (wasEditingOld && CS.state.originalEditData) {
        CS.state.originalEditData.folder = newName;
      }
      if (
        CS.ui.folderInput &&
        !CS.ui.folderInput.disabled &&
        (wasEditingOld || CS.ui.folderInput.value === oldName)
      ) {
        CS.ui.folderInput.value = newName;
      }

      await CS.snippetsPersistence.load();
      CS.toast.showToast(CS.i18n.t('toast_folder_renamed'));
    } catch (err) {
      CS.recordError('folder/rename', err);
      CS.toast.showToast(CS.i18n.t('err_save'), 'error');
    }
  }

  async function deleteFolder(folderName) {
    try {
      const snippets = await CS.storage.getSnippets();
      const toDelete = snippets.filter(s => s.folder === folderName);

      if (toDelete.length > 0) {
        const ok = confirm(
          CS.i18n.t('confirm_delete_folder', { count: toDelete.length, folder: folderName })
        );
        if (!ok) return;
      }

      const subfolderTitles = toDelete
        .filter(s => s.type === 'subfolder' && s.title)
        .map(s => s.title);
      const editingHere =
        CS.state.editingSnippetId && toDelete.some(s => s.id === CS.state.editingSnippetId);
      const filtered = snippets.filter(s => s.folder !== folderName);
      await CS.snippetsState.enqueueWrite(() => CS.storage.saveSnippets(filtered));

      if (CS.state.folders) {
        CS.state.folders.delete(folderName);
        await CS.storage.saveFolders([...CS.state.folders]);
      }
      for (const title of subfolderTitles) CS.state.collapsedSubfolders.delete(title);
      CS.state.collapsedFolders.delete(folderName);
      if (editingHere) CS.snippets.cancelEdit();
      if (CS.state.drilledFolder === folderName) {
        CS.state.drilledFolder = null;
        if (CS.ui.folderInput) CS.ui.folderInput.value = '';
      }

      await CS.snippetsPersistence.load();

      CS.toast.showToast(
        CS.i18n.t('toast_folder_deleted'),
        'success',
        CS.i18n.t('btn_undo'),
        async () => {
          if (CS.state.folders) {
            CS.state.folders.add(folderName);
            await CS.storage.saveFolders([...CS.state.folders]);
          }
          const current = await CS.storage.getSnippets();
          const restored = [...current, ...toDelete];
          await CS.snippetsState.enqueueWrite(() => CS.storage.saveSnippets(restored));
          await CS.snippetsPersistence.load();
          CS.toast.showToast(CS.i18n.t('toast_restored'));
        }
      );
    } catch (err) {
      CS.recordError('folder/delete', err);
      CS.toast.showToast(CS.i18n.t('err_save'), 'error');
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
        id: crypto.randomUUID(),
        type: 'subfolder',
        title: unique,
        folder: folderName,
        createdAt: Date.now(),
        sortOrder: maxOrder + 1,
      };
      snippets.push(newSubfolder);
      CS.state.sortMode = 'manual';
      await CS.snippetsState.enqueueWrite(() => CS.storage.saveSnippets(snippets));
      await CS.snippetsPersistence.load();
      CS.toast.showToast(CS.i18n.t('toast_subfolder_created'));
    } catch (err) {
      CS.recordError('insert-subfolder', err);
      CS.toast.showToast(CS.i18n.t('err_save'), 'error');
    }
  }

  // F3C: single mutation path for moving a snippet to a folder (context-menu picker
  // and folder drag-drop both call this). Mirrors the historical bindFolderDragDrop
  // drop sequence exactly; UNFILED maps to root (folder: '').
  async function moveSnippetToFolder(snippetId, targetFolderName) {
    try {
      const snippets = await CS.storage.getSnippets();
      const idx = snippets.findIndex(s => s.id === snippetId);
      if (idx !== -1 && snippets[idx].type !== 'subfolder') {
        const targetFolder = targetFolderName === CS.constants.UNFILED ? '' : targetFolderName;
        const item = snippets[idx];
        if (item.folder !== targetFolder || item.subfolder) {
          item.folder = targetFolder;
          delete item.subfolder;
          item.updatedAt = Date.now();
          item.sortOrder = -1;
          await CS.snippetsState.enqueueWrite(() => CS.storage.saveSnippets(snippets));
          await CS.snippetsPersistence.load();
          if (targetFolderName === CS.constants.UNFILED) {
            CS.toast.showToast(CS.i18n.t('toast_moved_main'));
          } else {
            CS.toast.showToast(CS.i18n.t('toast_moved', { folder: targetFolderName }));
          }
        }
      }
    } catch (err) {
      CS.recordError('move', err);
      CS.toast.showToast(CS.i18n.t('err_save'), 'error');
    }
  }

  async function createNewFolder() {
    const name = prompt(CS.i18n.t('prompt_new_folder'));
    if (!name || !name.trim()) return;
    const trimmed = name.trim();
    try {
      const folders = await CS.storage.getFolders();
      const lang = CS.state.settings.language === 'tr' ? 'tr' : 'en';
      if (folders.some(f => f.toLocaleLowerCase(lang) === trimmed.toLocaleLowerCase(lang))) {
        CS.toast.showToast(CS.i18n.t('err_folder_exists'), 'error');
        return;
      }
      folders.push(trimmed);
      await CS.storage.saveFolders(folders);
      await CS.snippetsPersistence.load();
      CS.toast.showToast(CS.i18n.t('toast_folder_created'));
    } catch (err) {
      CS.recordError('folder/create', err);
      CS.toast.showToast(CS.i18n.t('err_save'), 'error');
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
