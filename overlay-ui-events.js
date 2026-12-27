(() => {
  'use strict';
  const CS = globalThis.CleanShelf;
  if (!CS || CS.aborted) return;

  function init() {
    const host = CS.ui.host;
    const shadow = CS.ui.shadow;
    const backdrop = CS.ui.backdrop;
    const card = CS.ui.card;
    const mainView = CS.ui.mainView;
    const listEl = CS.ui.listEl;
    const titleInput = CS.ui.titleInput;
    const folderInput = CS.ui.folderInput;
    const contentInput = CS.ui.contentInput;
    const saveBtn = CS.ui.saveBtn;
    const cancelEditBtn = CS.ui.cancelEditBtn;
    const footer = CS.ui.footer;
    const btnDebug = CS.ui.btnDebug;
    const btnGear = CS.ui.btnGear;
    const optionsBuilt = CS.ui.options;
    const searchInput = CS.uiState.searchInput;
    const btnTips = CS.uiState.btnTips;
    const tipsPanel = CS.uiState.tipsPanel;
    const contextMenu = CS.uiState.contextMenuEl;

    let cleanedUp = false;
    let disconnectObserver = null;

    // --- MAIN VIEW ---
    searchInput.addEventListener('input', () => {
      CS.state.searchQuery = searchInput.value;
      CS.snippets.renderSnippets();
    });
    saveBtn.addEventListener('click', () => CS.snippets.handleSave());

    cancelEditBtn.addEventListener('click', () => CS.snippets.cancelEdit());

    listEl.addEventListener(
      'scroll',
      () => {
        if (CS.ui && CS.ui.contextMenu) CS.ui.contextMenu.hide();
      },
      { passive: true }
    );

    titleInput.addEventListener('input', () => CS.drafts.scheduleDraft());
    folderInput.addEventListener('input', () => CS.drafts.scheduleDraft());
    contentInput.addEventListener('input', () => CS.drafts.scheduleDraft());

    let lastFocusedOverlayEl = null;
    shadow.addEventListener('focusin', e => {
      lastFocusedOverlayEl = e.target;
    });

    function isTextControl(el) {
      if (!el) return false;
      const tag = el.tagName;
      return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable;
    }

    function isVisibleControl(el) {
      return !!el && el.isConnected && !el.disabled && el.offsetParent !== null;
    }

    function focusPrimary() {
      const candidate =
        isTextControl(lastFocusedOverlayEl) && isVisibleControl(lastFocusedOverlayEl)
          ? lastFocusedOverlayEl
          : CS.state.view === 'options' && optionsBuilt.backBtn
            ? optionsBuilt.backBtn
            : searchInput;
      if (!candidate) return;
      try {
        candidate.focus({ preventScroll: true });
      } catch (_) {
        try {
          candidate.focus();
        } catch (_) {
          /* ignore */
        }
      }
    }
    CS.ui.focusPrimary = focusPrimary;
    queueMicrotask(focusPrimary);
    let focusAttempts = 0;
    (function ensureFocus() {
      if (cleanedUp || !host.isConnected || shadow.activeElement === searchInput) return;
      searchInput.focus();
      if (focusAttempts++ < 10) setTimeout(ensureFocus, 30);
    })();
    // --- DEBUG PANEL ---
    if (CS.debug && typeof CS.debug.buildDebugPanel === 'function') {
      const debugBuilt = CS.debug.buildDebugPanel();
      CS.ui.debug = debugBuilt;
      card.appendChild(debugBuilt.panel);
      const _t = k => (CS.i18n && typeof CS.i18n.t === 'function' ? CS.i18n.t(k) : k);
      btnDebug.addEventListener('click', () => {
        const opening = debugBuilt.panel.hidden;
        debugBuilt.panel.hidden = !opening;
        btnDebug.textContent = opening ? _t('btn_debug_up') : _t('btn_debug');
      });
    }

    // --- VIEW TRANSITIONS ---
    function showMain() {
      CS.state.view = 'main';
      tipsPanel.hidden = true;
      mainView.hidden = false;
      optionsBuilt.view.hidden = true;
      footer.hidden = false;
      if (CS.state.editingSnippetId) {
        contentInput.focus();
      } else {
        titleInput.focus();
      }
    }

    CS.uiState.showMain = showMain;

    function showOptions() {
      CS.state.view = 'options';
      tipsPanel.hidden = true;
      mainView.hidden = true;
      optionsBuilt.view.hidden = false;
      footer.hidden = true;
      CS.options.syncOptionRadios();
      optionsBuilt.backBtn.focus();
    }

    btnGear.addEventListener('click', showOptions);

    // --- LIFECYCLE ---
    async function close() {
      if (host.__csClosing) return;
      if (!host.isConnected) {
        if (typeof host.__csCleanup === 'function') host.__csCleanup();
        return;
      }
      try {
        host.__csClosing = true;
        if (CS.snippets.hasEditChanges()) {
          const ok = confirm(
            CS.i18n && typeof CS.i18n.t === 'function'
              ? CS.i18n.t('confirm_unsaved')
              : 'Unsaved changes. Discard?'
          );
          if (ok) {
            const saved = await CS.snippets.handleSave();
            if (saved === false) {
              host.__csClosing = false;
              return;
            }
          }
        }
        const flushed = await CS.drafts.flushDraft();
        if (flushed === false) {
          host.__csClosing = false;
          return;
        }
        if (CS.snippetsState) CS.snippetsState.stopEdgeScroll();
        if (typeof host.__csCleanup === 'function') host.__csCleanup();
        host.remove();
      } catch (_) {
        host.__csClosing = false;
      }
    }
    host.__csClose = close;

    function onKey(e) {
      // ignore synthetic events dispatched by page scripts
      if (!e.isTrusted) return;
      if (!host.isConnected) {
        if (typeof host.__csCleanup === 'function') host.__csCleanup();
        return;
      }
      if (e.key === 'Escape' || e.key === 'Esc') {
        if (!tipsPanel.hidden) {
          tipsPanel.hidden = true;
          e.preventDefault();
          e.stopImmediatePropagation();
          return;
        }
        if (CS.ui.contextMenu.targetType) {
          CS.ui.contextMenu.hide();
          e.preventDefault();
          e.stopImmediatePropagation();
          return;
        }
        e.preventDefault();
        e.stopImmediatePropagation();
        close();
        return;
      }

      const path = typeof e.composedPath === 'function' ? e.composedPath() : [];
      const insideOverlay = path.includes(host);

      // 1. If typing inside CleanShelf, completely block the webpage from seeing it
      if (insideOverlay) {
        e.stopImmediatePropagation();
        return;
      }

      // 2. If focus is outside the overlay, hijack the keystroke and redirect it
      if (!e.ctrlKey && !e.metaKey && !e.altKey) {
        const typing =
          e.key.length === 1 || e.key === 'Backspace' || e.key === 'Delete' || e.key === 'Enter';
        if (typing) {
          focusPrimary();
          e.preventDefault();
          e.stopImmediatePropagation();

          const active = shadow.activeElement;
          if (active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA')) {
            if (e.key === 'Backspace') {
              active.value = active.value.slice(0, -1);
            } else if (e.key === 'Enter' && active.tagName === 'TEXTAREA') {
              active.value += '\n';
            } else if (e.key.length === 1) {
              active.value += e.key;
            }
            active.dispatchEvent(new Event('input', { bubbles: true }));
          }
        }
      }
    }
    function onPaste(e) {
      // ignore synthetic events dispatched by page scripts
      if (!e.isTrusted) return;
      if (!host.isConnected) {
        if (typeof host.__csCleanup === 'function') host.__csCleanup();
        return;
      }
      const path = typeof e.composedPath === 'function' ? e.composedPath() : [];
      const insideOverlay = path.includes(host);

      if (insideOverlay) {
        // Block ChatGPT/sites from intercepting the paste. Let the browser paste into our input normally.
        e.stopImmediatePropagation();
        return;
      }

      // If focus is outside the overlay, hijack the paste and redirect it
      focusPrimary();
      e.preventDefault();
      e.stopImmediatePropagation();

      const text = (e.clipboardData || window.clipboardData).getData('text');
      const active = shadow.activeElement;
      if (active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA')) {
        const start = active.selectionStart || 0;
        const end = active.selectionEnd || 0;
        const val = active.value;
        active.value = val.slice(0, start) + text + val.slice(end);
        active.selectionStart = active.selectionEnd = start + text.length;
        active.dispatchEvent(new Event('input', { bubbles: true }));
      }
    }
    const ac = new AbortController();
    CS.uiState.ac = ac;
    // Hides composed typing/IME events from page listeners without breaking typing or inner draft/search handlers.
    function stopShadowBubble(e) {
      e.stopPropagation();
    }
    shadow.addEventListener('input', stopShadowBubble, { signal: ac.signal });
    shadow.addEventListener('beforeinput', stopShadowBubble, { signal: ac.signal });
    shadow.addEventListener('keyup', stopShadowBubble, { signal: ac.signal });
    shadow.addEventListener('compositionstart', stopShadowBubble, { signal: ac.signal });
    shadow.addEventListener('compositionupdate', stopShadowBubble, { signal: ac.signal });
    shadow.addEventListener('compositionend', stopShadowBubble, { signal: ac.signal });
    function onPageExit(e) {
      // ignore synthetic events dispatched by page scripts
      if (!e || !e.isTrusted) return;
      void CS.drafts.flushDraft().catch(() => {});
    }
    window.addEventListener('beforeunload', onPageExit, { signal: ac.signal });
    window.addEventListener('pagehide', onPageExit, { signal: ac.signal });
    window.addEventListener('keydown', onKey, { capture: true, signal: ac.signal });
    window.addEventListener('paste', onPaste, { capture: true, signal: ac.signal });
    host.__csCleanup = () => {
      if (cleanedUp) return;
      cleanedUp = true;
      try {
        if (disconnectObserver) disconnectObserver.disconnect();
      } catch (_) {
        /* ignore */
      }
      try {
        ac.abort();
      } catch (_) {
        /* ignore */
      }
      if (CS.snippetsState) CS.snippetsState.stopEdgeScroll();
      void CS.drafts.flushDraft();
      // Restore page scroll (save-then-restore pattern guarantees no frozen page)
      try {
        if (document.documentElement) {
          document.documentElement.style.overflow = CS.uiState.savedOverflow?.doc || '';
        }
        if (document.body) {
          document.body.style.overflow = CS.uiState.savedOverflow?.body || '';
        }
      } catch (_) {
        /* ignore */
      }
    };

    disconnectObserver = new MutationObserver(() => {
      if (!host.isConnected && typeof host.__csCleanup === 'function') host.__csCleanup();
    });
    disconnectObserver.observe(document.documentElement, { childList: true, subtree: true });

    // Placed after all elements are created to prevent ReferenceErrors
    backdrop.addEventListener('pointerdown', e => {
      e.stopPropagation();
    });

    backdrop.addEventListener('click', e => {
      if (e.target === backdrop) close();
      if (!contextMenu.hidden && !contextMenu.contains(e.target)) CS.ui.contextMenu.hide();
      if (!tipsPanel.hidden && !tipsPanel.contains(e.target) && !btnTips.contains(e.target)) {
        tipsPanel.hidden = true;
      }
    });

    backdrop.addEventListener('contextmenu', e => {
      if (!contextMenu.contains(e.target)) CS.ui.contextMenu.hide();
    });

    const allTipsBtn = CS.ui.options.view.querySelector('[data-role="all-tips"]');
    if (allTipsBtn) {
      allTipsBtn.addEventListener('click', e => {
        e.stopPropagation();
        CS.ui.tips.showAll(allTipsBtn);
      });
    }
  }

  CS.uiEvents = { init };
})();
