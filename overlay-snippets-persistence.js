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
   * ORDER THAT MUST NOT CHANGE (violating it silently corrupts manual order): every snippet/folder
   * write goes through CS.snippetsState.enqueueWrite; handleSave() writes BOTH keys atomically with
   * ONE CS.storage.writeBoth() inside one enqueueWrite (never separate saveSnippets/saveFolders).
   * Storage WRITE failures toast once inside writeWithError and rethrow an error tagged
   * csStorageToastShown, so the catches here show err_save ONLY when that tag is absent.
   * load() failures render load_failed and return null WITHOUT a toast — callers must
   * suppress success toasts on null.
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
   *   - duplicate new snippet on rapid Save / Escape -> check saveInFlight / saveInFlightSig
   *     coalescing in handleSave()
   *   - duplicate "Save failed" toasts on one failed write -> the writeWithError wrapper tags the
   *     error with csStorageToastShown, so every catch here must test err && err.csStorageToastShown
   *     before showing err_save (the 'missing' branch toast is the one intentional exception)
   *   - saved into the wrong card after clicking another card mid-save -> check req.editingId
   *     capture in captureRequest()
   *   - form wiped after a failed save -> check post-queue-only reset in doHandleSave
   *   - "Save failed" toast but data actually written -> overlay-storage.js wrapper (do not
   *     weaken it to silence the toast)
   */

  async function load() {
    try {
      let folders = null;
      let snippets = null;
      await CS.snippetsState.enqueueWrite(async () => {
        folders = await CS.storage.getFolders();
        snippets = await CS.storage.getSnippets();
        const healed = new Set(folders);
        for (const s of snippets) {
          if (s.folder && !healed.has(s.folder)) healed.add(s.folder);
        }
        const result = [...healed];
        if (result.length !== folders.length) {
          await CS.storage.saveFolders(result);
        }
        folders = result;
      });
      CS.state.folders = new Set(folders);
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

  let saveInFlight = null;
  let saveInFlightSig = null;
  let saveFollowUp = null;

  function captureRequest() {
    const ui = CS.ui;
    const rawTitle = ui.titleInput ? ui.titleInput.value : '';
    const rawContent = ui.contentInput ? ui.contentInput.value : '';
    const rawFolder = ui.folderInput ? ui.folderInput.value : '';
    const title = rawTitle.trim();
    const content = rawContent.trim();
    const folder = CS.state.drilledFolder !== null ? CS.state.drilledFolder : rawFolder.trim();
    const editingId = CS.state.editingSnippetId;
    const isEditing = !!editingId;
    const lang = CS.state.settings.language === 'tr' ? 'tr' : 'en';
    const sig = JSON.stringify([editingId || null, title, folder || '', content]);
    return {
      rawTitle,
      rawContent,
      rawFolder,
      title,
      content,
      folder,
      editingId,
      isEditing,
      lang,
      sig,
    };
  }

  function handleSave() {
    const req = captureRequest();
    if (!req.title && !req.content) {
      CS.toast.showToast(CS.i18n.t('err_empty'), 'error');
      return Promise.resolve(false);
    }
    if (!saveInFlight) return startSave(req);
    if (req.sig === saveInFlightSig) return saveInFlight;
    if (saveFollowUp) return saveFollowUp;
    const runFollowUp = () => {
      saveFollowUp = null;
      const next = captureRequest();
      if (!next.title && !next.content) {
        CS.toast.showToast(CS.i18n.t('err_empty'), 'error');
        return Promise.resolve(false);
      }
      return startSave(next);
    };
    const wrapped = saveInFlight.then(runFollowUp, runFollowUp);
    saveFollowUp = wrapped;
    return wrapped;
  }

  function startSave(req) {
    if (CS.ui.saveBtn) CS.ui.saveBtn.disabled = true;
    const p = doHandleSave(req);
    let tracked;
    tracked = p.finally(() => {
      if (saveInFlight === tracked) {
        saveInFlight = null;
        saveInFlightSig = null;
      }
      if (CS.ui.saveBtn) CS.ui.saveBtn.disabled = false;
    });
    saveInFlight = tracked;
    saveInFlightSig = req.sig;
    return tracked;
  }

  async function doHandleSave(req) {
    try {
      const outcome = await CS.snippetsState.enqueueWrite(async () => {
        const list = await CS.storage.getSnippets();
        if (req.isEditing && !list.some(s => s.id === req.editingId)) return { status: 'missing' };
        let finalTitle = req.title;
        if (req.title) {
          const dup = list.find(
            s =>
              s.type !== 'subfolder' &&
              (s.title || '').toLocaleLowerCase(req.lang) ===
                req.title.toLocaleLowerCase(req.lang) &&
              (s.folder || '') === (req.folder || '') &&
              s.id !== req.editingId
          );
          if (dup) {
            const ok = confirm(CS.i18n.t('confirm_duplicate', { title: req.title }));
            if (ok) {
              let nextList = list.map(s =>
                s.id === dup.id ? { ...s, content: req.content, updatedAt: Date.now() } : s
              );
              if (req.isEditing) nextList = nextList.filter(s => s.id !== req.editingId);
              const storedFolders = await CS.storage.getFolders();
              const nextFolders =
                req.folder && !storedFolders.includes(req.folder)
                  ? [...storedFolders, req.folder]
                  : storedFolders;
              await CS.storage.writeBoth(nextList, nextFolders);
              return { status: 'replaced', snippets: nextList, folders: nextFolders };
            }
            finalTitle = CS.snippetsHelpers.getUniqueTitle(req.title, req.folder || '', list);
          }
        }
        if (req.isEditing) {
          const idx = list.findIndex(s => s.id === req.editingId);
          if (idx === -1) return { status: 'missing' };
          const prev = list[idx];
          const next = {
            ...prev,
            title: finalTitle,
            folder: req.folder || '',
            content: req.content,
            updatedAt: Date.now(),
          };
          if ((prev.folder || '') !== (req.folder || '')) delete next.subfolder;
          list[idx] = next;
        } else {
          list.push({
            id: CS.snippetsHelpers.newId(id => list.some(s => s.id === id)),
            title: finalTitle,
            folder: req.folder || '',
            content: req.content,
            createdAt: Date.now(),
          });
        }
        const storedFolders = await CS.storage.getFolders();
        const nextFolders =
          req.folder && !storedFolders.includes(req.folder)
            ? [...storedFolders, req.folder]
            : storedFolders;
        await CS.storage.writeBoth(list, nextFolders);
        return { status: 'saved', snippets: list, folders: nextFolders };
      });
      if (outcome.status === 'missing') {
        CS.recordError('save/missing-target', new Error('editing target no longer exists'));
        CS.toast.showToast(CS.i18n.t('err_save'), 'error');
        return false;
      }
      CS.state.snippets = outcome.snippets;
      CS.state.folders = new Set(outcome.folders);
      // A queued follow-up save (a different form state pressed while this save is in
      // flight) re-captures the CURRENT form when it starts, so keep the edit chrome and
      // inputs intact while a follow-up is pending - otherwise this reset would clear the
      // title/target the follow-up is about to save. The follow-up's own save resets.
      if (!saveFollowUp) {
        if (CS.state.editingSnippetId === req.editingId) {
          CS.state.editingSnippetId = null;
          CS.state.originalEditData = null;
          if (CS.ui.formLabel) CS.ui.formLabel.textContent = CS.i18n.t('new_snippet');
          if (CS.ui.saveBtn) CS.ui.saveBtn.textContent = CS.i18n.t('btn_save');
          if (CS.ui.cancelEditBtn) CS.ui.cancelEditBtn.hidden = true;
        }
        if (CS.ui.titleInput && CS.ui.titleInput.value === req.rawTitle)
          CS.ui.titleInput.value = '';
        if (CS.ui.folderInput && CS.ui.folderInput.value === req.rawFolder)
          CS.ui.folderInput.value = CS.state.drilledFolder || '';
        if (CS.ui.contentInput && CS.ui.contentInput.value === req.rawContent)
          CS.ui.contentInput.value = '';
        CS.snippets.updateFolderInputState();
      }
      let draftOk = true;
      if (!CS.state.editingSnippetId) {
        if (CS.drafts.isDraftEmpty(CS.drafts.currentDraft()))
          draftOk = await CS.drafts.clearDraft();
        else CS.drafts.scheduleDraft();
      }
      const loaded = await CS.snippetsPersistence.load();
      if (draftOk && loaded !== null) {
        const key =
          outcome.status === 'replaced' || !req.isEditing ? 'toast_saved' : 'toast_updated';
        CS.toast.showToast(CS.i18n.t(key));
      }
      return draftOk;
    } catch (err) {
      CS.recordError('save', err);
      if (!(err && err.csStorageToastShown)) CS.toast.showToast(CS.i18n.t('err_save'), 'error');
      return false;
    }
  }

  CS.snippetsPersistence = { load, handleSave };
})();
