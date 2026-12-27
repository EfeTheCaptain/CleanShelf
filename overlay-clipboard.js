(() => {
  'use strict';
  const CS = globalThis.CleanShelf;
  if (!CS || CS.aborted) return;

  // Fallback textarea lives in the closed shadow root (never host/document.body).

  /**
   * @param {string} text
   * @returns {Promise<void>}
   */
  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      return;
    } catch (_) {
      // Fallback node lives in the closed shadow root so page scripts cannot
      // read the copied text; never append to CS.ui.host or document.body.
      if (!CS.ui || !CS.ui.shadow) throw new Error('shadow root unavailable');
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0;';
      CS.ui.shadow.appendChild(ta);
      let ok = false;
      try {
        ta.select();
        try {
          ok = document.execCommand('copy');
        } catch (_) {
          /* ignore */
        }
      } finally {
        ta.remove();
      }
      if (!ok) throw new Error('clipboard write failed');
    }
  }

  /**
   * @param {CleanShelfSnippet} snippet
   * @returns {Promise<void>}
   */
  async function copySnippet(snippet) {
    const text = snippet && snippet.content ? snippet.content : '';
    if (!text) {
      CS.toast.showToast(CS.i18n.t('toast_nothing'), 'error');
      return;
    }
    try {
      await copyText(text);
      CS.toast.showToast(CS.i18n.t('toast_copied'));
    } catch (err) {
      CS.recordError('clipboard', err);
      CS.toast.showToast(CS.i18n.t('err_copy'), 'error');
    }
  }

  /** @type {CleanShelfClipboardModule} */
  const clipboard = { copyText, copySnippet };
  CS.clipboard = clipboard;
})();
