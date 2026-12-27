(() => {
  'use strict';
  const CS = globalThis.CleanShelf;
  if (!CS || CS.aborted) return;

  /*
   * overlay-snippets-edit.js — refactor slice 3A.5, split out of overlay-snippets.js.
   *
   * JOB OF THIS FILE: everything about EDITING one snippet — loading it into the
   * edit boxes (startEdit, also used by F1 left-click and right-click Edit),
   * detecting unsaved changes (hasEditChanges, used by the close guard),
   * cancelling safely (cancelEdit), and deleting with Undo (deleteSnippet).
   * The SAVE path itself lives in overlay-snippets-persistence.js (handleSave);
   * this file never writes storage except deleteSnippet, which goes through
   * CS.snippetsState.enqueueWrite + CS.storage (Milestone 2.6 surfacing).
   *
   * ORDER THAT MUST NOT CHANGE: startEdit fills the boxes and records
   * originalEditData BEFORE clearing the cs-editing highlight and re-applying
   * it to the clicked card; cancelEdit clears editingSnippetId BEFORE
   * updateFolderInputState so the folder input unlocks in the same pass.
   * deleteSnippet cancels the edit FIRST when deleting the snippet being
   * edited, so no draft of a dead snippet can be flushed afterwards.
   *
   * This file injects BEFORE overlay-snippets.js, so anything it needs from
   * the view layer arrives only via CS.snippets.* at CALL time. Never capture
   * those functions at load time.
   *
   * VERIFIED: static checks + reviewer diff proving verbatim bodies; brief user
   * smoke tests. NOT battle tested.
   *
   * WHERE A BUG WOULD BE, by symptom:
   *   - boxes empty on Edit/click, or wrong snippet loaded -> startEdit fill order
   *   - close-without-saving prompt appears/disappears wrongly -> hasEditChanges
   *   - Cancel leaves boxes filled or highlight stuck -> cancelEdit clear order
   *   - delete of the snippet being edited resurrects its draft -> deleteSnippet
   *     cancelEdit runs synchronously before the queue; Undo reads, dedupes by id
   *     and saves inside one queue unit -> deleteSnippet closure
   */

  function hasEditChanges() {
    if (!CS.state.editingSnippetId || !CS.state.originalEditData) return false;
    const ui = CS.ui;
    const currentTitle = ui.titleInput ? ui.titleInput.value.trim() : '';
    const currentFolder = ui.folderInput ? ui.folderInput.value.trim() : '';
    const currentContent = ui.contentInput ? ui.contentInput.value.trim() : '';
    const orig = CS.state.originalEditData;
    return (
      currentTitle !== orig.title ||
      currentFolder !== orig.folder ||
      currentContent !== orig.content
    );
  }

  function startEdit(snippet) {
    if (!snippet) return;
    const ui = CS.ui;
    if (ui.titleInput) ui.titleInput.value = snippet.title || '';
    if (ui.folderInput) ui.folderInput.value = snippet.folder || '';
    if (ui.contentInput) ui.contentInput.value = snippet.content || '';

    CS.state.editingSnippetId = snippet.id;
    CS.state.originalEditData = {
      title: snippet.title || '',
      folder: snippet.folder || '',
      content: snippet.content || '',
    };

    if (ui.formLabel) ui.formLabel.textContent = CS.i18n.t('edit_snippet');
    if (ui.saveBtn) ui.saveBtn.textContent = CS.i18n.t('btn_update');
    if (ui.cancelEditBtn) ui.cancelEditBtn.hidden = false;

    CS.snippetsHelpers
      .queryOverlay('.cs-item.cs-editing')
      .forEach(item => item.classList.remove('cs-editing'));
    CS.snippetsHelpers.queryOverlay('.cs-item').forEach(item => {
      if (item.dataset.id === snippet.id) item.classList.add('cs-editing');
    });

    CS.snippetsFolders.updateFolderInputState();
    void CS.drafts.clearDraft();

    if (ui.contentInput) ui.contentInput.focus();
  }

  function cancelEdit() {
    const ui = CS.ui;
    CS.snippetsHelpers
      .queryOverlay('.cs-item.cs-editing')
      .forEach(item => item.classList.remove('cs-editing'));
    CS.state.editingSnippetId = null;
    CS.state.originalEditData = null;

    if (ui.titleInput) ui.titleInput.value = '';
    if (ui.folderInput) ui.folderInput.value = CS.state.drilledFolder || '';
    if (ui.contentInput) ui.contentInput.value = '';

    if (ui.formLabel) ui.formLabel.textContent = CS.i18n.t('new_snippet');
    if (ui.saveBtn) ui.saveBtn.textContent = CS.i18n.t('btn_save');
    if (ui.cancelEditBtn) ui.cancelEditBtn.hidden = true;

    CS.snippetsFolders.updateFolderInputState();
    void CS.drafts.clearDraft();
    if (ui.titleInput) ui.titleInput.focus();
  }

  async function deleteSnippet(id) {
    try {
      if (CS.state.editingSnippetId === id) {
        CS.snippets.cancelEdit(); // cancelling before the queue prevents a draft timer for a dead snippet; if the delete then fails, storage and the stored snippet stay intact (same as the user pressing Cancel first).
      }

      let deletedItem = null;
      await CS.snippetsState.enqueueWrite(async () => {
        const snippets = await CS.storage.getSnippets();
        const found = snippets.find(s => s.id === id);
        if (!found) return;
        deletedItem = { ...found };
        await CS.storage.saveSnippets(snippets.filter(s => s.id !== id));
      });
      if (!deletedItem) return;

      const loaded = await CS.snippetsPersistence.load();
      if (loaded === null) return;

      CS.toast.showToast(CS.i18n.t('toast_deleted'), 'success', CS.i18n.t('btn_undo'), async () => {
        try {
          await CS.snippetsState.enqueueWrite(async () => {
            const current = await CS.storage.getSnippets();
            if (!current.some(s => s.id === deletedItem.id)) {
              current.push({ ...deletedItem });
              await CS.storage.saveSnippets(current);
            }
          });
          const l = await CS.snippetsPersistence.load();
          if (l !== null) CS.toast.showToast(CS.i18n.t('toast_restored'));
        } catch (err) {
          CS.recordError('snippet/undo', err);
          if (!(err && err.csStorageToastShown)) CS.toast.showToast(CS.i18n.t('err_save'), 'error');
        }
      });
    } catch (err) {
      CS.recordError('snippet/delete', err);
      if (!(err && err.csStorageToastShown)) CS.toast.showToast(CS.i18n.t('err_save'), 'error');
    }
  }

  CS.snippetsEdit = { hasEditChanges, startEdit, cancelEdit, deleteSnippet };
})();
