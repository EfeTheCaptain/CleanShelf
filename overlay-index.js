(() => {
  'use strict';
  const CS = globalThis.CleanShelf;
  if (!CS || CS.aborted) return;

  /** @type {CleanShelfState} */
  CS.state = CS.createState();
  CS.state.searchQuery = '';
  /** @type {CleanShelfUI} */
  CS.ui = {};
  CS.uiBuild.build(() => CS.uiState.showMain && CS.uiState.showMain());
  CS.uiContext.init();
  CS.uiEvents.init();

  // --- BOOTSTRAP ---
  (async () => {
    try {
      CS.state.settings = await CS.storage.getSettings();
    } catch (err) {
      CS.recordError('settings/load', err);
    }
    CS.options.applySettingsToDom();
    CS.options.syncOptionRadios();
    if (CS.i18n && typeof CS.i18n.applyTranslations === 'function') {
      try {
        CS.i18n.applyTranslations();
      } catch (err) {
        CS.recordError('i18n', err);
      }
    }
    await CS.drafts.loadDraft();
    await CS.snippets.load();
    CS.ui.focusPrimary();
    requestAnimationFrame(() => {
      try {
        CS.ui.focusPrimary();
      } catch (_) {
        /* ignore */
      }
    });
  })();
})();
