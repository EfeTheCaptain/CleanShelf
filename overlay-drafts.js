(() => {
  'use strict';
  const CS = globalThis.CleanShelf;
  if (!CS || CS.aborted) return;

  /**
   * @param {"idle"|"dirty"|"saved"|"error"} s
   */
  function setDraftState(s) {
    const el = CS.ui && CS.ui.draftIndicator;
    if (el) el.dataset.state = s;
  }

  /**
   * @returns {{title: string, folder: string, content: string, updatedAt: number}}
   */
  function currentDraft() {
    const ui = CS.ui || {};
    // If drilled into a folder, that folder overrides everything
    const folderVal =
      CS.state.drilledFolder !== null
        ? CS.state.drilledFolder
        : ui.folderInput
          ? ui.folderInput.value
          : '';

    return {
      title: ui.titleInput ? ui.titleInput.value : '',
      folder: folderVal,
      content: ui.contentInput ? ui.contentInput.value : '',
      updatedAt: Date.now(),
    };
  }

  /**
   * @param {{title: string, folder: string, content: string, updatedAt: number}} d
   * @returns {boolean}
   */
  function isDraftEmpty(d) {
    return !d.title && !d.folder && !d.content;
  }

  /** @returns {Promise<void>} */
  async function persistDraft() {
    CS.state.draftTimer = null;
    if (CS.state.editingSnippetId) return; // Only draft new snippets

    const draft = currentDraft();
    if (isDraftEmpty(draft)) {
      try {
        await CS.storage.removeDraft();
        setDraftState('idle');
      } catch (err) {
        CS.recordError('draft/clear', err);
        setDraftState('error');
      }
      return;
    }
    try {
      await CS.storage.setDraft(draft);
      setDraftState('saved');
    } catch (err) {
      CS.recordError('draft/save', err);
      setDraftState('error');
    }
  }

  function scheduleDraft() {
    if (CS.state.editingSnippetId) return;
    setDraftState('dirty');
    clearTimeout(CS.state.draftTimer);

    const delay = CS.state.settings.draftRate === 'relaxed' ? 2000 : CS.constants.DRAFT_DEBOUNCE_MS;

    CS.state.draftTimer = setTimeout(persistDraft, delay);
  }

  /** @returns {Promise<boolean>} */
  // Flush failure is reported via the boolean and the 'error' indicator, not swallowed.
  async function flushDraft() {
    if (CS.state.draftTimer == null) return true;
    clearTimeout(CS.state.draftTimer);
    CS.state.draftTimer = null;
    if (CS.state.editingSnippetId) return true;

    const draft = currentDraft();
    try {
      if (isDraftEmpty(draft)) {
        await CS.storage.removeDraft();
        setDraftState('idle');
      } else {
        await CS.storage.setDraft(draft);
        setDraftState('saved');
      }
      return true;
    } catch (err) {
      CS.recordError('draft/flush', err);
      setDraftState('error');
      return false;
    }
  }

  /** @returns {Promise<void>} */
  async function loadDraft() {
    try {
      const draft = await CS.storage.getDraft();
      if (!draft || isDraftEmpty(draft) || CS.state.editingSnippetId) {
        setDraftState('idle');
        return;
      }
      if (CS.ui.titleInput)
        CS.ui.titleInput.value = typeof draft.title === 'string' ? draft.title : '';
      if (CS.ui.folderInput && CS.state.drilledFolder === null) {
        CS.ui.folderInput.value = typeof draft.folder === 'string' ? draft.folder : '';
      }
      if (CS.ui.contentInput)
        CS.ui.contentInput.value = typeof draft.content === 'string' ? draft.content : '';
      setDraftState('saved');
    } catch (err) {
      CS.recordError('draft/load', err);
      setDraftState('error');
    }
  }

  /** @returns {Promise<boolean>} */
  // Clear failure is reported via the boolean and the 'error' indicator, not swallowed.
  async function clearDraft() {
    clearTimeout(CS.state.draftTimer);
    CS.state.draftTimer = null;
    try {
      await CS.storage.removeDraft();
      setDraftState('idle');
      return true;
    } catch (err) {
      CS.recordError('draft/clear', err);
      setDraftState('error');
      return false;
    }
  }

  /** @type {CleanShelfDraftsModule} */
  const drafts = {
    setDraftState,
    currentDraft,
    isDraftEmpty,
    persistDraft,
    scheduleDraft,
    flushDraft,
    loadDraft,
    clearDraft,
  };
  CS.drafts = drafts;
})();
