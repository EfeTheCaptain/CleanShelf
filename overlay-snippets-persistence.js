(() => {
  'use strict';
  const CS = globalThis.CleanShelf;
  if (!CS || CS.aborted) return;

  /*
   * overlay-snippets-persistence.js — refactor slice 3A.3, split out of overlay-snippets.js.
   *
   * JOB OF THIS FILE: the only place that reads/writes the user's snippet + folder storage
   * for the overlay, and the only place a "Save" is interpreted. load() hydrates CS.state and
   * repaints; handleSave() turns the form into stored data.
   *
   * ORDER THAT MUST NOT CHANGE (violating it silently corrupts manual order): every snippet
   * list write goes through CS.snippetsState.enqueueWrite, which queues one save behind the
   * previous one. Storage failures are NOT swallowed here: overlay-storage.js records + toasts
   * and rethrows, and the catch blocks below record 'load'/'save' and show the error toast.
   *
   * load() calls back into the view layer through CS.snippets.render* and
   * CS.snippets.updateFolderInputState() at CALL time only (this file injects before
   * overlay-snippets.js, so those do not exist yet while this file runs).
   *
   * VERIFIED: static checks (eslint/tsc/prettier) + a reviewer diff proving the bodies are
   * verbatim; user smoke-tested the surrounding slices briefly in Brave. NOT battle tested.
   *
   * WHERE A BUG WOULD BE, by symptom:
   *   - snippets/folders missing or blank list after open -> load() above, and the debug panel
   *     entry recorded as 'load'
   *   - save creates a second near-duplicate, or the duplicate prompt stopped asking -> the
   *     duplicate-check block in handleSave()
   *   - saved item lands in the wrong folder, or a subfolder link disappears after a move ->
   *     the edit branch (`delete next.subfolder` on folder change) in handleSave()
   *   - draft text survives a save that should have cleared it -> CS.drafts.clearDraft() call
   *     order in handleSave()
   *   - "Save failed" toast but data actually written -> overlay-storage.js wrapper (do not
   *     weaken it to silence the toast)
   */

  async function load() {
    try {
      const snippets = await CS.storage.getSnippets();
      const savedFolders = await CS.storage.getFolders();

      CS.state.folders = new Set(savedFolders);

      let foldersUpdated = false;
      for (const s of snippets) {
        if (s.folder && !CS.state.folders.has(s.folder)) {
          CS.state.folders.add(s.folder);
          foldersUpdated = true;
        }
      }
      if (foldersUpdated) {
        await CS.storage.saveFolders([...CS.state.folders]);
      }

      CS.state.snippets = snippets;
      CS.snippets.renderFolderList(snippets);
      CS.snippets.updateFolderInputState();
      CS.snippets.renderSnippets();
      return snippets;
    } catch (err) {
      CS.recordError('load', err);
      const listEl = CS.ui.listEl;
      if (listEl) {
        listEl.innerHTML = '';
        const p = CS.dom.el('p', 'cs-empty', CS.i18n.t('load_failed'));
        p.style.color = 'var(--cs-error)';
        listEl.appendChild(p);
      }
      return null;
    }
  }

  async function handleSave() {
    const ui = CS.ui;
    const title = ui.titleInput ? ui.titleInput.value.trim() : '';

    let folder = ui.folderInput ? ui.folderInput.value.trim() : '';
    if (CS.state.drilledFolder !== null) {
      folder = CS.state.drilledFolder;
    }

    const content = ui.contentInput ? ui.contentInput.value.trim() : '';
    if (!title && !content) {
      CS.toast.showToast(CS.i18n.t('err_empty'), 'error');
      return false;
    }

    const isEditing = !!CS.state.editingSnippetId;
    if (ui.saveBtn) ui.saveBtn.disabled = true;

    try {
      let snippets = await CS.storage.getSnippets();
      let finalTitle = title;

      // Duplicate check
      if (finalTitle) {
        const lang = CS.state.settings.language === 'tr' ? 'tr' : 'en';
        const existingSnippet = snippets.find(
          s =>
            s.type !== 'subfolder' &&
            (s.title || '').toLocaleLowerCase(lang) === finalTitle.toLocaleLowerCase(lang) &&
            (s.folder || '') === (folder || '') &&
            s.id !== CS.state.editingSnippetId
        );

        if (existingSnippet) {
          const replace = confirm(CS.i18n.t('confirm_duplicate', { title: finalTitle }));

          if (replace) {
            // Overwrite target
            existingSnippet.content = content;
            existingSnippet.updatedAt = Date.now();

            // If we were editing a different snippet, remove the old one
            if (isEditing) {
              snippets = snippets.filter(s => s.id !== CS.state.editingSnippetId);
            }

            await CS.snippetsState.enqueueWrite(() => CS.storage.saveSnippets(snippets));

            // Reset UI and exit early
            CS.state.editingSnippetId = null;
            CS.state.originalEditData = null;
            if (ui.titleInput) ui.titleInput.value = '';
            if (ui.folderInput) ui.folderInput.value = CS.state.drilledFolder || '';
            if (ui.contentInput) ui.contentInput.value = '';
            if (ui.formLabel) ui.formLabel.textContent = CS.i18n.t('new_snippet');
            if (ui.saveBtn) ui.saveBtn.textContent = CS.i18n.t('btn_save');
            if (ui.cancelEditBtn) ui.cancelEditBtn.hidden = true;
            CS.snippets.updateFolderInputState();
            await CS.drafts.clearDraft();
            await CS.snippetsPersistence.load();
            CS.toast.showToast(CS.i18n.t('toast_saved'));
            return true;
          } else {
            finalTitle = CS.snippetsHelpers.getUniqueTitle(finalTitle, folder || '', snippets);
          }
        }
      }

      // Proceed with normal save/update
      if (isEditing) {
        const idx = snippets.findIndex(s => s.id === CS.state.editingSnippetId);
        if (idx !== -1) {
          const prev = snippets[idx];
          const next = {
            ...prev,
            title: finalTitle,
            folder: folder || '',
            content,
            updatedAt: Date.now(),
          };
          if ((prev.folder || '') !== (folder || '')) delete next.subfolder;
          snippets[idx] = next;
        }
      } else {
        snippets.push({
          id: crypto.randomUUID(),
          title: finalTitle,
          folder: folder || '',
          content,
          createdAt: Date.now(),
        });
      }

      await CS.snippetsState.enqueueWrite(() => CS.storage.saveSnippets(snippets));

      if (folder) {
        if (!CS.state.folders) CS.state.folders = new Set();
        if (!CS.state.folders.has(folder)) {
          CS.state.folders.add(folder);
          await CS.storage.saveFolders([...CS.state.folders]);
        }
      }

      CS.state.editingSnippetId = null;
      CS.state.originalEditData = null;

      if (ui.titleInput) ui.titleInput.value = '';
      if (ui.folderInput) ui.folderInput.value = CS.state.drilledFolder || '';
      if (ui.contentInput) ui.contentInput.value = '';

      if (ui.formLabel) ui.formLabel.textContent = CS.i18n.t('new_snippet');
      if (ui.saveBtn) ui.saveBtn.textContent = CS.i18n.t('btn_save');
      if (ui.cancelEditBtn) ui.cancelEditBtn.hidden = true;

      CS.snippets.updateFolderInputState();
      await CS.drafts.clearDraft();
      await CS.snippetsPersistence.load();
      CS.toast.showToast(CS.i18n.t(isEditing ? 'toast_updated' : 'toast_saved'));
      return true;
    } catch (err) {
      CS.recordError('save', err);
      CS.toast.showToast(CS.i18n.t('err_save'), 'error');
      return false;
    } finally {
      if (ui.saveBtn) ui.saveBtn.disabled = false;
    }
  }

  CS.snippetsPersistence = { load, handleSave };
})();
