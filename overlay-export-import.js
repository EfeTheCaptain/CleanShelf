(() => {
  'use strict';
  const CS = globalThis.CleanShelf;
  if (!CS || CS.aborted) return;

  /*
   * SEAM NOTES (D-3):
   *   - exportSnippets reads a fresh storage snapshot inside one read-only
   *     enqueueWrite unit and downloads it; no reliance on stale CS.state.
   *   - importFromFile overwrites matching ids (merge) or replaces all
   *     snippets + folders (replace). Both candidates land in a single queue
   *     unit with ONE writeBoth call (atomic two-key write).
   */

  /**
   * @typedef {Object} CleanShelfExportData
   * @property {number} version
   * @property {string} exportedAt
   * @property {string[]} folders
   * @property {CleanShelfSnippet[]} snippets
   */

  // NUL-like separator avoiding concatenation collisions in marker-title keys.
  const FOLDER_SEP = String.fromCharCode(0);

  /**
   * @returns {Promise<void>}
   */
  async function exportSnippets() {
    try {
      let snapshot = null;
      await CS.snippetsState.enqueueWrite(async () => {
        snapshot = {
          snippets: await CS.storage.getSnippets(),
          folders: await CS.storage.getFolders(),
        };
      });

      const data = {
        version: 3, // Bumped version for subfolders
        exportedAt: new Date().toISOString(),
        folders: Array.from(snapshot.folders),
        snippets: snapshot.snippets,
      };
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `cleanshelf-${Date.now()}.json`;
      a.style.display = 'none';
      // Anchor lives only in CS.ui.shadow; never document.body / CS.ui.host.
      if (!CS.ui || !CS.ui.shadow) throw new Error('shadow root unavailable');
      CS.ui.shadow.appendChild(a);
      try {
        a.click();
      } finally {
        a.remove();
      }
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      CS.toast.showToast(CS.i18n.t('toast_exported', { count: snapshot.snippets.length }));
    } catch (err) {
      CS.recordError('export', err);
      if (!(err && err.csStorageToastShown)) {
        CS.toast.showToast(CS.i18n.t('err_export'), 'error');
      }
    }
  }

  /**
   * @param {File} file
   * @param {"replace"|"merge"} mode
   * @returns {Promise<void>}
   */
  function importFromFile(file, mode) {
    if (file.size > 10 * 1024 * 1024) {
      CS.toast.showToast(CS.i18n.t('err_import_too_large'), 'error');
      return;
    }

    const reader = new FileReader();
    reader.onload = async () => {
      try {
        // Stage 1 — static validation (pure parse + throw, zero storage I/O).
        const data = JSON.parse(String(reader.result));
        if (
          !data ||
          typeof data !== 'object' ||
          Array.isArray(data) ||
          !Array.isArray(data.snippets)
        ) {
          throw new Error('invalid file: missing snippets array');
        }
        if (mode !== 'merge' && mode !== 'replace') {
          throw new Error('invalid import mode');
        }

        // Folders: undefined -> []; array -> each element non-empty trimmed
        // string; anything else -> throw.
        let rawFolders;
        if (data.folders === undefined) {
          rawFolders = [];
        } else if (Array.isArray(data.folders)) {
          for (const f of data.folders) {
            if (typeof f !== 'string' || f.trim().length === 0) {
              throw new Error('invalid file: invalid folders');
            }
          }
          rawFolders = data.folders.map(f => f.trim());
        } else {
          throw new Error('invalid file: invalid folders');
        }

        // Snippets: valid objects with unique non-empty string ids (NO randomUUID
        // fallback — rejects the whole file on bad ids).
        const seenIds = new Set();
        for (const s of data.snippets) {
          if (
            !s ||
            typeof s !== 'object' ||
            Array.isArray(s) ||
            typeof s.id !== 'string' ||
            s.id.length === 0
          ) {
            throw new Error('invalid file: invalid snippet id');
          }
          if (seenIds.has(s.id)) {
            throw new Error('invalid file: duplicate snippet ids');
          }
          seenIds.add(s.id);
        }

        // Version mismatch: warning-only, never blocks the import.
        if (data.version !== 3) {
          CS.recordError('import/version', new Error(`expected version 3, got ${data.version}`));
        }

        // Stage 2 — pure normalization (no storage).
        // Reserved 'Unfiled' (any case variant) maps to root '' — see SPEC F-I:
        // pre-A4 backups may legitimately contain an 'Unfiled' folder; rejecting
        // would lock users out of their own backups.
        const normalizeFolder = v => {
          if (typeof v !== 'string') return '';
          if (v.toLowerCase() === CS.constants.UNFILED.toLowerCase()) return '';
          return v;
        };

        /** @type {{ base: CleanShelfSnippet, hasCreatedAt: boolean, hasSortOrder: boolean }[]} */
        const records = data.snippets.map(s => {
          const hasCreatedAt = typeof s.createdAt === 'number';
          const hasSortOrder = typeof s.sortOrder === 'number';
          const base = {
            id: s.id,
            title: typeof s.title === 'string' ? s.title : '',
            folder: normalizeFolder(s.folder),
            content: typeof s.content === 'string' ? s.content : '',
            type: s.type === 'subfolder' ? 'subfolder' : undefined,
            subfolder: typeof s.subfolder === 'string' ? s.subfolder : undefined,
            sortOrder: hasSortOrder ? s.sortOrder : undefined,
            createdAt: hasCreatedAt ? s.createdAt : 0,
            updatedAt: typeof s.updatedAt === 'number' ? s.updatedAt : undefined,
          };
          return { base, hasCreatedAt, hasSortOrder };
        });

        // File folders: deduped, non-empty, no reserved 'Unfiled' case-variant;
        // never an '' entry.
        const fileFolders = [];
        const fileFolderSet = new Set();
        const addFileFolder = f => {
          if (typeof f !== 'string') return;
          const t = f.trim();
          if (!t) return;
          if (t.toLowerCase() === CS.constants.UNFILED.toLowerCase()) return;
          if (fileFolderSet.has(t)) return;
          fileFolderSet.add(t);
          fileFolders.push(t);
        };
        for (const f of rawFolders) addFileFolder(f);
        for (const { base } of records) {
          if (base.folder) addFileFolder(base.folder);
        }

        // Stage 3 — confirm (outside queue). Cancel -> silent return.
        const normalizedCount = data.snippets.length;
        const current = (CS.state.snippets || []).length;
        const msg =
          mode === 'merge'
            ? CS.i18n.t('confirm_import_merge', { count: normalizedCount, current })
            : CS.i18n.t('confirm_import_replace', { current, count: normalizedCount });
        if (!confirm(msg)) return;

        // Stage 4 — ONE write queue unit.
        await CS.snippetsState.enqueueWrite(async () => {
          const currentSnippets = await CS.storage.getSnippets();
          const currentFolders = await CS.storage.getFolders();

          let finalSnippets;
          let finalFolders;
          const renames = [];

          if (mode === 'merge') {
            const existingMap = new Map(currentSnippets.map(s => [s.id, s]));

            for (const { base, hasCreatedAt, hasSortOrder } of records) {
              const ex = existingMap.get(base.id);
              const next = {
                id: base.id,
                title: base.title,
                folder: base.folder,
                content: base.content,
                type: base.type,
                subfolder: base.subfolder,
                sortOrder: hasSortOrder ? base.sortOrder : ex ? ex.sortOrder : undefined,
                createdAt: hasCreatedAt
                  ? base.createdAt
                  : ex && typeof ex.createdAt === 'number'
                    ? ex.createdAt
                    : Date.now(),
                updatedAt: base.updatedAt,
              };
              const titleChanged = ex && (ex.title || '') !== (next.title || '');
              const folderChanged = ex && (ex.folder || '') !== (next.folder || '');
              if (
                ex &&
                ex.type === 'subfolder' &&
                next.type === 'subfolder' &&
                (titleChanged || folderChanged)
              ) {
                renames.push({
                  fromFolder: ex.folder || '',
                  fromTitle: ex.title || '',
                  toId: base.id,
                });
              }
              existingMap.set(base.id, next);
            }
            finalSnippets = Array.from(existingMap.values());

            const deduped = new Set();
            for (const f of [...currentFolders, ...fileFolders]) {
              if (typeof f !== 'string' || f.trim().length === 0) continue;
              if (f.toLowerCase() === CS.constants.UNFILED.toLowerCase()) continue;
              deduped.add(f);
            }
            finalFolders = Array.from(deduped);
          } else {
            finalSnippets = records.map(({ base, hasCreatedAt }) => ({
              id: base.id,
              title: base.title,
              folder: base.folder,
              content: base.content,
              type: base.type,
              subfolder: base.subfolder,
              sortOrder: base.sortOrder,
              createdAt: hasCreatedAt ? base.createdAt : Date.now(),
              updatedAt: base.updatedAt,
            }));
            finalFolders = [...fileFolders];
          }

          // Marker overwrite re-link pass (renames only, empty in replace).
          for (const { fromFolder, fromTitle, toId } of renames) {
            const markerStillThere = finalSnippets.some(
              s =>
                (s.folder || '') === fromFolder && s.title === fromTitle && s.type === 'subfolder'
            );
            if (markerStillThere) continue;
            const targetMarker = finalSnippets.find(s => s.id === toId && s.type === 'subfolder');
            if (!targetMarker) continue;
            for (const c of finalSnippets) {
              if (
                c.type !== 'subfolder' &&
                (c.folder || '') === fromFolder &&
                c.subfolder === fromTitle
              ) {
                c.folder = targetMarker.folder || '';
                c.subfolder = targetMarker.title;
              }
            }
          }

          // Universal orphan-subfolder sweep (always, both modes).
          const validKeys = new Set(
            finalSnippets
              .filter(
                s => s.type === 'subfolder' && typeof s.title === 'string' && s.title.length > 0
              )
              .map(s => (s.folder || '') + FOLDER_SEP + s.title)
          );
          for (const s of finalSnippets) {
            if (s.type === 'subfolder' || !s.subfolder) continue;
            if (!validKeys.has((s.folder || '') + FOLDER_SEP + s.subfolder)) {
              delete s.subfolder;
            }
          }

          // ONE writeBoth call — the only two-key write.
          await CS.storage.writeBoth(finalSnippets, finalFolders);

          // Commit both caches to the exact written arrays with NO intervening
          // await (F-J timing): the queue hands off to Stage 5 right after.
          CS.state.snippets = finalSnippets;
          CS.state.folders = new Set(finalFolders);
        });

        // Stage 5 — after queue resolves (outside queue).
        const ui = CS.ui;
        if (mode === 'replace') {
          // Replace: reset edit state + form chrome but leave
          // titleInput / contentInput values untouched; do NOT call
          // cancelEdit() here.
          CS.state.editingSnippetId = null;
          CS.state.originalEditData = null;
          CS.state.drilledFolder = null;
          if (ui && ui.formLabel) ui.formLabel.textContent = CS.i18n.t('new_snippet');
          if (ui && ui.saveBtn) ui.saveBtn.textContent = CS.i18n.t('btn_save');
          if (ui && ui.cancelEditBtn) ui.cancelEditBtn.hidden = true;
          if (ui && ui.folderInput) ui.folderInput.value = '';
        } else {
          // Merge: leave editingSnippetId / originalEditData / drilledFolder
          // untouched — merge preserves everything, so no edit target vanishes.
        }

        const loaded = await CS.snippetsPersistence.load();
        // loaded === null: write succeeded but repaint failed — show load_failed,
        // never claim import success.
        if (loaded !== null) {
          CS.toast.showToast(CS.i18n.t('toast_imported', { count: normalizedCount }));
        }
      } catch (err) {
        CS.recordError('import', err);
        if (!(err && err.csStorageToastShown)) {
          CS.toast.showToast(CS.i18n.t('err_import'), 'error');
        }
      }
    };
    reader.onerror = err => {
      CS.recordError('import/read', err);
      CS.toast.showToast(CS.i18n.t('err_import_read'), 'error');
    };
    reader.readAsText(file);
  }

  /** @type {CleanShelfExportImportModule} */
  const exportImport = { exportSnippets, importFromFile };
  CS.exportImport = exportImport;
})();
