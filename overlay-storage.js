(() => {
  'use strict';
  const CS = globalThis.CleanShelf;
  if (!CS || CS.aborted) return;

  /*
   * SEAM NOTES (D-3):
   *   - writeBoth(snippets, folders) is the ONLY two-key write; it issues ONE
   *     chrome.storage.local.set so Chrome applies both keys or neither.
   *   - getSnippets / getFolders propagate read errors (getFolders has NO catch).
   *   - writeWithError tags rethrown errors with csStorageToastShown = true so
   *     callers do not double-toast.
   *   - getSettings / persistSettings keep their existing non-toasting behavior
   *     (accepted).
   */

  /**
   * @typedef {Object} CleanShelfSnippet
   * @property {string} id
   * @property {string} title
   * @property {string} folder
   * @property {string} content
   * @property {"subfolder"} [type]
   * @property {string} [subfolder]
   * @property {number} [sortOrder]
   * @property {number} createdAt
   * @property {number} [updatedAt]
   */

  /**
   * @typedef {Object} CleanShelfSettings
   * @property {"grid"|"list"} layout
   * @property {"dark"|"light"|"dracula"|"nord"|"sepia"|"dark-sepia"} theme
   * @property {"normal"|"high"} contrast
   * @property {"sm"|"md"|"lg"} fontSize
   * @property {"fast"|"relaxed"} draftRate
   * @property {"en"|"tr"} language
   */

  /**
   * @typedef {Object} CleanShelfDraft
   * @property {string} title
   * @property {string} folder
   * @property {string} content
   * @property {number} updatedAt
   */

  /**
   * @returns {Promise<CleanShelfSnippet[]>}
   */
  async function getSnippets() {
    const res = await chrome.storage.local.get(CS.constants.STORAGE_KEY);
    const list = res[CS.constants.STORAGE_KEY];
    return Array.isArray(list) ? list : [];
  }

  /**
   * @param {string} where
   * @param {() => Promise<void>} write
   * @returns {Promise<void>}
   */
  async function writeWithError(where, write) {
    try {
      await write();
    } catch (err) {
      CS.recordError(where, err);
      if (
        CS.i18n &&
        typeof CS.i18n.t === 'function' &&
        CS.toast &&
        typeof CS.toast.showToast === 'function'
      ) {
        CS.toast.showToast(CS.i18n.t('err_save'), 'error');
      }
      // Throw a tagged error so callers do not double-toast on write failure.
      // If `err` is an Error on which assignment succeeds, tag it in place;
      // otherwise create a fresh Error carrying the original value. The
      // assignment is wrapped in try/catch so frozen errors still throw tagged.
      let tagged = err;
      try {
        if (err instanceof Error) {
          err.csStorageToastShown = true;
          tagged = err;
        } else {
          throw new Error('not an Error');
        }
      } catch (_) {
        tagged = new Error(String(err));
        try {
          tagged.csStorageToastShown = true;
        } catch (_) {
          // Nothing more we can do; the throw still happens below.
        }
      }
      throw tagged;
    }
  }

  /**
   * Only two-key write; one `set` means Chrome applies both keys or neither.
   * @param {CleanShelfSnippet[]} snippets
   * @param {string[]} folders
   * @returns {Promise<void>}
   */
  async function writeBoth(snippets, folders) {
    await writeWithError('save', () =>
      chrome.storage.local.set({
        [CS.constants.STORAGE_KEY]: snippets,
        [CS.constants.FOLDERS_KEY]: folders,
      })
    );
  }

  /**
   * @param {CleanShelfSnippet[]} list
   * @returns {Promise<void>}
   */
  async function saveSnippets(list) {
    await writeWithError('storage/snippets', () =>
      chrome.storage.local.set({ [CS.constants.STORAGE_KEY]: list })
    );
  }

  /**
   * @returns {Promise<CleanShelfSettings>}
   */
  async function getSettings() {
    try {
      const res = await chrome.storage.local.get(CS.constants.SETTINGS_KEY);
      const s = res[CS.constants.SETTINGS_KEY] || {};
      const validThemes = ['dark', 'light', 'dracula', 'nord', 'sepia', 'dark-sepia'];
      return {
        layout: s.layout === 'list' ? 'list' : 'grid',
        theme: validThemes.includes(s.theme) ? s.theme : 'dark',
        contrast: s.contrast === 'high' ? 'high' : 'normal',
        fontSize: s.fontSize === 'sm' ? 'sm' : s.fontSize === 'lg' ? 'lg' : 'md',
        draftRate: s.draftRate === 'relaxed' ? 'relaxed' : 'fast',
        density:
          s.density === 'expanded' || s.density === 'compact' || s.density === 'minimum'
            ? s.density
            : CS.constants.DEFAULT_SETTINGS.density,
        sortMode:
          s.sortMode === 'newest' || s.sortMode === 'title' || s.sortMode === 'manual'
            ? s.sortMode
            : 'newest',
        language: s.language === 'tr' ? 'tr' : 'en',
      };
    } catch (_) {
      return { ...CS.constants.DEFAULT_SETTINGS };
    }
  }

  /** @returns {Promise<void>} */
  async function persistSettings() {
    try {
      await chrome.storage.local.set({
        [CS.constants.SETTINGS_KEY]: {
          ...CS.state.settings,
          density: CS.state.settings.density,
          sortMode: CS.state.settings.sortMode,
        },
      });
    } catch (err) {
      CS.recordError('settings/save', err);
    }
  }

  /**
   * @returns {Promise<CleanShelfDraft|null>}
   */
  async function getDraft() {
    const res = await chrome.storage.local.get(CS.constants.DRAFT_KEY);
    return res[CS.constants.DRAFT_KEY] || null;
  }

  /**
   * @param {CleanShelfDraft} draft
   * @returns {Promise<void>}
   */
  async function setDraft(draft) {
    await writeWithError('storage/draft/set', () =>
      chrome.storage.local.set({ [CS.constants.DRAFT_KEY]: draft })
    );
  }

  /** @returns {Promise<void>} */
  async function removeDraft() {
    await writeWithError('storage/draft/remove', () =>
      chrome.storage.local.remove(CS.constants.DRAFT_KEY)
    );
  }

  /**
   * @returns {Promise<string[]>}
   * @throws on read failure (propagates the underlying rejection)
   */
  async function getFolders() {
    const res = await chrome.storage.local.get(CS.constants.FOLDERS_KEY);
    const list = res[CS.constants.FOLDERS_KEY];
    return Array.isArray(list) ? list : [];
  }

  /**
   * @param {string[]} folders
   * @returns {Promise<void>}
   */
  async function saveFolders(folders) {
    await writeWithError('storage/folders', () =>
      chrome.storage.local.set({ [CS.constants.FOLDERS_KEY]: folders })
    );
  }

  /** @type {CleanShelfStorageModule} */
  const storage = {
    getSnippets,
    saveSnippets,
    getSettings,
    persistSettings,
    getDraft,
    setDraft,
    removeDraft,
    getFolders,
    saveFolders,
    writeBoth,
  };
  CS.storage = storage;
})();
