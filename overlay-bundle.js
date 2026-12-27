// GENERATED from background.js OVERLAY_FILES by build.js — do not edit.
(() => {
  'use strict';
  /**
   * @typedef {Object} CleanShelfConstants
   * @property {string} HOST_ID
   * @property {string} STORAGE_KEY
   * @property {string} FOLDERS_KEY
   * @property {string} SETTINGS_KEY
   * @property {string} DRAFT_KEY
   * @property {string} UNFILED
   * @property {number} DRAFT_DEBOUNCE_MS
   * @property {CleanShelfSettings} DEFAULT_SETTINGS
   */

  /**
   * @typedef {Object} CleanShelfSettings
   * @property {"grid"|"list"} layout
   * @property {"dark"|"light"|"dracula"|"nord"|"sepia"|"dark-sepia"} theme
   * @property {"normal"|"high"} contrast
   * @property {"sm"|"md"|"lg"} fontSize
   * @property {"fast"|"relaxed"} draftRate
   * @property {"en"|"tr"} language
   * @property {"expanded"|"compact"|"minimum"} density
   * @property {"newest"|"title"|"manual"} sortMode
   */

  const HOST_ID = '__cleanshelf_host__';
  const existing = document.getElementById(HOST_ID);
  if (existing) {
    try {
      if (typeof existing.__csClose === 'function') {
        existing.__csClose();
      } else {
        if (typeof existing.__csCleanup === 'function') existing.__csCleanup();
        existing.remove();
      }
    } catch (_) {
      try {
        if (typeof existing.__csCleanup === 'function') existing.__csCleanup();
        existing.remove();
      } catch (_) {
        /* ignore */
      }
    }
    globalThis.CleanShelf = { aborted: true };
    return;
  }
  /** @type {CleanShelfConstants} */
  const constants = {
    HOST_ID,
    STORAGE_KEY: 'cleanshelf_snippets',
    FOLDERS_KEY: 'cleanshelf_folders',
    SETTINGS_KEY: 'cleanshelf_settings',
    DRAFT_KEY: 'cleanshelf_draft',
    UNFILED: 'Unfiled',
    DRAFT_DEBOUNCE_MS: 400,
    DEFAULT_SETTINGS: {
      layout: 'grid',
      theme: 'dark',
      contrast: 'normal',
      fontSize: 'md',
      draftRate: 'fast',
      language: 'en',
      density: 'compact',
      sortMode: 'newest',
    },
  };
  globalThis.CleanShelf = { constants };
})();

(() => {
  'use strict';
  const CS = globalThis.CleanShelf;
  if (!CS || CS.aborted) return;

  /**
   * @param {string} tag
   * @param {string} [cls]
   * @param {string} [text]
   * @returns {HTMLElement}
   */
  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  /**
   * @param {Record<string, string>} attrs
   * @param {SVGElement[]} [children]
   * @returns {SVGSVGElement}
   */
  function svgEl(attrs, children) {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    for (const k in attrs) svg.setAttribute(k, attrs[k]);
    for (const c of children || []) svg.appendChild(c);
    return svg;
  }

  /**
   * @param {string} tag
   * @returns {SVGElement}
   */
  function ns(tag) {
    return document.createElementNS('http://www.w3.org/2000/svg', tag);
  }

  /**
   * @returns {SVGSVGElement}
   */
  function makeFolderIcon() {
    const path = ns('path');
    path.setAttribute(
      'd',
      'M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z'
    );
    return svgEl(
      {
        viewBox: '0 0 24 24',
        width: '32',
        height: '32',
        fill: 'none',
        stroke: 'currentColor',
        'stroke-width': '1.8',
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round',
        class: 'cs-folder-icon',
      },
      [path]
    );
  }

  /**
   * @returns {SVGSVGElement}
   */
  function makeGearIcon() {
    const circle = ns('circle');
    circle.setAttribute('cx', '12');
    circle.setAttribute('cy', '12');
    circle.setAttribute('r', '3');
    const path = ns('path');
    path.setAttribute(
      'd',
      'M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z'
    );
    return svgEl(
      {
        viewBox: '0 0 24 24',
        width: '16',
        height: '16',
        fill: 'none',
        stroke: 'currentColor',
        'stroke-width': '1.8',
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round',
      },
      [circle, path]
    );
  }

  /**
   * @returns {{dotIcon: SVGSVGElement, checkIcon: SVGSVGElement, errIcon: SVGSVGElement}}
   */
  function makeDraftIcons() {
    const dot = ns('circle');
    dot.setAttribute('cx', '6');
    dot.setAttribute('cy', '6');
    dot.setAttribute('r', '4');
    dot.setAttribute('fill', 'currentColor');
    const dotIcon = svgEl(
      {
        viewBox: '0 0 12 12',
        width: '12',
        height: '12',
        class: 'cs-draft-icon cs-draft-icon-dot',
      },
      [dot]
    );

    const checkPath = ns('path');
    checkPath.setAttribute('d', 'M2 6.5l2.5 2.5L10 3');
    const checkIcon = svgEl(
      {
        viewBox: '0 0 12 12',
        width: '12',
        height: '12',
        fill: 'none',
        stroke: 'currentColor',
        'stroke-width': '1.8',
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round',
        class: 'cs-draft-icon cs-draft-icon-check',
      },
      [checkPath]
    );

    const errPath = ns('path');
    errPath.setAttribute('d', 'M6 2v4.5');
    const errDot = ns('circle');
    errDot.setAttribute('cx', '6');
    errDot.setAttribute('cy', '9');
    errDot.setAttribute('r', '0.9');
    errDot.setAttribute('fill', 'currentColor');
    const errIcon = svgEl(
      {
        viewBox: '0 0 12 12',
        width: '12',
        height: '12',
        fill: 'none',
        stroke: 'currentColor',
        'stroke-width': '1.8',
        'stroke-linecap': 'round',
        class: 'cs-draft-icon cs-draft-icon-error',
      },
      [errPath, errDot]
    );

    return { dotIcon, checkIcon, errIcon };
  }

  /** @type {CleanShelfDomModule} */
  const dom = { el, svgEl, makeFolderIcon, makeGearIcon, makeDraftIcons };
  CS.dom = dom;
})();

// GENERATED from styles/*.css by build.js — do not edit.
(() => {
  'use strict';
  const CS = globalThis.CleanShelf;
  if (!CS || CS.aborted) return;

  /**
   * @typedef {Object} CleanShelfStylesModule
   * @property {string} STYLES
   * @property {(shadowRoot: ShadowRoot) => void} applyStyles
   */

  /** @type {string} */
  const STYLES = `
* { box-sizing: border-box; }

:host {
  --cs-backdrop: rgba(5, 5, 10, 0.55);
  --cs-bg-card: #14141c;
  --cs-bg-panel: #0f0f16;
  --cs-bg-surface: #1b1b24;
  --cs-bg-surface-hover: #1f1f2b;
  --cs-bg-elevated: #17171f;
  --cs-bg-elevated-hover: #1c1c27;
  --cs-bg-chip: #2a2a3a;
  --cs-border: #23232e;
  --cs-border-strong: #2f2f3d;
  --cs-border-hover: #3b3b52;
  --cs-text: #e5e7eb;
  --cs-text-strong: #f9fafb;
  --cs-text-title: #f3f4f6;
  --cs-text-muted: #94a3b8;
  --cs-text-dim: #6b7280;
  --cs-text-faint: #4b5563;
  --cs-accent: #6366f1;
  --cs-accent-strong: #4f46e5;
  --cs-success: #10b981;
  --cs-error: #ef4444;

  --cs-fs-base: 18px;
  --cs-fs-sm: 16px;
  --cs-fs-xs: 14px;
  --cs-fs-2xs: 12px;
  --cs-fs-title: 32px;
  --cs-fs-card-title: 18px;
}

:host([data-theme="light"]) {
  --cs-backdrop: rgba(15, 23, 42, 0.35);
  --cs-bg-card: #ffffff;
  --cs-bg-panel: #f9fafb;
  --cs-bg-surface: #f3f4f6;
  --cs-bg-surface-hover: #e5e7eb;
  --cs-bg-elevated: #f3f4f6;
  --cs-bg-elevated-hover: #e5e7eb;
  --cs-bg-chip: #e5e7eb;
  --cs-border: #e5e7eb;
  --cs-border-strong: #d1d5db;
  --cs-border-hover: #9ca3af;
  --cs-text: #111827;
  --cs-text-strong: #030712;
  --cs-text-title: #111827;
  --cs-text-muted: #4b5563;
  --cs-text-dim: #6b7280;
  --cs-text-faint: #9ca3af;
  --cs-accent: #4f46e5;
  --cs-accent-strong: #4338ca;
}

:host([data-theme="dracula"]) {
  --cs-backdrop: rgba(40, 42, 54, 0.85);
  --cs-bg-card: #282a36;
  --cs-bg-panel: #21222c;
  --cs-bg-surface: #44475a;
  --cs-bg-surface-hover: #6272a4;
  --cs-bg-elevated: #44475a;
  --cs-bg-elevated-hover: #6272a4;
  --cs-bg-chip: #44475a;
  --cs-border: #44475a;
  --cs-border-strong: #6272a4;
  --cs-border-hover: #bd93f9;
  --cs-text: #f8f8f2;
  --cs-text-strong: #ffffff;
  --cs-text-title: #f8f8f2;
  --cs-text-muted: #f8f8f2;
  --cs-text-dim: #9ea4c1;
  --cs-text-faint: #6272a4;
  --cs-accent: #bd93f9;
  --cs-accent-strong: #ff79c6;
}

:host([data-theme="nord"]) {
  --cs-backdrop: rgba(46, 52, 64, 0.85);
  --cs-bg-card: #2e3440;
  --cs-bg-panel: #242933;
  --cs-bg-surface: #3b4252;
  --cs-bg-surface-hover: #434c5e;
  --cs-bg-elevated: #3b4252;
  --cs-bg-elevated-hover: #434c5e;
  --cs-bg-chip: #4c566a;
  --cs-border: #3b4252;
  --cs-border-strong: #4c566a;
  --cs-border-hover: #88c0d0;
  --cs-text: #eceff4;
  --cs-text-strong: #ffffff;
  --cs-text-title: #eceff4;
  --cs-text-muted: #d8dee9;
  --cs-text-dim: #81a1c1;
  --cs-text-faint: #4c566a;
  --cs-accent: #88c0d0;
  --cs-accent-strong: #8fbcbb;
}

:host([data-theme="sepia"]) {
  --cs-backdrop: rgba(244, 236, 216, 0.5);
  --cs-bg-card: #fdf6e3;
  --cs-bg-panel: #eee8d5;
  --cs-bg-surface: #f4ecd8;
  --cs-bg-surface-hover: #e6dfca;
  --cs-bg-elevated: #eee8d5;
  --cs-bg-elevated-hover: #e6dfca;
  --cs-bg-chip: #d5ccb6;
  --cs-border: #d5ccb6;
  --cs-border-strong: #c0b69e;
  --cs-border-hover: #b58900;
  --cs-text: #5b4636;
  --cs-text-strong: #2c231b;
  --cs-text-title: #2c231b;
  --cs-text-muted: #8a7661;
  --cs-text-dim: #6b5745;
  --cs-text-faint: #a69583;
  --cs-accent: #b58900;
  --cs-accent-strong: #cb4b16;
}

:host([data-theme="dark-sepia"]) {
  --cs-backdrop: rgba(20, 16, 14, 0.85);
  --cs-bg-card: #241c18;
  --cs-bg-panel: #1a1411;
  --cs-bg-surface: #2e241f;
  --cs-bg-surface-hover: #382c26;
  --cs-bg-elevated: #2e241f;
  --cs-bg-elevated-hover: #382c26;
  --cs-bg-chip: #4a3c33;
  --cs-border: #3a2d26;
  --cs-border-strong: #4a3c33;
  --cs-border-hover: #d68c45;
  --cs-text: #e8d8c8;
  --cs-text-strong: #fdf6e3;
  --cs-text-title: #fdf6e3;
  --cs-text-muted: #c4b5a5;
  --cs-text-dim: #9a8878;
  --cs-text-faint: #6b5a4d;
  --cs-accent: #d68c45;
  --cs-accent-strong: #c07333;
}

:host([data-contrast="high"]) {
  --cs-text: #ffffff;
  --cs-text-strong: #ffffff;
  --cs-text-title: #ffffff;
  --cs-text-muted: #e5e7eb;
  --cs-text-dim: #cbd5e1;
  --cs-text-faint: #94a3b8;
  --cs-border: #4b5563;
  --cs-border-strong: #6b7280;
  --cs-border-hover: #9ca3af;
  --cs-accent: #818cf8;
  --cs-accent-strong: #6366f1;
}

:host([data-theme="light"][data-contrast="high"]) {
  --cs-text: #000000;
  --cs-text-strong: #000000;
  --cs-text-title: #000000;
  --cs-text-muted: #111827;
  --cs-text-dim: #374151;
  --cs-text-faint: #6b7280;
  --cs-border: #6b7280;
  --cs-border-strong: #374151;
  --cs-accent: #4338ca;
  --cs-accent-strong: #3730a3;
}

:host([data-theme="dracula"][data-contrast="high"]) {
  --cs-text: #ffffff;
  --cs-text-strong: #ffffff;
  --cs-text-title: #ffffff;
  --cs-text-muted: #ffffff;
  --cs-border: #bd93f9;
  --cs-border-strong: #ff79c6;
  --cs-bg-panel: #191a21;
  --cs-bg-card: #21222c;
}

:host([data-theme="nord"][data-contrast="high"]) {
  --cs-text: #ffffff;
  --cs-text-strong: #ffffff;
  --cs-text-title: #ffffff;
  --cs-text-muted: #ffffff;
  --cs-border: #88c0d0;
  --cs-border-strong: #8fbcbb;
  --cs-bg-panel: #20252e;
  --cs-bg-card: #2a303c;
}

:host([data-theme="sepia"][data-contrast="high"]) {
  --cs-text: #000000;
  --cs-text-strong: #000000;
  --cs-text-title: #000000;
  --cs-text-muted: #111111;
  --cs-border: #5b4636;
  --cs-border-strong: #2c231b;
  --cs-bg-panel: #f4ecd8;
  --cs-bg-card: #ffffff;
}

:host([data-theme="dark-sepia"][data-contrast="high"]) {
  --cs-text: #ffffff;
  --cs-text-strong: #ffffff;
  --cs-text-title: #ffffff;
  --cs-text-muted: #ffffff;
  --cs-border: #d68c45;
  --cs-border-strong: #f0a35e;
  --cs-bg-panel: #140f0d;
  --cs-bg-card: #1f1612;
}

:host([data-size="sm"]) {
  --cs-fs-base: 11px;
  --cs-fs-sm: 10px;
  --cs-fs-xs: 9px;
  --cs-fs-2xs: 8px;
  --cs-fs-title: 18px;
  --cs-fs-card-title: 11px;
}

:host([data-size="lg"]) {
  --cs-fs-base: 24px;
  --cs-fs-sm: 20px;
  --cs-fs-xs: 18px;
  --cs-fs-2xs: 16px;
  --cs-fs-title: 42px;
  --cs-fs-card-title: 24px;
}

.cs-backdrop {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  background: var(--cs-backdrop);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  color: var(--cs-text);
  animation: cs-fade 0.15s ease-out;
}

.cs-card {
  position: relative;
  width: 100%;
  max-width: 1280px;
  height: calc(100vh - 100px);
  padding: 24px;
  background: var(--cs-bg-card);
  border: 1px solid var(--cs-border);
  border-radius: 14px;
  box-shadow: 0 30px 80px rgba(0, 0, 0, 0.7);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  animation: cs-rise 0.18s ease-out;
  font-size: var(--cs-fs-base);
}

.cs-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 16px;
  flex-shrink: 0;
}

.cs-header-text { min-width: 0; }

.cs-title {
  margin: 0 0 6px;
  font-size: var(--cs-fs-title);
  font-weight: 700;
  color: var(--cs-text-strong);
  letter-spacing: 0.2px;
}

.cs-preview { margin: 0; font-size: var(--cs-fs-base); color: var(--cs-text-muted); }

.cs-view {
  flex: 1 1 auto;
  min-height: 0;
  display: flex;
  flex-direction: column;
}

.cs-view[hidden] { display: none; }

.cs-search-row {
  margin-bottom: 12px;
  flex-shrink: 0;
}

.cs-search-input {
  width: 100%;
  max-width: none;
}

.cs-main-layout {
  display: grid;
  grid-template-columns: minmax(280px, 35%) 1fr;
  gap: 20px;
  flex: 1 1 auto;
  min-height: 0;
}

.cs-left-panel {
  display: flex;
  flex-direction: column;
  min-height: 0;
  overflow-y: auto;
  background: var(--cs-bg-panel);
  border: 1px solid var(--cs-border);
  border-radius: 10px;
  padding: 16px;
}

.cs-right-panel {
  display: flex;
  flex-direction: column;
  min-height: 0;
  background: var(--cs-bg-panel);
  border: 1px solid var(--cs-border);
  border-radius: 10px;
  padding: 16px;
}

.cs-right-panel .cs-input-header {
  margin-bottom: 12px;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--cs-border);
}

.cs-right-panel .cs-field-row { margin-bottom: 12px; }

.cs-right-panel .cs-textarea {
  flex: 1 1 auto;
  min-height: 150px;
  overscroll-behavior: contain;
  margin-bottom: 12px;
}

.cs-right-panel .cs-btn-row { margin-top: 0; }

.cs-section { margin-bottom: 14px; }

.cs-section-list {
  flex: 1 1 auto;
  display: flex;
  flex-direction: column;
  min-height: 0;
  margin-bottom: 0;
}

.cs-input-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 6px;
}

.cs-input-header .cs-label { margin-bottom: 0; }

.cs-label {
  display: block;
  font-size: var(--cs-fs-xs);
  font-weight: 600;
  letter-spacing: 0.6px;
  text-transform: uppercase;
  color: var(--cs-text-dim);
  margin-bottom: 6px;
}

.cs-draft-indicator {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: var(--cs-fs-2xs);
  font-weight: 500;
  letter-spacing: 0;
  text-transform: none;
  color: var(--cs-text-dim);
  opacity: 0;
  transition: opacity 0.2s ease;
  user-select: none;
  white-space: nowrap;
}

.cs-draft-indicator[data-state="dirty"],
.cs-draft-indicator[data-state="saved"],
.cs-draft-indicator[data-state="error"] { opacity: 1; }

.cs-draft-indicator[data-state="saved"] { color: var(--cs-success); }
.cs-draft-indicator[data-state="dirty"] { color: var(--cs-text-muted); }
.cs-draft-indicator[data-state="error"] { color: var(--cs-error); }

.cs-draft-icon { width: 12px; height: 12px; flex-shrink: 0; }

.cs-draft-icon-dot,
.cs-draft-icon-check,
.cs-draft-icon-error { display: none; }

.cs-draft-indicator[data-state="dirty"] .cs-draft-icon-dot { display: inline-block; }
.cs-draft-indicator[data-state="saved"] .cs-draft-icon-check { display: inline-block; }
.cs-draft-indicator[data-state="error"] .cs-draft-icon-error { display: inline-block; }

.cs-draft-indicator[data-state="dirty"] .cs-draft-icon-dot {
  animation: cs-pulse 1s ease-in-out infinite;
}

.cs-draft-text { display: none; }
.cs-draft-indicator[data-state="saved"] .cs-draft-text { display: inline; }

.cs-field-row { display: flex; gap: 8px; margin-bottom: 8px; }

.cs-input,
.cs-textarea {
  width: 100%;
  padding: 10px 12px;
  background: var(--cs-bg-surface);
  border: 1px solid var(--cs-border-strong);
  border-radius: 8px;
  color: var(--cs-text);
  font-size: var(--cs-fs-base);
  font-family: inherit;
  transition: border-color 0.12s ease, background 0.12s ease;
}

.cs-input-folder { max-width: 160px; }

.cs-input::placeholder,
.cs-textarea::placeholder { color: var(--cs-text-faint); }

.cs-input:focus,
.cs-textarea:focus {
  outline: none;
  border-color: var(--cs-accent);
  background: var(--cs-bg-surface-hover);
}

.cs-textarea {
  min-height: 100px;
  resize: vertical;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
}

.cs-btn-row {
  display: flex;
  gap: 8px;
  margin-top: 8px;
}

.cs-btn {
  margin-top: 8px;
  padding: 9px 16px;
  background: linear-gradient(180deg, var(--cs-accent), var(--cs-accent-strong));
  color: #fff;
  border: none;
  border-radius: 8px;
  font-size: var(--cs-fs-base);
  font-weight: 600;
  font-family: inherit;
  cursor: pointer;
  transition: filter 0.12s ease;
}

.cs-btn-row .cs-btn { margin-top: 0; }

.cs-btn:hover:not(:disabled) { filter: brightness(1.1); }
.cs-btn:disabled { opacity: 0.5; cursor: default; }

.cs-list {
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
  padding: 6px;
  background: var(--cs-bg-panel);
  border: 1px solid var(--cs-border);
  border-radius: 8px;
}

.cs-folder { margin-bottom: 8px; }
.cs-folder:last-child { margin-bottom: 0; }

.cs-folder-header {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  padding: 6px 8px;
  background: var(--cs-bg-elevated);
  border: 1px solid var(--cs-border);
  border-radius: 6px;
  color: var(--cs-text-muted);
  font-size: var(--cs-fs-xs);
  font-weight: 600;
  letter-spacing: 0.4px;
  text-transform: uppercase;
  font-family: inherit;
  cursor: pointer;
  user-select: none;
  text-align: left;
}

.cs-folder-header:hover { background: var(--cs-bg-elevated-hover); }
.cs-folder-caret { width: 10px; color: var(--cs-text-dim); }

.cs-folder-count {
  margin-left: auto;
  padding: 1px 8px;
  background: var(--cs-bg-chip);
  border-radius: 999px;
  color: var(--cs-text-muted);
  font-size: var(--cs-fs-2xs);
}

.cs-folder-items {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 8px;
  padding-top: 8px;
  align-content: start;
}

.cs-folder.collapsed .cs-folder-items { display: none; }

.cs-folder-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
  gap: 12px;
  padding: 2px;
}

.cs-folder-tile {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 20px 12px;
  background: var(--cs-bg-elevated);
  border: 1px solid var(--cs-border);
  border-radius: 10px;
  color: var(--cs-text-muted);
  font-family: inherit;
  font-size: var(--cs-fs-card-title);
  cursor: pointer;
  transition: background 0.12s ease, border-color 0.12s ease, transform 0.05s ease;
  text-align: center;
  min-height: 118px;
}

.cs-folder-tile:hover { background: var(--cs-bg-elevated-hover); border-color: var(--cs-border-hover); color: var(--cs-text-title); }
.cs-folder-tile:active { transform: scale(0.99); }
.cs-folder-tile:focus-visible { outline: 2px solid var(--cs-accent); outline-offset: 1px; }

.cs-folder-icon { color: var(--cs-accent); flex-shrink: 0; }

.cs-folder-tile-name {
  font-weight: 600;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.cs-folder-tile-count {
  padding: 1px 8px;
  background: var(--cs-bg-chip);
  border-radius: 999px;
  font-size: var(--cs-fs-2xs);
  color: var(--cs-text-muted);
}

.cs-drill-header {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 4px 4px 10px;
  margin-bottom: 6px;
  border-bottom: 1px solid var(--cs-border);
  flex-shrink: 0;
}

.cs-drill-title {
  font-size: var(--cs-fs-base);
  font-weight: 700;
  color: var(--cs-text-title);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.cs-drill-count {
  margin-left: auto;
  padding: 1px 8px;
  background: var(--cs-bg-chip);
  border-radius: 999px;
  font-size: var(--cs-fs-2xs);
  color: var(--cs-text-muted);
}

.cs-back-btn {
  padding: 4px 10px;
  background: var(--cs-bg-chip);
  color: var(--cs-text);
  border: 1px solid var(--cs-border-strong);
  border-radius: 6px;
  font-size: var(--cs-fs-xs);
  font-family: inherit;
  cursor: pointer;
}

.cs-back-btn:hover { background: var(--cs-border-strong); }

.cs-drill-items {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 8px;
  align-content: start;
  padding: 12px;
  min-height: 150px;
}

.cs-item {
  position: relative;
  padding: 10px 12px;
  background: var(--cs-bg-card);
  border: 1px solid var(--cs-border);
  border-radius: 8px;
  font-size: var(--cs-fs-card-title);
  cursor: pointer;
  transition: border-color 0.12s ease, background 0.12s ease, transform 0.05s ease;
}

.cs-item:hover { background: var(--cs-bg-elevated); border-color: var(--cs-border-hover); }
.cs-item:active { transform: scale(0.995); }
.cs-item:focus-visible { outline: 2px solid var(--cs-accent); outline-offset: 1px; }
.cs-item.cs-editing {
  border-color: var(--cs-accent);
  outline: 2px solid var(--cs-accent);
  outline-offset: 1px;
}

.cs-item-title {
  margin: 0 0 4px;
  font-weight: 600;
  color: var(--cs-text-title);
}

.cs-item-content {
  margin: 0;
  color: var(--cs-text-dim);
  white-space: pre-wrap;
  word-break: break-word;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: var(--cs-fs-sm);
  max-height: 80px;
  overflow: hidden;
}

.cs-item-copy {
  position: absolute;
  top: 8px;
  right: 8px;
  padding: 2px 8px;
  background: var(--cs-bg-chip);
  border: 1px solid var(--cs-border-strong);
  border-radius: 999px;
  color: var(--cs-text-muted);
  font-size: var(--cs-fs-2xs);
  opacity: 0;
  transition: opacity 0.12s ease;
  pointer-events: none;
}

.cs-item:hover .cs-item-copy { opacity: 1; }

.cs-empty {
  margin: 0;
  padding: 24px 8px;
  color: var(--cs-text-faint);
  font-size: var(--cs-fs-sm);
  text-align: center;
}

.cs-options-view {
  flex: 1 1 auto;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow-y: auto;
}

.cs-options-view[hidden] { display: none; }

.cs-options-header {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 16px;
  flex-shrink: 0;
}

.cs-options-title {
  margin: 0;
  font-size: calc(var(--cs-fs-title) - 6px);
  font-weight: 700;
  color: var(--cs-text-strong);
}

.cs-options-body {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
  align-items: start;
}

.cs-options-col {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.cs-options-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 14px;
  background: var(--cs-bg-panel);
  border: 1px solid var(--cs-border);
  border-radius: 8px;
}

.cs-option-radio {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 10px;
  background: var(--cs-bg-card);
  border: 1px solid var(--cs-border);
  border-radius: 6px;
  cursor: pointer;
  font-size: var(--cs-fs-base);
  color: var(--cs-text);
  transition: border-color 0.12s ease, background 0.12s ease;
}

.cs-option-radio:hover { background: var(--cs-bg-elevated); border-color: var(--cs-border-hover); }

.cs-option-radio input[type="radio"] {
  appearance: none;
  -webkit-appearance: none;
  width: 14px;
  height: 14px;
  margin: 0;
  border-radius: 999px;
  border: 2px solid var(--cs-text-dim);
  background: transparent;
  position: relative;
  flex-shrink: 0;
  cursor: pointer;
}

.cs-option-radio input[type="radio"]:checked { border-color: var(--cs-accent); }

.cs-option-radio input[type="radio"]:checked::after {
  content: "";
  position: absolute;
  inset: 2px;
  border-radius: 999px;
  background: var(--cs-accent);
}

.cs-option-action { margin-top: 0; }

.cs-option-secondary {
  background: var(--cs-bg-chip);
  color: var(--cs-text);
}

.cs-option-secondary:hover:not(:disabled) { background: var(--cs-border-strong); filter: none; }

.cs-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-top: 16px;
  flex-shrink: 0;
}

.cs-footer[hidden] { display: none; }

.cs-tips-panel {
  position: fixed;
  z-index: 100;
  width: min(340px, calc(100vw - 32px));
  max-height: 60vh;
  overflow-y: auto;
  padding: 16px;
  background: var(--cs-bg-elevated);
  border: 1px solid var(--cs-border);
  border-radius: 8px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.6);
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.cs-tips-panel[hidden] { display: none; }

.cs-tips-header {
  font-weight: 700;
  font-size: var(--cs-fs-base);
  color: var(--cs-text-strong);
  padding-bottom: 8px;
  border-bottom: 1px solid var(--cs-border);
}

.cs-tips-list {
  margin: 0;
  padding: 0;
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

/* F3A: each tip is one flowing paragraph; the bullet is out-of-flow so inline
   runs and <strong> segments wrap as text, never as gap-separated flex items. */
.cs-tip {
  position: relative;
  padding-left: 14px;
  font-size: var(--cs-fs-sm);
  color: var(--cs-text-muted);
  line-height: 1.4;
}

.cs-tip::before {
  content: "•";
  position: absolute;
  left: 0;
  color: var(--cs-accent);
  font-weight: bold;
}

.cs-tip strong {
  color: var(--cs-text);
}

.cs-tip.cs-tip-warning {
  color: var(--cs-text);
  background: rgba(239, 68, 68, 0.1);
  padding: 8px 8px 8px 28px;
  border-radius: 6px;
  border: 1px solid rgba(239, 68, 68, 0.2);
}

.cs-tip.cs-tip-warning::before {
  content: "⚠";
  color: var(--cs-error);
}

.cs-hidden { display: none !important; }

.cs-debug-toggle {
  padding: 7px 12px;
  background: var(--cs-bg-elevated);
  border: 1px solid var(--cs-border);
  border-radius: 6px;
  font-size: var(--cs-fs-xs);
  font-family: inherit;
  color: var(--cs-text-muted);
  cursor: pointer;
  user-select: none;
}

.cs-debug-toggle:hover { background: var(--cs-bg-elevated-hover); }

.cs-gear {
  width: 32px;
  height: 32px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  background: var(--cs-bg-elevated);
  border: 1px solid var(--cs-border);
  border-radius: 6px;
  color: var(--cs-text-muted);
  cursor: pointer;
  transition: background 0.12s ease, color 0.12s ease;
}

.cs-gear:hover { background: var(--cs-bg-elevated-hover); color: var(--cs-text-title); }

.cs-debug-panel {
  margin-top: 8px;
  padding: 12px;
  background: var(--cs-bg-panel);
  border: 1px solid var(--cs-border);
  border-radius: 8px;
  font-size: var(--cs-fs-xs);
  color: var(--cs-text-muted);
  flex-shrink: 0;
  max-height: 240px;
  overflow-y: auto;
}

.cs-debug-panel[hidden] { display: none; }

.cs-debug-row { display: flex; gap: 8px; margin-bottom: 6px; align-items: flex-start; }

.cs-debug-key {
  font-weight: 600;
  width: 90px;
  color: var(--cs-text-muted);
  flex-shrink: 0;
}

.cs-debug-val {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  word-break: break-all;
  color: var(--cs-text);
}

.cs-debug-btn {
  padding: 4px 10px;
  background: var(--cs-bg-chip);
  color: var(--cs-text);
  border: 1px solid var(--cs-border-strong);
  border-radius: 5px;
  font-size: var(--cs-fs-xs);
  font-family: inherit;
  cursor: pointer;
}

.cs-debug-btn:hover { background: var(--cs-border-strong); }
.cs-debug-btn:disabled { opacity: 0.5; cursor: default; }

.cs-debug-steps {
  margin: 6px 0 0;
  padding: 0;
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.cs-debug-step {
  display: flex;
  gap: 8px;
  align-items: baseline;
  padding: 4px 6px;
  background: var(--cs-bg-card);
  border-radius: 4px;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: var(--cs-fs-xs);
}

.cs-debug-step-status { flex-shrink: 0; width: 44px; font-weight: 700; }
.cs-debug-step-pass .cs-debug-step-status { color: var(--cs-success); }
.cs-debug-step-fail .cs-debug-step-status { color: var(--cs-error); }
.cs-debug-step-run  .cs-debug-step-status { color: #f59e0b; }
.cs-debug-step-name { color: var(--cs-text-muted); }
.cs-debug-step-detail { color: var(--cs-text-dim); margin-left: auto; text-align: right; }

.cs-context-menu {
  position: fixed;
  z-index: 100;
  min-width: 120px;
  padding: 4px;
  background: var(--cs-bg-elevated);
  border: 1px solid var(--cs-border);
  border-radius: 6px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.5);
  display: flex;
  flex-direction: column;
}

.cs-context-menu[hidden] { display: none; }

.cs-context-item {
  padding: 6px 10px;
  background: transparent;
  border: none;
  text-align: left;
  font-family: inherit;
  font-size: var(--cs-fs-sm);
  color: var(--cs-text);
  border-radius: 4px;
  cursor: pointer;
}

.cs-context-item:hover { background: var(--cs-bg-chip); }
.cs-context-item.cs-danger { color: var(--cs-error); }

.cs-toast {
  position: fixed;
  left: 50%;
  bottom: 32px;
  transform: translateX(-50%);
  padding: 8px 16px;
  background: var(--cs-success);
  color: #062b1e;
  font-size: var(--cs-fs-sm);
  font-weight: 600;
  border-radius: 999px;
  box-shadow: 0 8px 24px rgba(16, 185, 129, 0.35);
  animation: cs-toast-in 0.18s ease-out;
  z-index: 10;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
}

.cs-toast[data-variant="error"] {
  background: var(--cs-error);
  color: #2b0606;
  box-shadow: 0 8px 24px rgba(239, 68, 68, 0.35);
}

.cs-toast[hidden] { display: none; }

@keyframes cs-fade { from { opacity: 0; } to { opacity: 1; } }
@keyframes cs-rise { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: translateY(0); } }
@keyframes cs-toast-in { from { opacity: 0; transform: translate(-50%, 8px); } to { opacity: 1; transform: translate(-50%, 0); } }
@keyframes cs-pulse { 0%, 100% { opacity: 0.35; } 50% { opacity: 1; } }

.cs-item { position: relative; }
.cs-item[draggable="true"] { cursor: grab; }
.cs-item.cs-dragging { opacity: 0.4; cursor: grabbing; }

.cs-folder-tile.cs-drag-over,
.cs-folder-header.cs-drag-over {
  border-color: var(--cs-accent) !important;
  background: var(--cs-bg-surface-hover) !important;
  box-shadow: 0 0 0 2px var(--cs-accent);
}

.cs-item-time {
  display: block;
  margin-top: 6px;
  font-size: var(--cs-fs-2xs);
  color: var(--cs-text-faint);
  text-align: right;
}

.cs-toast {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  pointer-events: auto;
}

.cs-toast-action {
  padding: 4px 10px;
  background: rgba(255, 255, 255, 0.2);
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: 4px;
  color: inherit;
  font-family: inherit;
  font-size: var(--cs-fs-xs);
  font-weight: 700;
  cursor: pointer;
  transition: background 0.1s;
}

.cs-toast-action:hover {
  background: rgba(255, 255, 255, 0.3);
}

.cs-drill-header .cs-back-btn.cs-ctx-btn {
  margin-left: 8px;
  padding: 2px 8px;
  font-weight: bold;
}

.cs-drill-items.cs-compact .cs-item-content,
.cs-drill-items.cs-compact .cs-item-time {
  display: none;
}

.cs-drill-items.cs-compact .cs-item {
  padding: 8px 12px;
  min-height: auto;
}

.cs-subfolder-box {
  border: 2px dashed var(--cs-border-strong);
  background: rgba(255, 255, 255, 0.02);
  border-radius: 8px;
  padding: 8px;
  margin-top: 12px;
  min-height: 80px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  transition: border-color 0.1s, background 0.1s;
}

.cs-subfolder-box.cs-drag-over,
.cs-folder-items.cs-drag-over,
.cs-subfolder-header.cs-drag-over {
  border-color: var(--cs-accent);
  background: var(--cs-bg-surface-hover);
  box-shadow: 0 0 0 2px var(--cs-accent);
}

.cs-subfolder-header {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 10px;
  background: var(--cs-bg-surface);
  border: 1px solid var(--cs-border);
  border-left: 3px solid var(--cs-accent);
  border-radius: 6px;
  color: var(--cs-text-strong);
  font-weight: 700;
  font-size: var(--cs-fs-sm);
  cursor: pointer;
  user-select: none;
  transition: background 0.1s, border-color 0.1s;
}

.cs-subfolder-header:hover {
  background: var(--cs-bg-surface-hover);
  border-color: var(--cs-border-hover);
}

.cs-subfolder-header > .cs-subfolder-title {
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.cs-subfolder-header > .cs-folder-caret {
  flex: 0 0 auto;
}

.cs-subfolder-items {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 8px;
}

.cs-drill-items.cs-drag-over {
  background: var(--cs-bg-surface);
  outline: 2px dashed var(--cs-border-strong);
}

/* Drag and drop insertion lines */
.cs-drop-before {
  border-top: 3px solid var(--cs-accent) !important;
  margin-top: -3px;
}

.cs-drop-after {
  border-bottom: 3px solid var(--cs-accent) !important;
  margin-bottom: -3px;
}

/* Keyboard-assist up/down buttons in subfolder header */
.cs-subfolder-kb {
  flex: 0 0 auto;
  font-size: var(--cs-fs-xs);
  cursor: pointer;
  border: none;
  background: var(--cs-bg-surface);
  color: var(--cs-text);
  border-radius: 4px;
  padding: 2px 6px;
}

.cs-subfolder-kb:disabled {
  opacity: 0.35;
  cursor: not-allowed;
}

/* Settle flash after reorder. A background glow is used instead of a ring
   because .cs-subfolder-box clips overflow, which would hide a box-shadow ring
   drawn on the header. */
@keyframes cs-drop-settle {
  0%   { background-color: color-mix(in srgb, var(--cs-accent) 40%, transparent); }
  100% { background-color: transparent; }
}

.cs-item.cs-drop-settle,
.cs-subfolder-header.cs-drop-settle {
  animation: cs-drop-settle 0.45s ease-out;
}

@media (prefers-reduced-motion: reduce) {
  .cs-item.cs-drop-settle,
  .cs-subfolder-header.cs-drop-settle {
    animation: none;
  }
}

/* Minimum density: collapse subfolder contents, show only headers */
.cs-drill-items.cs-minimum .cs-subfolder-items {
  display: none;
}

.cs-drill-items.cs-minimum .cs-subfolder-box {
  padding: 4px 8px;
}

/* Loose snippets hint below the folder grid */
.cs-loose-hint {
  grid-column: 1 / -1;
  font-size: var(--cs-fs-xs);
  color: var(--cs-text-muted);
  padding: 4px 12px;
}

`;

  function applyStyles(shadowRoot) {
    try {
      const sheet = new CSSStyleSheet();
      sheet.replaceSync(STYLES);
      shadowRoot.adoptedStyleSheets = [sheet];
    } catch (_) {
      const s = document.createElement('style');
      s.textContent = STYLES;
      shadowRoot.appendChild(s);
    }
  }

  /** @type {CleanShelfStylesModule} */
  const styles = { STYLES, applyStyles };
  CS.styles = styles;
})();

(() => {
  'use strict';
  const CS = globalThis.CleanShelf;
  if (!CS || CS.aborted) return;

  /**
   * @typedef {Object.<string, string>} I18nDict
   */

  /**
   * @typedef {Object} CleanShelfI18nModule
   * @property {(key: string, params?: Record<string, string|number>) => string} t
   * @property {() => void} applyTranslations
   * @property {(html: string) => string} sanitizeHtml
   */

  const dict = {
    en: {
      app_title: 'CleanShelf',
      app_subtitle: 'Save, folder, and copy your code snippets locally.',
      new_snippet: 'New snippet',
      edit_snippet: 'Edit snippet',
      title_placeholder: 'Title',
      folder_placeholder: 'Folder',
      folder_locked: 'Folder (locked)',
      content_placeholder: 'Paste your snippet here…',
      btn_save: 'Save',
      btn_update: 'Update',
      btn_cancel: 'Cancel',
      btn_undo: 'Undo',
      your_snippets: 'Your snippets',
      empty_no_snippets: 'No snippets found.',
      empty_folder: 'This folder is empty.',
      load_failed: 'Could not load snippets. Open Debug.',
      untitled: 'Untitled',
      copy: 'Copy',
      card_hint: 'Click to copy. Right-click for options.',
      search_placeholder: 'Search snippets by title, content, or folder...',
      btn_folder: '+ Folder',
      btn_subfolder: '+ Subfolder',
      btn_snippet: '+ Snippet',
      btn_back: '← Back',
      btn_compact: 'Compact',
      btn_expand: 'Expand',
      draft_label: 'Draft',
      menu_edit: 'Edit',
      menu_delete: 'Delete',
      menu_rename: 'Rename',
      menu_sort_newest: 'Sort Newest',
      menu_sort_az: 'Sort A-Z',
      menu_insert_subfolder: 'Insert Subfolder',
      menu_move_folder: 'Move to folder…',
      menu_move_root: 'Unfiled',
      btn_debug: 'Debug ▾',
      btn_debug_up: 'Debug ▴',
      btn_all_tips: 'All tips',
      btn_tips: '? Tips',
      tip_title: 'CleanShelf Tips',
      opt_title: 'Options',
      opt_layout: 'Layout',
      opt_grid: 'Folder grid (icons, 3 columns)',
      opt_list: 'List (grouped by folder)',
      opt_theme: 'Color scheme',
      opt_dark: 'Dark',
      opt_light: 'Light',
      opt_dracula: 'Dracula',
      opt_nord: 'Nord',
      opt_sepia: 'Sepia',
      opt_dark_sepia: 'Dark Sepia',
      opt_contrast: 'Contrast',
      opt_normal: 'Normal',
      opt_high: 'High',
      opt_font_size: 'Font size',
      opt_sm: 'Small',
      opt_md: 'Medium',
      opt_lg: 'Large',
      opt_draft_rate: 'Draft Save Rate',
      opt_fast: 'Fast (400ms after typing stops)',
      opt_relaxed: 'Relaxed (2 seconds after typing stops)',
      opt_data: 'Data',
      opt_data_hint:
        'Export downloads stored snippets and folders. Replace overwrites all current snippets and folders with the file. Merge overwrites matching IDs and keeps other items.',
      opt_export: 'Export JSON',
      opt_import_replace: 'Import (Replace)',
      opt_import_merge: 'Import (Merge)',
      opt_language: 'Language',
      opt_english: 'English',
      opt_turkish: 'Turkish',
      btn_move_up: 'Move up',
      btn_move_down: 'Move down',
      btn_minimum: 'Minimum',
      loose_snippets_hint: '+{count} loose snippets',
      debug_last_error: 'Last Error:',
      debug_checkup: 'Checkup:',
      debug_run: 'Run steps',
      debug_pass: 'PASS',
      debug_fail: 'FAIL',
      debug_run_step: 'RUN',
      check_storage_api: 'storage.local API',
      check_storage_round: 'storage round-trip',
      check_snippets: 'snippets readable',
      check_folders: 'folders readable',
      check_settings: 'settings readable',
      check_draft: 'draft round-trip',
      check_clipboard: 'clipboard API',
      check_crypto: 'crypto.randomUUID',
      check_dom: 'DOM refs bound',
      check_modules: 'module functions',
      toast_saved: 'Saved',
      toast_updated: 'Updated',
      toast_deleted: 'Snippet deleted',
      toast_folder_created: 'Folder created',
      toast_subfolder_created: 'Subfolder created',
      toast_subfolder_deleted: 'Subfolder deleted',
      toast_folder_deleted: 'Folder deleted',
      toast_folder_renamed: 'Folder renamed',
      toast_moved_main: 'Moved to main folder',
      toast_moved: 'Moved to {folder}',
      toast_all_passed: 'All checks passed',
      toast_checks_failed: 'Failed checks: {count}',
      toast_restored: 'Restored',
      toast_copied: 'Copied to clipboard',
      toast_nothing: 'Nothing to copy',
      toast_exported: 'Exported {count} items',
      toast_imported: 'Imported {count} items',
      err_empty: 'Add a title or content',
      err_save: 'Save failed',
      err_copy: 'Copy failed',
      err_export: 'Export failed',
      err_import: 'Import failed',
      err_import_read: 'Import read failed',
      err_import_too_large: 'Import too large (>10MB). Use smaller file.',
      err_folder_exists: 'Folder already exists',
      err_folder_reserved: 'That name is reserved. Choose another folder name.',
      prompt_new_folder: 'New folder name:',
      prompt_new_subfolder: 'New subfolder name:',
      prompt_rename_subfolder: 'Subfolder name:',
      time_just_now: 'just now',
      time_minutes: '{count}m ago',
      time_hours: '{count}h ago',
      time_days: '{count}d ago',
      confirm_delete_snippet: 'Delete this snippet?',
      confirm_delete_folder:
        'There are {count} snippets in "{folder}". Are you sure you want to delete?',
      confirm_unsaved:
        'You have unsaved changes to this snippet.\n\nClick OK to Update, or Cancel to Discard changes.',
      confirm_duplicate:
        'A snippet titled "{title}" already exists in this folder.\n\nClick OK to REPLACE it.\nClick Cancel to ADD AS NEW.',
      confirm_delete_subfolder:
        'Delete subfolder "{name}"? Snippets inside will be moved to the main folder.\n\nTip: double-click a subfolder header to rename it.',
      confirm_import_merge:
        'Merge {count} items from file into your {current} items? Existing items with the same ID will be overwritten.',
      confirm_import_replace: 'Replace {current} item(s) with {count} from file?',
      tip_rc: '<strong>Right-click</strong> snippets or folders for more options.',
      tip_backup: '<strong>Dev is not responsible for data loss. BACKUP YOUR DATA!</strong>',
      tip_local:
        '<strong>Data stays in your browser (up to ~10MB).</strong> No tracking. No network calls.',
      tip_copy: 'Click any snippet card to instantly <strong>copy it to your clipboard</strong>.',
      tip_drag: 'Drag & drop snippets onto folders to move them.',
      tip_reorder:
        'Drag & drop snippets inside a folder to <strong>manually reorder them</strong>.',
      tip_subfolder:
        'Right-click a folder and select <strong>Insert Subfolder</strong> to group snippets.',
      tip_rename:
        '<strong>Double-click a Subfolder header</strong> to rename it. Right-click deletes it.',
      tip_drag_sub: 'Drag & drop snippets onto a <strong>Subfolder</strong> to group them.',
      tip_all_settings: 'More tips: Settings → All tips.',
      tip_search: 'Search matches title, content, folder and subfolder names.',
      tip_folder_form:
        'Type a title and content in the right panel and press Save to create a snippet in this folder.',
      tip_move:
        'Right-click a snippet and select <strong>Move to folder</strong> to move it elsewhere.',
      footer_backup: 'Click Gear icon to backup and export your data.',
    },
    tr: {
      app_title: 'CleanShelf',
      app_subtitle: 'Kod parçacıklarınızı yerel olarak kaydedin, klasörleyin ve kopyalayın.',
      new_snippet: 'Yeni parçacık',
      edit_snippet: 'Parçacığı düzenle',
      title_placeholder: 'Başlık',
      folder_placeholder: 'Klasör',
      folder_locked: 'Klasör (kilitli)',
      content_placeholder: 'Kod parçacığınızı buraya yapıştırın…',
      btn_save: 'Kaydet',
      btn_update: 'Güncelle',
      btn_cancel: 'İptal',
      btn_undo: 'Geri Al',
      your_snippets: 'Parçacıklarınız',
      empty_no_snippets: 'Parçacık bulunamadı.',
      empty_folder: 'Bu klasör boş.',
      load_failed: "Parçacıklar yüklenemedi. Hata Ayıklama'yı açın.",
      untitled: 'Başlıksız',
      copy: 'Kopyala',
      card_hint: 'Kopyalamak için tıklayın. Seçenekler için sağ tıklayın.',
      search_placeholder: 'Başlık, içerik veya klasöre göre arayın...',
      btn_folder: '+ Klasör',
      btn_subfolder: '+ Alt Klasör',
      btn_snippet: '+ Parçacık',
      btn_back: '← Geri',
      btn_compact: 'Sıkıştır',
      btn_expand: 'Genişlet',
      draft_label: 'Taslak',
      menu_edit: 'Düzenle',
      menu_delete: 'Sil',
      menu_rename: 'Yeniden Adlandır',
      menu_sort_newest: 'En Yeniye Göre Sırala',
      menu_sort_az: "A-Z'ye Göre Sırala",
      menu_insert_subfolder: 'Alt Klasör Ekle',
      menu_move_folder: 'Başka Klasöre Taşı…',
      menu_move_root: 'Klasörsüz',
      btn_debug: 'Hata Ayıklama ▾',
      btn_debug_up: 'Hata Ayıklama ▴',
      btn_all_tips: 'Tüm ipuçları',
      btn_tips: '? İpuçları',
      tip_title: 'CleanShelf İpuçları',
      opt_title: 'Ayarlar',
      opt_layout: 'Düzen',
      opt_grid: 'Klasör ızgarası (simgeler, 3 sütun)',
      opt_list: 'Liste (klasöre göre gruplandırılmış)',
      opt_theme: 'Renk şeması',
      opt_dark: 'Koyu',
      opt_light: 'Açık',
      opt_dracula: 'Dracula',
      opt_nord: 'Nord',
      opt_sepia: 'Sepya',
      opt_dark_sepia: 'Koyu Sepya',
      opt_contrast: 'Kontrast',
      opt_normal: 'Normal',
      opt_high: 'Yüksek',
      opt_font_size: 'Yazı boyutu',
      opt_sm: 'Küçük',
      opt_md: 'Orta',
      opt_lg: 'Büyük',
      opt_draft_rate: 'Taslak Kaydetme Hızı',
      opt_fast: 'Hızlı (yazmayı bıraktıktan 400ms sonra)',
      opt_relaxed: 'Rahat (yazmayı bıraktıktan 2 saniye sonra)',
      opt_data: 'Veri',
      opt_data_hint:
        'Dışa aktar kayıtlı parçacık ve klasörleri indirir. Değiştir, mevcut tüm parçacık ve klasörlerin üzerine dosyayı yazar. Birleştir, aynı kimlikli öğelerin üzerine yazar, diğerlerini korur.',
      opt_export: 'JSON Dışa Aktar',
      opt_import_replace: 'İçe Aktar (Değiştir)',
      opt_import_merge: 'İçe Aktar (Birleştir)',
      opt_language: 'Dil',
      opt_english: 'İngilizce',
      opt_turkish: 'Türkçe',
      btn_move_up: 'Yukarı taşı',
      btn_move_down: 'Aşağı taşı',
      btn_minimum: 'Sadece başlık',
      loose_snippets_hint: '+{count} dağınık not',
      debug_last_error: 'Son Hata:',
      debug_checkup: 'Kontrol:',
      debug_run: 'Adımları çalıştır',
      debug_pass: 'BAŞARILI',
      debug_fail: 'BAŞARISIZ',
      debug_run_step: 'ÇALIŞIYOR',
      check_storage_api: 'storage.local API',
      check_storage_round: 'depolama gidiş-dönüş',
      check_snippets: 'parçacıklar okunabilir',
      check_folders: 'klasörler okunabilir',
      check_settings: 'ayarlar okunabilir',
      check_draft: 'taslak gidiş-dönüş',
      check_clipboard: 'pano API',
      check_crypto: 'crypto.randomUUID',
      check_dom: 'DOM referansları bağlı',
      check_modules: 'modül fonksiyonları',
      toast_saved: 'Kaydedildi',
      toast_updated: 'Güncellendi',
      toast_deleted: 'Parçacık silindi',
      toast_folder_created: 'Klasör oluşturuldu',
      toast_subfolder_created: 'Alt klasör oluşturuldu',
      toast_subfolder_deleted: 'Alt klasör silindi',
      toast_folder_deleted: 'Klasör silindi',
      toast_folder_renamed: 'Klasör yeniden adlandırıldı',
      toast_moved_main: 'Ana klasöre taşındı',
      toast_moved: '{folder} klasörüne taşındı',
      toast_all_passed: 'Tüm kontroller geçti',
      toast_checks_failed: 'Başarısız kontrol: {count}',
      toast_restored: 'Geri yüklendi',
      toast_copied: 'Panoya kopyalandı',
      toast_nothing: 'Kopyalanacak bir şey yok',
      toast_exported: '{count} öğe dışa aktarıldı',
      toast_imported: '{count} öğe içe aktarıldı',
      err_empty: 'Bir başlık veya içerik ekleyin',
      err_save: 'Kaydetme başarısız',
      err_copy: 'Kopyalama başarısız',
      err_export: 'Dışa aktarma başarısız',
      err_import: 'İçe aktarma başarısız',
      err_import_read: 'İçe aktarma okuması başarısız',
      err_import_too_large: 'İçe aktarma çok büyük (>10MB). Daha küçük bir dosya kullanın.',
      err_folder_exists: 'Klasör zaten var',
      err_folder_reserved: 'Bu ad ayrılmış. Başka bir klasör adı seçin.',
      prompt_new_folder: 'Yeni klasör adı:',
      prompt_new_subfolder: 'Yeni alt klasör adı:',
      prompt_rename_subfolder: 'Alt klasör adı:',
      time_just_now: 'az önce',
      time_minutes: '{count} dk önce',
      time_hours: '{count} sa önce',
      time_days: '{count} gün önce',
      confirm_delete_snippet: 'Bu parçacık silinsin mi?',
      confirm_delete_folder:
        '"{folder}" klasöründe {count} parçacık var. Silmek istediğinizden emin misiniz?',
      confirm_unsaved:
        "Kaydedilmemiş değişiklikleriniz var.\n\nGüncellemek için Tamam'a, İptal etmek için İptal'e tıklayın.",
      confirm_duplicate:
        '"{title}" başlıklı bir parçacık bu klasörde zaten var.\n\nDeğiştirmek için Tamam\'a, yeni olarak eklemek için İptal\'e tıklayın.',
      confirm_delete_subfolder:
        '"{name}" alt klasörü silinsin mi? İçindeki parçacıklar ana klasöre taşınacak.\n\nİpucu: yeniden adlandırmak için alt klasör başlığına çift tıklayın.',
      confirm_import_merge:
        'Dosyadaki {count} öğe mevcut {current} öğeyle birleştirilsin mi? Aynı kimliğe sahip mevcut öğelerin üzerine yazılacak.',
      confirm_import_replace: 'Mevcut {current} öğe, dosyadaki {count} öğeyle değiştirilsin mi?',
      tip_rc: 'Daha fazla seçenek için parçacıklara veya klasörlere <strong>sağ tıklayın</strong>.',
      tip_backup:
        '<strong>Geliştirici veri kaybından sorumlu değildir. VERİLERİNİZİ YEDEKLEYİN!</strong>',
      tip_local:
        "<strong>Veriler tarayıcınızda kalır (~10MB'a kadar).</strong> İzleme yok. Ağ çağrısı yok.",
      tip_copy: 'Panonuza kopyalamak için herhangi bir parçacığa tıklayın.',
      tip_drag: 'Taşımak için parçacıkları sürükleyip klasörlere bırakın.',
      tip_reorder: 'Manuel sıralamak için klasör içindeki parçacıkları sürükleyip bırakın.',
      tip_subfolder:
        "Gruplamak için bir klasöre sağ tıklayın ve <strong>Alt Klasör Ekle</strong>'yi seçin.",
      tip_rename:
        'Yeniden adlandırmak için <strong>Alt Klasör başlığına çift tıklayın</strong>. Sağ tık siler.',
      tip_drag_sub:
        "Gruplamak için parçacıkları bir <strong>Alt Klasör'e</strong> sürükleyip bırakın.",
      tip_all_settings: 'Daha fazla ipucu: Ayarlar → Tüm ipuçları.',
      tip_search: 'Arama başlık, içerik, klasör ve alt klasör adlarını eşleştirir.',
      tip_folder_form:
        "Sağ panelde başlık ve içerik girin ve klasörde parçacık oluşturmak için Kaydet'e basın.",
      tip_move:
        'Başka yere taşımak için bir parçacığa sağ tıklayın ve <strong>Başka Klasöre Taşı</strong> seçin.',
      footer_backup: 'Yedeklemek ve dışa aktarmak için Dişli simgesine tıklayın.',
    },
  };

  function t(key, params) {
    const lang = CS.state?.settings?.language || 'en';
    const list = dict[lang] || dict.en;
    let str = list[key] || dict.en[key] || key;

    if (params) {
      for (const k in params) {
        str = str.replace(new RegExp(`{${k}}`, 'g'), () => String(params[k]));
      }
    }
    return str;
  }

  function sanitizeHtml(html) {
    const template = document.createElement('template');
    template.innerHTML = html;
    const allowedTags = new Set(['strong', 'b', 'em', 'i', 'br', 'span']);
    const allowedAttrs = new Set(['class', 'style']);
    const elements = [...template.content.querySelectorAll('*')];
    for (const el of elements) {
      if (!allowedTags.has(el.tagName.toLowerCase())) {
        el.replaceWith(...el.childNodes);
        continue;
      }
      for (const attr of [...el.attributes]) {
        if (!allowedAttrs.has(attr.name)) el.removeAttribute(attr.name);
      }
    }
    return template.innerHTML;
  }

  function applyTranslations() {
    const shadow = CS.ui && CS.ui.shadow;
    if (!shadow) return;
    const lang = CS.state?.settings?.language || 'en';
    if (CS.ui && CS.ui.host) CS.ui.host.lang = lang;

    shadow.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.getAttribute('data-i18n');
      el.textContent = t(key);
    });

    shadow.querySelectorAll('[data-i18n-html]').forEach(el => {
      const key = el.getAttribute('data-i18n-html');
      el.innerHTML = sanitizeHtml(t(key));
    });

    shadow.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
      const key = el.getAttribute('data-i18n-placeholder');
      el.placeholder = t(key);
    });

    if (CS.state && CS.state.editingSnippetId) {
      if (CS.ui.formLabel) CS.ui.formLabel.textContent = t('edit_snippet');
      if (CS.ui.saveBtn) CS.ui.saveBtn.textContent = t('btn_update');
    } else {
      if (CS.ui.formLabel) CS.ui.formLabel.textContent = t('new_snippet');
      if (CS.ui.saveBtn) CS.ui.saveBtn.textContent = t('btn_save');
    }

    if (CS.ui.btnDebug) {
      const open = CS.ui.debug && CS.ui.debug.panel && !CS.ui.debug.panel.hidden;
      CS.ui.btnDebug.textContent = t(open ? 'btn_debug_up' : 'btn_debug');
    }

    if (CS.snippets) {
      if (typeof CS.snippets.updateLeftActionBtn === 'function') CS.snippets.updateLeftActionBtn();
      if (typeof CS.snippets.updateFolderInputState === 'function')
        CS.snippets.updateFolderInputState();
      if (typeof CS.snippets.renderSnippets === 'function') CS.snippets.renderSnippets();
    }
  }

  /** @type {CleanShelfI18nModule} */
  const i18n = { t, applyTranslations, sanitizeHtml };
  CS.i18n = i18n;
})();

(() => {
  'use strict';
  const CS = globalThis.CleanShelf;
  if (!CS || CS.aborted) return;

  /**
   * @typedef {Object} CleanShelfState
   * @property {"main"|"options"} view
   * @property {CleanShelfSettings} settings
   * @property {string|null} drilledFolder
   * @property {string|null} lastError
   * @property {string|null} lastErrorAt
   * @property {Set<string>} collapsedFolders
   * @property {Set<string>} collapsedSubfolders
   * @property {CleanShelfSnippet[]} snippets
   * @property {Set<string>} folders
   * @property {ReturnType<typeof setTimeout>|null} draftTimer
   * @property {string|null} editingSnippetId
   * @property {CleanShelfSnippet|null} originalEditData
   *
   * @property {"newest"|"title"|"manual"} sortMode
   * @property {string|null} draggingSnippetId
   * @property {string} searchQuery
   */

  /** @returns {CleanShelfState} */
  CS.createState = () => ({
    view: 'main',
    settings: { ...CS.constants.DEFAULT_SETTINGS },
    drilledFolder: null,
    lastError: null,
    lastErrorAt: null,
    collapsedFolders: new Set(),
    collapsedSubfolders: new Set(),
    snippets: [],
    folders: new Set(),
    draftTimer: null,
    editingSnippetId: null,
    originalEditData: null,
    sortMode:
      CS.constants.DEFAULT_SETTINGS.sortMode === 'title' ||
      CS.constants.DEFAULT_SETTINGS.sortMode === 'manual'
        ? CS.constants.DEFAULT_SETTINGS.sortMode
        : 'newest',
    draggingSnippetId: null,
    searchQuery: '',
  });

  /**
   * @param {string} where
   * @param {unknown} err
   */
  CS.recordError = (where, err) => {
    const msg = err && err.message ? err.message : String(err);
    CS.state.lastError = `${where}: ${msg}`;
    CS.state.lastErrorAt = new Date().toISOString();
    console.error(`CleanShelf [${where}]`, err);
    const target = CS.ui && CS.ui.debug && CS.ui.debug.lastErrorEl;
    if (target) target.textContent = `${CS.state.lastError} @ ${CS.state.lastErrorAt}`;
  };
})();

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

(() => {
  'use strict';
  const CS = globalThis.CleanShelf;
  if (!CS || CS.aborted) return;

  /**
   * @param {string} message
   * @param {"success"|"error"} [variant]
   * @param {string} [actionLabel]
   * @param {() => void} [onAction]
   */
  function showToast(message, variant, actionLabel, onAction) {
    const t = CS.ui && CS.ui.toast;
    if (!t) return;

    t.innerHTML = '';
    t.appendChild(document.createTextNode(message));

    let duration = 1600;

    if (actionLabel && onAction) {
      const btn = document.createElement('button');
      btn.className = 'cs-toast-action';
      btn.textContent = actionLabel;
      btn.addEventListener('click', () => {
        onAction();
        t.hidden = true;
        clearTimeout(showToast._t);
      });
      t.appendChild(btn);
      duration = 3500; // Longer duration for Undo
    }

    t.dataset.variant = variant || 'success';
    t.hidden = false;
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => {
      t.hidden = true;
    }, duration);
  }

  /** @type {CleanShelfToastModule} */
  const toast = { showToast };
  CS.toast = toast;
})();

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

(() => {
  'use strict';
  const CS = globalThis.CleanShelf;
  if (!CS || CS.aborted) return;

  function getFilteredSnippets() {
    const q = (CS.state.searchQuery || '').trim();
    const lang = CS.state.settings.language === 'tr' ? 'tr' : 'en';
    const qLower = q.toLocaleLowerCase(lang);

    const all = CS.state.snippets || [];
    if (!qLower) return all;

    return all.filter(
      s =>
        s.type !== 'subfolder' &&
        ((s.title || '').toLocaleLowerCase(lang).includes(qLower) ||
          (s.content || '').toLocaleLowerCase(lang).includes(qLower) ||
          (s.folder || '').toLocaleLowerCase(lang).includes(qLower) ||
          (s.subfolder || '').toLocaleLowerCase(lang).includes(qLower))
    );
  }

  function queryOverlay(selector) {
    const root = CS.ui && CS.ui.shadow;
    return (root || document).querySelectorAll(selector);
  }

  function isSearchActive() {
    return !!(CS.state.searchQuery || '').trim();
  }

  // Single source of truth for subfolder order. A folder's subfolders are either
  // normalized (every entry has a distinct integer sortOrder >= 0; order =
  // sortOrder ascending) or not yet (any missing/negative; order = storage-array
  // order). Never a mix of the two scales. Render AND every reorder writer use
  // this helper so a dropped box lands exactly where the highlight showed it.
  function orderedSubfolders(snippets, folder) {
    const same = snippets.filter(
      s => s.type === 'subfolder' && (s.folder || '') === (folder || '')
    );
    if (same.every(s => Number.isInteger(s.sortOrder) && s.sortOrder >= 0)) {
      return same.slice().sort((a, b) => a.sortOrder - b.sortOrder);
    }
    return same;
  }

  function groupByFolder(snippets) {
    const map = new Map();
    if (CS.state.folders) {
      for (const f of CS.state.folders) {
        if (f && f !== CS.constants.UNFILED) map.set(f, []);
      }
    }
    for (const s of snippets) {
      const key = s && s.folder ? s.folder : CS.constants.UNFILED;
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(s);
    }

    const lang = CS.state.settings.language === 'tr' ? 'tr' : 'en';
    for (const [key, items] of map.entries()) {
      if (CS.state.sortMode === 'title') {
        items.sort((a, b) => (a.title || '').localeCompare(b.title || '', lang));
      } else if (CS.state.sortMode === 'manual') {
        // Subfolders use orderedSubfolders order ONLY (never mixed with the
        // snippet sortOrder scale); snippet sort is untouched.
        const subIdx = new Map(orderedSubfolders(items, key).map((s, i) => [s.id, i]));
        items.sort((a, b) => {
          if (a.type === 'subfolder' && b.type === 'subfolder')
            return subIdx.get(a.id) - subIdx.get(b.id);
          return (a.sortOrder || 0) - (b.sortOrder || 0);
        });
      } else {
        items.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
      }
    }

    const isSearching = isSearchActive();
    let names = [...map.keys()]
      .filter(k => k !== CS.constants.UNFILED)
      .sort((a, b) => a.localeCompare(b, lang));
    if (isSearching) names = names.filter(name => (map.get(name) || []).length > 0);
    if (
      map.has(CS.constants.UNFILED) &&
      (!isSearching || (map.get(CS.constants.UNFILED) || []).length > 0)
    ) {
      names.push(CS.constants.UNFILED);
    }

    return names.map(name => {
      const items = map.get(name);
      const subfolders = items.filter(s => s.type === 'subfolder').length;
      const snippetCount = items.length - subfolders;
      return { name, items, subfolders, snippetCount };
    });
  }

  function getUniqueTitle(baseTitle, folder, snippets) {
    const lang = CS.state.settings.language === 'tr' ? 'tr' : 'en';
    const cleanBase = baseTitle.replace(/\s*\(\d+\)$/, '').trim() || CS.i18n.t('untitled');
    let candidate = cleanBase;
    let counter = 2;

    while (
      snippets.some(
        s =>
          (s.title || '').toLocaleLowerCase(lang) === candidate.toLocaleLowerCase(lang) &&
          (s.folder || '') === folder
      )
    ) {
      candidate = `${cleanBase} (${counter})`;
      counter++;
    }
    return candidate;
  }

  /**
   * Generate an id for a new snippet or subfolder marker. Uses crypto.randomUUID
   * when available (secure contexts); otherwise builds an RFC 4122 v4 UUID from
   * crypto.getRandomValues (works on plain http:// pages). Retries while
   * isTaken(id) is true.
   * @param {(id: string) => boolean} [isTaken]
   * @returns {string}
   */
  function newId(isTaken) {
    for (let attempt = 0; attempt < 5; attempt++) {
      let id;
      if (typeof globalThis.crypto?.randomUUID === 'function') {
        id = globalThis.crypto.randomUUID();
      } else if (typeof globalThis.crypto?.getRandomValues === 'function') {
        const b = globalThis.crypto.getRandomValues(new Uint8Array(16));
        b[6] = (b[6] & 0x0f) | 0x40;
        b[8] = (b[8] & 0x3f) | 0x80;
        const hex = Array.from(b, x => x.toString(16).padStart(2, '0')).join('');
        id = `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
      } else {
        throw new Error('no secure random source');
      }
      if (typeof isTaken !== 'function' || !isTaken(id)) return id;
    }
    throw new Error('id collision');
  }

  CS.snippetsHelpers = {
    getFilteredSnippets,
    isSearchActive,
    queryOverlay,
    orderedSubfolders,
    groupByFolder,
    getUniqueTitle,
    newId,
  };
})();

(() => {
  'use strict';
  const CS = globalThis.CleanShelf;
  if (!CS || CS.aborted) return;

  /*
   * overlay-snippets-state.js — refactor slice 3A.2 (v1.2.13), split out of overlay-snippets.js.
   *
   * JOB OF THIS FILE: sole owner of the runtime state that snippet code shares while the
   * overlay is open. Nothing else may keep a copy; everyone reaches it through
   * CS.snippetsState.*. Four things live here:
   *   1. writeChain / enqueueWrite — one save waits for the previous save, so two
   *      read-modify-write passes cannot clobber each other's sortOrder values.
   *   2. Edge auto-scroll — holding a dragged item near the top/bottom of the list keeps
   *      the list scrolling (EDGE_THRESHOLD/EDGE_SCROLL_SPEED/scrollDrag + rAF loop).
   *   3. movedSnippetId / movedSubfolderId — the one-shot "you just dropped this here"
   *      highlight. Read-and-clear once in the card/header builders, and cleared again at
   *      the end of every renderSnippets() pass.
   *   4. DENSITIES / currentDensity — the Expanded > Compact > Minimum cycle and its
   *      'compact' fallback for an unknown saved value.
   *
   * PRIVATE ON PURPOSE: tickEdgeScroll, the raw variables, the rAF handle and the write
   * chain. If you think they need to be exported, that is a design change, not a fix.
   *
   * MOVED IDS ARE GETTERS/SETTERS, NOT EXPORTED VARIABLES, because a plain export would let
   * another file hold a stale copy of the string and the flash would silently stop working.
   *
   * VERIFIED: static checks only (eslint 0 errors, tsc 0 errors, prettier clean) and a
   * REVIEWER diff that this code is byte-identical to the code it replaced at git v1.2.10
   * (thresholds 60/13, requestAnimationFrame re-arm, writeChain.then(fn, fn) + run.catch,
   * density order). A user smoke-tested it briefly in Brave on 2026-12-14. NOT battle
   * tested; residual bugs are accepted, so this header exists to localize them.
   *
   * WHERE A BUG WOULD BE, by symptom:
   *   - manual order scrambles after a drop or a rename -> enqueueWrite here (is the call
   *     awaited? does it still go through the queue?)
   *   - list does not auto-scroll while dragging, or scrolls after the drop -> startEdgeScroll /
   *     stopEdgeScroll / tickEdgeScroll here, then the dragover + dragend + drop handlers in
   *    overlay-snippets.js buildSnippetCard
   *   - the drop highlight appears on the wrong card, twice, or never -> the set/clear order
   *     between the setter here and the builders in overlay-snippets.js
   *   - density button cycles wrongly or ignores the saved value -> currentDensity here plus
   *     the density button handler in overlay-snippets.js renderGridView
   * Debug panel last-error entries name the failing step, so check there before editing.
   */

  // Continuous rAF-driven edge auto-scroll: holds the last dragover Y;
  // one loop runs while an item is dragged so holding still at an edge never stalls.
  // Loop also stops when the list is detached (listEl.isConnected false) so it cannot spin forever.
  const EDGE_THRESHOLD = 60;
  const EDGE_SCROLL_SPEED = 13;
  let scrollDrag = null; // { y, raf }

  function stopEdgeScroll() {
    if (scrollDrag && scrollDrag.raf) cancelAnimationFrame(scrollDrag.raf);
    scrollDrag = null;
  }

  function tickEdgeScroll() {
    const listEl = CS.ui && CS.ui.listEl;
    if (!scrollDrag || !listEl || !listEl.isConnected) {
      stopEdgeScroll();
      return;
    }
    const r = listEl.getBoundingClientRect();
    const y = scrollDrag.y - r.top;
    if (y < EDGE_THRESHOLD) listEl.scrollTop -= EDGE_SCROLL_SPEED;
    else if (y > r.height - EDGE_THRESHOLD) listEl.scrollTop += EDGE_SCROLL_SPEED;
    scrollDrag.raf = requestAnimationFrame(tickEdgeScroll);
  }

  function startEdgeScroll(clientY) {
    if (!scrollDrag) {
      scrollDrag = { y: clientY, raf: 0 };
      tickEdgeScroll();
    } else {
      scrollDrag.y = clientY;
    }
  }

  // Serialize write cycles: two in-flight read-modify-write passes would clobber
  // each other's sortOrder changes; queue every save behind the previous one.
  let writeChain = Promise.resolve();
  function enqueueWrite(fn) {
    const run = writeChain.then(fn, fn);
    writeChain = run.catch(() => {});
    return run;
  }

  // Settle flash marks: consumed on the next build after a reorder (cleared in
  // buildSnippetCard / buildSubfolderHeader, and at the top of renderSnippets so
  // a filtered/aborted render can't leave a stale mark behind).
  let movedSnippetId = null;
  let movedSubfolderId = null;

  const DENSITIES = ['expanded', 'compact', 'minimum'];
  function currentDensity() {
    const d = CS.state.settings && CS.state.settings.density;
    return DENSITIES.includes(d) ? d : 'compact';
  }

  function getMovedSnippetId() {
    return movedSnippetId;
  }
  function setMovedSnippetId(id) {
    movedSnippetId = id;
  }
  function getMovedSubfolderId() {
    return movedSubfolderId;
  }
  function setMovedSubfolderId(id) {
    movedSubfolderId = id;
  }

  // Public seam: 9 members. other snippet module must use these; see docs/how-it-works/overlays.md.
  CS.snippetsState = {
    enqueueWrite,
    startEdgeScroll,
    stopEdgeScroll,
    currentDensity,
    DENSITIES,
    getMovedSnippetId,
    setMovedSnippetId,
    getMovedSubfolderId,
    setMovedSubfolderId,
  };
})();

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
   *     * Two-key pair mutations (renameFolder, deleteFolder, and deleteFolder's Undo)
   * use CS.storage.writeBoth; deleteFolder Undo restores the queued `removed` items
   * by id; reserved/collision checks use plain .toLowerCase(); every err_save toast
   * is guarded by !csStorageToastShown; success toasts run only when load() is
   * non-null.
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
          if (input.isConnected && input.parentNode === parent) parent.replaceChild(target, input);
          return;
        }
      }
      if (input.parentNode === parent) parent.replaceChild(target, input);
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
    const old = String(oldName || '');
    const target = String(newName || '').trim();
    if (!target || target === old) return;
    if (target.toLowerCase() === CS.constants.UNFILED.toLowerCase()) {
      CS.toast.showToast(CS.i18n.t('err_folder_reserved'), 'error');
      return;
    }

    try {
      const outcome = await CS.snippetsState.enqueueWrite(async () => {
        const freshSnippets = await CS.storage.getSnippets();
        const freshFolders = await CS.storage.getFolders();
        if (freshFolders.some(f => f !== old && f.toLowerCase() === target.toLowerCase())) {
          CS.toast.showToast(CS.i18n.t('err_folder_exists'), 'error');
          return { status: 'exists' };
        }
        for (const s of freshSnippets) {
          if (s.folder === old) s.folder = target;
        }
        const nextFolders = freshFolders.map(f => (f === old ? target : f));
        await CS.storage.writeBoth(freshSnippets, nextFolders);
        return { status: 'ok', snippets: freshSnippets, folders: nextFolders };
      });

      if (outcome.status !== 'ok') return;

      // UI updates
      CS.state.folders = new Set(outcome.folders);
      const wasEditingOld = !!(
        CS.state.editingSnippetId &&
        outcome.snippets.some(s => s.id === CS.state.editingSnippetId && s.folder === target)
      );

      // If we are currently inside the folder being renamed, keep us inside it
      if (CS.state.drilledFolder === old) CS.state.drilledFolder = target;
      if (CS.state.collapsedFolders.has(old)) {
        CS.state.collapsedFolders.delete(old);
        CS.state.collapsedFolders.add(target);
      }
      if (wasEditingOld && CS.state.originalEditData) {
        CS.state.originalEditData.folder = target;
      }
      if (
        CS.ui.folderInput &&
        !CS.ui.folderInput.disabled &&
        (wasEditingOld || CS.ui.folderInput.value === old)
      ) {
        CS.ui.folderInput.value = target;
      }

      const loaded = await CS.snippetsPersistence.load();
      if (loaded !== null) CS.toast.showToast(CS.i18n.t('toast_folder_renamed'));
    } catch (err) {
      CS.recordError('folder/rename', err);
      if (!(err && err.csStorageToastShown)) CS.toast.showToast(CS.i18n.t('err_save'), 'error');
    }
  }

  async function deleteFolder(folderName) {
    try {
      const countForPrompt = (CS.state.snippets || []).filter(s => s.folder === folderName).length;
      if (countForPrompt > 0) {
        if (
          !confirm(
            CS.i18n.t('confirm_delete_folder', { count: countForPrompt, folder: folderName })
          )
        )
          return;
      }

      const outcome = await CS.snippetsState.enqueueWrite(async () => {
        const freshSnippets = await CS.storage.getSnippets();
        const freshFolders = await CS.storage.getFolders();
        const removed = freshSnippets.filter(s => s.folder === folderName).map(s => ({ ...s }));
        const remaining = freshSnippets.filter(s => s.folder !== folderName);
        const nextFolders = freshFolders.filter(f => f !== folderName);
        await CS.storage.writeBoth(remaining, nextFolders);
        return { removed, nextFolders };
      });

      // Bookkeeping from outcome.removed (never a pre-confirm list)
      CS.state.folders = new Set(outcome.nextFolders);
      const removedSubTitles = outcome.removed
        .filter(s => s.type === 'subfolder' && s.title)
        .map(s => s.title);
      const editingHere = !!(
        CS.state.editingSnippetId && outcome.removed.some(s => s.id === CS.state.editingSnippetId)
      );
      for (const t of removedSubTitles) CS.state.collapsedSubfolders.delete(t);
      CS.state.collapsedFolders.delete(folderName);
      if (editingHere) CS.snippets.cancelEdit(); // SYNCHRONOUS — no await, outside the queue
      if (CS.state.drilledFolder === folderName) {
        CS.state.drilledFolder = null;
        if (CS.ui.folderInput) CS.ui.folderInput.value = '';
      }

      const loaded = await CS.snippetsPersistence.load();
      if (loaded !== null)
        CS.toast.showToast(
          CS.i18n.t('toast_folder_deleted'),
          'success',
          CS.i18n.t('btn_undo'),
          async () => {
            try {
              let wrote = false;
              let writtenFolders = null;
              await CS.snippetsState.enqueueWrite(async () => {
                const curS = await CS.storage.getSnippets();
                const curF = await CS.storage.getFolders();
                const presentIds = new Set(curS.map(s => s.id));
                const toAdd = outcome.removed.filter(s => !presentIds.has(s.id));
                const nextS = [...curS, ...toAdd];
                const nextF = curF.includes(folderName) ? curF : [...curF, folderName];
                if (toAdd.length > 0 || !curF.includes(folderName)) {
                  await CS.storage.writeBoth(nextS, nextF);
                  wrote = true;
                }
                writtenFolders = nextF;
              });
              if (wrote) CS.state.folders = new Set(writtenFolders);
              const loaded2 = await CS.snippetsPersistence.load();
              if (loaded2 !== null) CS.toast.showToast(CS.i18n.t('toast_restored'));
            } catch (err) {
              CS.recordError('folder/undo', err);
              if (!(err && err.csStorageToastShown))
                CS.toast.showToast(CS.i18n.t('err_save'), 'error');
            }
          }
        );
    } catch (err) {
      CS.recordError('folder/delete', err);
      if (!(err && err.csStorageToastShown)) CS.toast.showToast(CS.i18n.t('err_save'), 'error');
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
      await CS.snippetsState.enqueueWrite(async () => {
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
          id: CS.snippetsHelpers.newId(id => snippets.some(s => s.id === id)),
          type: 'subfolder',
          title: unique,
          folder: folderName,
          createdAt: Date.now(),
          sortOrder: maxOrder + 1,
        };
        snippets.push(newSubfolder);
        await CS.storage.saveSnippets(snippets);
      });
      CS.state.sortMode = 'manual';
      const loaded = await CS.snippetsPersistence.load();
      if (loaded !== null) CS.toast.showToast(CS.i18n.t('toast_subfolder_created'));
    } catch (err) {
      CS.recordError('insert-subfolder', err);
      if (!(err && err.csStorageToastShown)) CS.toast.showToast(CS.i18n.t('err_save'), 'error');
    }
  }

  // F3C: single mutation path for moving a snippet to a folder (context-menu picker
  // and folder drag-drop both call this). Mirrors the historical bindFolderDragDrop
  // drop sequence exactly; UNFILED maps to root (folder: '').
  async function moveSnippetToFolder(snippetId, targetFolderName) {
    try {
      const targetFolder = targetFolderName === CS.constants.UNFILED ? '' : targetFolderName;
      let moved = false;

      await CS.snippetsState.enqueueWrite(async () => {
        const snippets = await CS.storage.getSnippets();
        const idx = snippets.findIndex(s => s.id === snippetId);
        if (idx === -1 || snippets[idx].type === 'subfolder') return;

        const item = snippets[idx];
        if (item.folder !== targetFolder || item.subfolder) {
          item.folder = targetFolder;
          delete item.subfolder;
          item.updatedAt = Date.now();
          item.sortOrder = -1;
          await CS.storage.saveSnippets(snippets);
          moved = true;
        }
      });

      if (!moved) return;

      CS.state.sortMode = 'manual';
      const loaded = await CS.snippetsPersistence.load();
      if (loaded !== null) {
        if (targetFolderName === CS.constants.UNFILED) {
          CS.toast.showToast(CS.i18n.t('toast_moved_main'));
        } else {
          CS.toast.showToast(CS.i18n.t('toast_moved', { folder: targetFolderName }));
        }
      }
    } catch (err) {
      CS.recordError('move', err);
      if (!(err && err.csStorageToastShown)) CS.toast.showToast(CS.i18n.t('err_save'), 'error');
    }
  }

  async function createNewFolder() {
    const name = prompt(CS.i18n.t('prompt_new_folder'));
    if (!name || !name.trim()) return;
    const trimmed = name.trim();

    if (trimmed.toLowerCase() === CS.constants.UNFILED.toLowerCase()) {
      CS.toast.showToast(CS.i18n.t('err_folder_reserved'), 'error');
      return;
    }

    try {
      const outcome = await CS.snippetsState.enqueueWrite(async () => {
        const storedFolders = await CS.storage.getFolders();
        if (storedFolders.some(f => f.toLowerCase() === trimmed.toLowerCase())) {
          CS.toast.showToast(CS.i18n.t('err_folder_exists'), 'error');
          return { status: 'exists' };
        }
        const next = [...storedFolders, trimmed];
        await CS.storage.saveFolders(next);
        return { status: 'ok', folders: next };
      });
      if (outcome.status !== 'ok') return;
      CS.state.folders = new Set(outcome.folders);
      const loaded = await CS.snippetsPersistence.load();
      if (loaded !== null) CS.toast.showToast(CS.i18n.t('toast_folder_created'));
    } catch (err) {
      CS.recordError('folder/create', err);
      if (!(err && err.csStorageToastShown)) CS.toast.showToast(CS.i18n.t('err_save'), 'error');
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

(() => {
  'use strict';
  const CS = globalThis.CleanShelf;
  if (!CS || CS.aborted) return;

  /*
   * overlay-snippets-view.js — refactor slice 3A.6 part a, split out of overlay-snippets.js.
   *
   * JOB OF THIS FILE: building the DOM for one snippet card and one subfolder
   * header, the folder/subfolder drag-and-drop targets, relative timestamps,
   * and subfolder rename/delete writes. The list/grid page renderers join this
   * file in part b (CS.snippetsView grows from 6 to the final 10 members);
   * until then they live in overlay-snippets.js and call these builders
   * late-bound via CS.snippetsView.*.
   *
   * ORDER THAT MUST NOT CHANGE: buildSnippetCard binds its drag listeners and
   * the F1 click handler (copy first, then CS.snippets.startEdit) together on
   * the card element; buildSubfolderHeader binds rename/delete/drop handlers
   * on the header it returns. Moved-item markers and edge auto-scroll are NOT
   * owned here — they belong to CS.snippetsState (3A.2); storage writes go
   * through CS.snippetsState.enqueueWrite + CS.storage so failures surface
   * (Milestone 2.6). This file injects before overlay-snippets.js, so
   * anything from the staying renderers arrives only via CS.snippets.* at
   * CALL time — never capture at load time.
   *
   * VERIFIED: static checks + reviewer diff proving verbatim bodies; browser
   * smoke deferred to the final batch test (user waiver 2026-12-15). NOT
   * battle tested; there is always possibility for bugs.
   *
   * WHERE A BUG WOULD BE, by symptom:
   *   - card time wrong, drag dead, click no longer copies -> buildSnippetCard / timeAgo
   *   - drop lands in wrong folder -> the drop handlers: ids are captured synchronously and the
   *     fresh list is read INSIDE enqueueWrite by captured id; root drops delegate to
   *     CS.snippetsFolders.moveSnippetToFolder
   *   - subfolder rename/delete writes the wrong list -> renameSubfolder / deleteSubfolder read
   *     and write inside ONE enqueueWrite by the captured subfolder id; Undo re-reads, dedupes by id
   *   - duplicate "Save failed" toast after a failed write -> every mutator/Undo catch shows err_save only when !(err && err.csStorageToastShown); writeWithError in overlay-storage.js already toasted once and tagged the error
   */

  function timeAgo(ts) {
    if (!ts) return '';
    const lang = CS.state.settings.language === 'tr' ? 'tr' : 'en';
    const diff = Date.now() - ts;
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return CS.i18n.t('time_just_now');
    if (mins < 60) return CS.i18n.t('time_minutes', { count: mins });
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return CS.i18n.t('time_hours', { count: hrs });
    const days = Math.floor(hrs / 24);
    if (days < 30) return CS.i18n.t('time_days', { count: days });
    return new Date(ts).toLocaleDateString(lang === 'tr' ? 'tr-TR' : undefined);
  }

  async function renameSubfolder(subfolder, newName) {
    const lang = CS.state.settings.language === 'tr' ? 'tr' : 'en';
    const subId = subfolder.id;
    try {
      const outcome = await CS.snippetsState.enqueueWrite(async () => {
        const snippets = await CS.storage.getSnippets();
        const marker = snippets.find(s => s.id === subId && s.type === 'subfolder');
        if (!marker) return { status: 'missing' };
        const oldName = marker.title || '';
        const folder = marker.folder || '';
        const collision = snippets.some(
          s =>
            s.type === 'subfolder' &&
            s.id !== marker.id &&
            (s.folder || '') === folder &&
            (s.title || '').toLocaleLowerCase(lang) === newName.toLocaleLowerCase(lang)
        );
        if (collision) {
          CS.toast.showToast(CS.i18n.t('err_folder_exists'), 'error');
          return { status: 'collision' };
        }
        marker.title = newName;
        for (const s of snippets) {
          if (s.type !== 'subfolder' && (s.folder || '') === folder && s.subfolder === oldName) {
            s.subfolder = newName;
          }
        }
        await CS.storage.saveSnippets(snippets);
        return { status: 'ok', oldName };
      });
      if (outcome.status !== 'ok') return;
      if (CS.state.collapsedSubfolders.has(outcome.oldName)) {
        CS.state.collapsedSubfolders.delete(outcome.oldName);
        CS.state.collapsedSubfolders.add(newName);
      }
      const loaded = await CS.snippetsPersistence.load();
      if (loaded !== null) CS.toast.showToast(CS.i18n.t('toast_saved'));
    } catch (err) {
      CS.recordError('subfolder/rename', err);
      if (!(err && err.csStorageToastShown)) CS.toast.showToast(CS.i18n.t('err_save'), 'error');
    }
  }

  async function deleteSubfolder(subfolder) {
    const subId = subfolder.id;
    try {
      const outcome = await CS.snippetsState.enqueueWrite(async () => {
        const snippets = await CS.storage.getSnippets();
        const marker = snippets.find(s => s.id === subId && s.type === 'subfolder');
        if (!marker) return { deleted: false };
        const title = marker.title || '';
        const folder = marker.folder || '';
        const affectedIds = snippets
          .filter(
            s => s.type !== 'subfolder' && (s.folder || '') === folder && s.subfolder === title
          )
          .map(s => s.id);
        const affectedSet = new Set(affectedIds);
        const next = snippets.filter(s => !(s.type === 'subfolder' && s.id === subId));
        for (const item of next) {
          if (affectedSet.has(item.id)) delete item.subfolder;
        }
        await CS.storage.saveSnippets(next);
        return { deleted: true, title, markerCopy: { ...marker }, affectedIds, folder };
      });
      if (!outcome.deleted) return;
      CS.state.collapsedSubfolders.delete(outcome.title);
      const loaded = await CS.snippetsPersistence.load();
      if (loaded !== null) {
        CS.toast.showToast(
          CS.i18n.t('toast_subfolder_deleted'),
          'success',
          CS.i18n.t('btn_undo'),
          async () => {
            try {
              const outcome2 = outcome;
              await CS.snippetsState.enqueueWrite(async () => {
                const current = await CS.storage.getSnippets();
                let changed = false;
                if (!current.some(s => s.id === outcome2.markerCopy.id)) {
                  current.push({ ...outcome2.markerCopy });
                  changed = true;
                }
                for (const s of current) {
                  if (
                    s.type !== 'subfolder' &&
                    outcome2.affectedIds.includes(s.id) &&
                    !s.subfolder &&
                    (s.folder || '') === outcome2.folder
                  ) {
                    s.subfolder = outcome2.title;
                    changed = true;
                  }
                }
                if (changed) await CS.storage.saveSnippets(current);
                return { changed };
              });
              const loaded2 = await CS.snippetsPersistence.load();
              if (loaded2 !== null) CS.toast.showToast(CS.i18n.t('toast_restored'));
            } catch (err) {
              CS.recordError('subfolder/undo', err);
              if (!(err && err.csStorageToastShown))
                CS.toast.showToast(CS.i18n.t('err_save'), 'error');
            }
          }
        );
      }
    } catch (err) {
      CS.recordError('subfolder/delete', err);
      if (!(err && err.csStorageToastShown)) CS.toast.showToast(CS.i18n.t('err_save'), 'error');
    }
  }

  function buildSubfolderHeader(subfolder) {
    const { el } = CS.dom;
    const header = el('div', 'cs-subfolder-header');
    const isCollapsed = CS.state.collapsedSubfolders.has(subfolder.title);
    header.appendChild(el('span', 'cs-folder-caret', isCollapsed ? '▸' : '▾'));
    header.appendChild(el('span', 'cs-subfolder-title', subfolder.title || CS.i18n.t('untitled')));

    if (CS.snippetsState.getMovedSubfolderId() === subfolder.id) {
      header.classList.add('cs-drop-settle');
      CS.snippetsState.setMovedSubfolderId(null);
    }

    // Reorder: move up/down by one position among same-folder subfolders.
    // Synchronous here (buildSubfolderHeader is not async); disable state comes
    // from the already-loaded CS.state.snippets.
    const stateSnippets = CS.state.snippets || [];
    const siblings = CS.snippetsHelpers.orderedSubfolders(stateSnippets, subfolder.folder);
    const myIdx = siblings.findIndex(s => s.id === subfolder.id);

    const t = CS.i18n && CS.i18n.t ? CS.i18n.t : k => k;
    const upBtn = el('button', 'cs-subfolder-kb cs-subfolder-kb-up', '▲');
    upBtn.type = 'button';
    upBtn.setAttribute('aria-label', t('btn_move_up'));
    upBtn.disabled = myIdx <= 0;
    upBtn.addEventListener('click', e => {
      e.stopPropagation();
      moveSubfolderTo(subfolder, 'up');
    });
    header.appendChild(upBtn);

    const downBtn = el('button', 'cs-subfolder-kb cs-subfolder-kb-down', '▼');
    downBtn.type = 'button';
    downBtn.setAttribute('aria-label', t('btn_move_down'));
    downBtn.disabled = myIdx === siblings.length - 1;
    downBtn.addEventListener('click', e => {
      e.stopPropagation();
      moveSubfolderTo(subfolder, 'down');
    });
    header.appendChild(downBtn);

    // `myIdx` is only used for the disabled state on render; the actual target
    // is recomputed at click time so a stale render can't no-op or move the
    // wrong box.
    async function moveSubfolderTo(sub, direction) {
      try {
        let moved = false;
        await CS.snippetsState.enqueueWrite(async () => {
          const fresh = await CS.storage.getSnippets();
          CS.snippetsFolders.normalizeSubfolderOrder(fresh, sub.folder);
          const freshSiblings = CS.snippetsHelpers.orderedSubfolders(fresh, sub.folder);
          const curIdx = freshSiblings.findIndex(s => s.id === sub.id);
          const targetIdx = direction === 'up' ? curIdx - 1 : curIdx + 1;
          if (curIdx === -1 || targetIdx < 0 || targetIdx >= freshSiblings.length) return;
          const target = freshSiblings.splice(curIdx, 1)[0];
          freshSiblings.splice(targetIdx, 0, target);
          freshSiblings.forEach((s, idx) => {
            s.sortOrder = idx;
          });
          await CS.storage.saveSnippets(fresh);
          moved = true;
        });
        if (!moved) return;
        CS.state.sortMode = 'manual';
        CS.snippetsState.setMovedSubfolderId(sub.id);
        await CS.snippetsPersistence.load();
      } catch (err) {
        CS.recordError('subfolder-kb-move', err);
        if (!(err && err.csStorageToastShown)) CS.toast.showToast(CS.i18n.t('err_save'), 'error');
      }
    }

    header.addEventListener('click', () => {
      if (CS.state.collapsedSubfolders.has(subfolder.title)) {
        CS.state.collapsedSubfolders.delete(subfolder.title);
      } else {
        CS.state.collapsedSubfolders.add(subfolder.title);
      }
      renderSnippets();
    });

    header.addEventListener('dblclick', async e => {
      e.stopPropagation();
      const newName = prompt(CS.i18n.t('prompt_rename_subfolder'), subfolder.title || '');
      if (newName !== null && newName.trim() && newName.trim() !== subfolder.title) {
        await renameSubfolder(subfolder, newName.trim());
      }
    });

    header.addEventListener('contextmenu', async e => {
      e.preventDefault();
      e.stopPropagation();
      if (confirm(CS.i18n.t('confirm_delete_subfolder', { name: subfolder.title }))) {
        await deleteSubfolder(subfolder);
      }
    });

    // Header is a snippet drop target only (drag a snippet onto a subfolder
    // header to move it into that subfolder).
    header.addEventListener('dragover', e => {
      e.preventDefault();
      e.stopPropagation();
      e.dataTransfer.dropEffect = 'move';
      header.classList.add('cs-drag-over');
    });
    header.addEventListener('dragleave', e => {
      if (!header.contains(e.relatedTarget)) {
        header.classList.remove('cs-drag-over');
      }
    });
    header.addEventListener('drop', async e => {
      e.preventDefault();
      e.stopPropagation();
      header.classList.remove('cs-drag-over');

      const draggedId = CS.state.draggingSnippetId || e.dataTransfer.getData('text/plain');
      if (!draggedId) return;
      const subId = subfolder.id;

      try {
        const outcome = await CS.snippetsState.enqueueWrite(async () => {
          const snippets = await CS.storage.getSnippets();
          const target = snippets.find(s => s.id === subId && s.type === 'subfolder');
          const dragged = snippets.find(s => s.id === draggedId);
          if (!target || !dragged || dragged.type === 'subfolder') return { moved: false };
          const tFolder = target.folder || '';
          const tTitle = target.title || '';
          if ((dragged.folder || '') === tFolder && dragged.subfolder === tTitle) {
            return { moved: false };
          }
          const list = snippets.filter(
            s =>
              s.id !== draggedId &&
              s.type !== 'subfolder' &&
              (s.folder || '') === tFolder &&
              s.subfolder === tTitle
          );
          const maxOrder = Math.max(0, ...list.map(s => s.sortOrder || 0));
          dragged.sortOrder = maxOrder + 1;
          dragged.subfolder = tTitle;
          dragged.folder = tFolder;
          await CS.storage.saveSnippets(snippets);
          return { moved: true, title: tTitle };
        });
        if (!outcome.moved) return;
        CS.state.sortMode = 'manual';
        const loaded = await CS.snippetsPersistence.load();
        if (loaded !== null)
          CS.toast.showToast(CS.i18n.t('toast_moved', { folder: outcome.title }));
      } catch (err) {
        CS.recordError('move-subfolder', err);
        if (!(err && err.csStorageToastShown)) CS.toast.showToast(CS.i18n.t('err_save'), 'error');
      }
    });

    return header;
  }

  function buildSnippetCard(snippet) {
    const { el } = CS.dom;
    // (The isSubfolder check and header rendering are now gone, because it's in Chunk 1)

    const cardEl = el('div', 'cs-item');
    cardEl.setAttribute('role', 'button');
    cardEl.setAttribute('tabindex', '0');
    cardEl.title = CS.i18n.t('card_hint');
    cardEl.draggable = true;
    cardEl.dataset.id = snippet.id;
    if (CS.snippetsState.getMovedSnippetId() === snippet.id) {
      cardEl.classList.add('cs-drop-settle');
      CS.snippetsState.setMovedSnippetId(null);
    }
    if (CS.state.editingSnippetId === snippet.id) cardEl.classList.add('cs-editing');
    cardEl.appendChild(el('div', 'cs-item-title', snippet.title || CS.i18n.t('untitled')));
    cardEl.appendChild(el('p', 'cs-item-content', snippet.content || ''));

    const timeStr = timeAgo(snippet.updatedAt || snippet.createdAt);
    if (timeStr) cardEl.appendChild(el('div', 'cs-item-time', timeStr));
    cardEl.appendChild(el('span', 'cs-item-copy', CS.i18n.t('copy')));

    // F1 (targets v1.2.15): primary click copies AND loads the snippet into the edit
    // boxes via the same public entry the right-click Edit uses. The copy is started
    // but NOT awaited so the form always reflects the LAST click even if an older
    // clipboard write resolves late; copy failures still surface through CS.clipboard's
    // own toast. When the view/edit refactor slices move this builder, keep the call
    // late-bound as CS.snippets.startEdit(...) — never capture the function.
    cardEl.addEventListener('click', async () => {
      CS.clipboard.copySnippet(snippet);
      try {
        CS.snippets.startEdit(snippet);
      } catch (err) {
        CS.recordError('start-edit', err);
      }
    });
    cardEl.addEventListener('contextmenu', e => {
      e.preventDefault();
      e.stopPropagation();
      if (CS.ui && CS.ui.contextMenu) {
        CS.ui.contextMenu.show('snippet', snippet, e.clientX, e.clientY);
      }
    });

    cardEl.addEventListener('dragstart', e => {
      CS.state.draggingSnippetId = snippet.id;
      e.dataTransfer.setData('text/plain', snippet.id);
      e.dataTransfer.effectAllowed = 'move';
      setTimeout(() => cardEl.classList.add('cs-dragging'), 0);
    });

    cardEl.addEventListener('dragend', () => {
      CS.snippetsState.stopEdgeScroll();
      CS.state.draggingSnippetId = null;
      cardEl.classList.remove('cs-dragging');
      CS.snippetsHelpers
        .queryOverlay('.cs-drop-before, .cs-drop-after, .cs-drag-over')
        .forEach(el => {
          el.classList.remove('cs-drop-before', 'cs-drop-after', 'cs-drag-over');
        });
    });

    cardEl.addEventListener('dragover', e => {
      e.preventDefault();
      e.stopPropagation();
      e.dataTransfer.dropEffect = 'move';

      CS.snippetsHelpers.queryOverlay('.cs-drop-before, .cs-drop-after').forEach(el => {
        if (el !== cardEl) el.classList.remove('cs-drop-before', 'cs-drop-after');
      });

      const rect = cardEl.getBoundingClientRect();
      const offset = e.clientY - rect.top;

      if (offset < rect.height / 2) {
        cardEl.classList.add('cs-drop-before');
        cardEl.classList.remove('cs-drop-after');
      } else {
        cardEl.classList.add('cs-drop-after');
        cardEl.classList.remove('cs-drop-before');
      }

      // Record pointer Y; the rAF loop handles continuous edge auto-scroll
      CS.snippetsState.startEdgeScroll(e.clientY);
    });

    cardEl.addEventListener('dragleave', () => {
      cardEl.classList.remove('cs-drop-before', 'cs-drop-after');
    });

    // Drop to reorder
    cardEl.addEventListener('drop', async e => {
      e.preventDefault();
      e.stopPropagation();
      CS.snippetsState.stopEdgeScroll();

      const isBefore = cardEl.classList.contains('cs-drop-before');
      cardEl.classList.remove('cs-drop-before', 'cs-drop-after');

      const draggedId = CS.state.draggingSnippetId || e.dataTransfer.getData('text/plain');
      if (!draggedId || draggedId === snippet.id) return;
      const targetId = snippet.id;

      try {
        const outcome = await CS.snippetsState.enqueueWrite(async () => {
          const snippets = await CS.storage.getSnippets();
          const dragged = snippets.find(s => s.id === draggedId);
          const target = snippets.find(s => s.id === targetId);
          if (!dragged || !target) return { moved: false };

          const tFolder = target.folder || '';
          const tSub = target.subfolder || '';
          dragged.folder = tFolder;
          if (target.subfolder) dragged.subfolder = target.subfolder;
          else Reflect.deleteProperty(dragged, 'subfolder');

          const group = snippets
            .filter(
              s =>
                s.type !== 'subfolder' &&
                (s.folder || '') === tFolder &&
                (s.subfolder || '') === tSub
            )
            .sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));

          const targetIdx = group.findIndex(s => s.id === targetId);
          if (targetIdx === -1) return { moved: false };
          let insertIdx = isBefore ? targetIdx : targetIdx + 1;

          const draggedIdx = group.findIndex(s => s.id === draggedId);
          if (draggedIdx !== -1) {
            group.splice(draggedIdx, 1);
            if (draggedIdx < insertIdx) insertIdx--;
          }

          group.splice(insertIdx, 0, dragged);
          group.forEach((s, idx) => {
            s.sortOrder = idx;
          });

          await CS.storage.saveSnippets(snippets);
          return { moved: true };
        });
        if (!outcome.moved) return;
        CS.state.sortMode = 'manual';
        CS.snippetsState.setMovedSnippetId(draggedId);
        await CS.snippetsPersistence.load();
      } catch (err) {
        CS.recordError('drag-reorder', err);
        if (!(err && err.csStorageToastShown)) CS.toast.showToast(CS.i18n.t('err_save'), 'error');
      }
    });

    return cardEl;
  }

  function bindFolderDragDrop(element, folderName) {
    if (folderName === CS.constants.UNFILED) return;
    element.addEventListener('dragover', e => {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
      element.classList.add('cs-drag-over');
    });
    element.addEventListener('dragleave', () => {
      element.classList.remove('cs-drag-over');
    });
    element.addEventListener('drop', async e => {
      e.preventDefault();
      e.stopPropagation();
      element.classList.remove('cs-drag-over');
      const snippetId = CS.state.draggingSnippetId || e.dataTransfer.getData('text/plain');
      if (!snippetId) return;

      await CS.snippetsFolders.moveSnippetToFolder(snippetId, folderName);
    });
  }

  function renderFolderList(snippets) {
    const datalist = CS.ui && CS.ui.folderDatalist;
    if (!datalist) return;
    datalist.innerHTML = '';

    const folderSet = new Set(CS.state.folders || []);
    for (const s of snippets) if (s && s.folder) folderSet.add(s.folder);
    const lang = CS.state.settings.language === 'tr' ? 'tr' : 'en';

    for (const f of [...folderSet].sort((a, b) => a.localeCompare(b, lang))) {
      const opt = document.createElement('option');
      opt.value = f;
      datalist.appendChild(opt);
    }
  }

  function renderListView() {
    const { el } = CS.dom;
    const listEl = CS.ui.listEl;
    if (!listEl) return;
    const panel = listEl.parentElement;
    if (panel) {
      const stale = panel.querySelector('.cs-drill-header');
      if (stale) stale.remove();
    }
    listEl.innerHTML = '';
    const snippets = CS.snippetsHelpers.getFilteredSnippets();
    const groups = CS.snippetsHelpers.groupByFolder(snippets);

    if (groups.length === 0) {
      listEl.appendChild(el('p', 'cs-empty', CS.i18n.t('empty_no_snippets')));
      return;
    }

    const frag = document.createDocumentFragment();
    for (const group of groups) {
      const wrap = el('section', 'cs-folder');
      if (CS.state.collapsedFolders.has(group.name)) wrap.classList.add('collapsed');

      const headerBtn = el('button', 'cs-folder-header');
      headerBtn.type = 'button';
      headerBtn.appendChild(
        el('span', 'cs-folder-caret', CS.state.collapsedFolders.has(group.name) ? '▸' : '▾')
      );
      const nameSpan = el('span', null, group.name);
      headerBtn.appendChild(nameSpan);
      headerBtn.appendChild(
        el(
          'span',
          'cs-folder-count',
          group.subfolders > 0
            ? `${group.snippetCount} · ${group.subfolders}sf`
            : String(group.snippetCount)
        )
      );

      CS.snippetsFolders.bindFolderContextMenu(headerBtn, group.name);
      bindFolderDragDrop(headerBtn, group.name);

      headerBtn.addEventListener('click', e => {
        if (e.target.tagName === 'INPUT') return;
        if (CS.state.collapsedFolders.has(group.name)) CS.state.collapsedFolders.delete(group.name);
        else CS.state.collapsedFolders.add(group.name);
        renderSnippets();
      });

      const items = el('div', 'cs-folder-items');

      // Root Drop Zone for List View
      items.addEventListener('dragover', e => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        if (e.target === items) items.classList.add('cs-drag-over');
      });
      items.addEventListener('dragleave', e => {
        if (!items.contains(e.relatedTarget)) items.classList.remove('cs-drag-over');
      });
      items.addEventListener('drop', async e => {
        e.preventDefault();
        e.stopPropagation();
        items.classList.remove('cs-drag-over');
        CS.snippetsState.stopEdgeScroll();
        const draggedId = CS.state.draggingSnippetId || e.dataTransfer.getData('text/plain');
        if (!draggedId) return;
        const targetGroup = group.name;
        await CS.snippetsFolders.moveSnippetToFolder(draggedId, targetGroup);
      });

      const searching = CS.snippetsHelpers.isSearchActive();
      const subfolders = searching ? [] : group.items.filter(s => s.type === 'subfolder');
      const unassigned = group.items.filter(
        s => s.type !== 'subfolder' && (searching || !s.subfolder)
      );

      for (const s of unassigned) {
        items.appendChild(buildSnippetCard(s));
      }

      for (const sub of subfolders) {
        items.appendChild(buildSubfolderHeader(sub));
        const isCollapsed = CS.state.collapsedSubfolders.has(sub.title);
        if (!isCollapsed) {
          const subItems = group.items.filter(
            s => s.type !== 'subfolder' && s.subfolder === sub.title
          );
          if (subItems.length > 0) {
            const subContainer = el('div', 'cs-subfolder-items');
            for (const s of subItems) subContainer.appendChild(buildSnippetCard(s));
            items.appendChild(subContainer);
          }
        }
      }

      wrap.appendChild(headerBtn);
      wrap.appendChild(items);
      frag.appendChild(wrap);
    }
    listEl.appendChild(frag);
  }

  function renderSnippets() {
    CS.snippetsFolders.updateLeftActionBtn();
    CS.snippetsFolders.updateFolderInputState(); // Sync input state with drilledFolder on every render
    if (CS.state.settings.layout === 'grid') renderGridView();
    else renderListView();
    CS.snippetsState.setMovedSnippetId(null);
    CS.snippetsState.setMovedSubfolderId(null);
  }

  function renderGridView() {
    const { el, makeFolderIcon } = CS.dom;
    const listEl = CS.ui.listEl;
    if (!listEl) return;
    listEl.innerHTML = '';
    const snippets = CS.snippetsHelpers.getFilteredSnippets();
    const groups = CS.snippetsHelpers.groupByFolder(snippets);

    if (CS.state.drilledFolder !== null) {
      const group = groups.find(g => g.name === CS.state.drilledFolder);
      if (!group) {
        const searching = CS.snippetsHelpers.isSearchActive();
        CS.state.drilledFolder = null;
        if (CS.ui.folderInput && (!searching || !CS.state.editingSnippetId)) {
          CS.ui.folderInput.value = '';
        }
        if (!searching && CS.state.editingSnippetId) CS.snippetsEdit.cancelEdit();
        CS.snippetsFolders.updateFolderInputState();
        return renderGridView();
      }
      const drillHeader = el('div', 'cs-drill-header');

      const backBtn = el('button', 'cs-back-btn', CS.i18n.t('btn_back'));
      backBtn.type = 'button';
      backBtn.addEventListener('click', () => {
        CS.state.drilledFolder = null;
        if (CS.state.editingSnippetId) CS.snippetsEdit.cancelEdit();
        if (CS.ui.folderInput) CS.ui.folderInput.value = '';
        CS.snippetsFolders.updateFolderInputState();
        renderSnippets();
      });
      drillHeader.appendChild(backBtn);

      const titleSpan = el('span', 'cs-drill-title', group.name);
      drillHeader.appendChild(titleSpan);

      const countSpan = el(
        'span',
        'cs-drill-count',
        group.subfolders > 0
          ? `${group.snippetCount} · ${group.subfolders}sf`
          : String(group.snippetCount)
      );
      drillHeader.appendChild(countSpan);

      // Density toggle: cycle expanded -> compact -> minimum -> expanded
      const densityLabels = {
        expanded: 'btn_compact',
        compact: 'btn_minimum',
        minimum: 'btn_expand',
      };
      const densityBtn = el(
        'button',
        'cs-back-btn',
        CS.i18n.t(densityLabels[CS.snippetsState.currentDensity()])
      );
      densityBtn.type = 'button';
      densityBtn.style.marginLeft = '8px';
      densityBtn.style.fontSize = 'var(--cs-fs-xs)';
      densityBtn.addEventListener('click', () => {
        const order = CS.snippetsState.DENSITIES;
        const cur = CS.snippetsState.currentDensity();
        const next = order[(order.indexOf(cur) + 1) % order.length];
        CS.state.settings.density = next;
        CS.storage.persistSettings();
        renderSnippets();
      });
      drillHeader.appendChild(densityBtn);

      // Context menu toggle button
      const ctxBtn = el('button', 'cs-back-btn cs-ctx-btn', '...');
      ctxBtn.type = 'button';
      ctxBtn.addEventListener('click', e => {
        e.stopPropagation();
        const rect = ctxBtn.getBoundingClientRect();
        if (CS.ui && CS.ui.contextMenu) {
          CS.ui.contextMenu.show('folder', group.name, rect.left, rect.bottom + 4);
        }
      });
      drillHeader.appendChild(ctxBtn);

      // NEW: Allow right-clicking anywhere on the header
      CS.snippetsFolders.bindFolderContextMenu(drillHeader, group.name);

      const panel = listEl.parentElement;
      if (panel) {
        const stale = panel.querySelector('.cs-drill-header');
        if (stale) stale.remove();
        panel.insertBefore(drillHeader, listEl);
      } else {
        listEl.appendChild(drillHeader);
      }
      const itemsContainer = el('div', 'cs-drill-items');
      const d = CS.snippetsState.currentDensity();
      if (d === 'compact') itemsContainer.classList.add('cs-compact');
      else if (d === 'minimum') {
        itemsContainer.classList.add('cs-compact', 'cs-minimum');
      }

      // 1. Root Drop Zone Logic (to drag OUT of a subfolder)
      itemsContainer.addEventListener('dragover', e => {
        e.preventDefault();
        // #advisory: stop propagation so the listEl stepped auto-scroll doesn't
        // double-fire with the rAF edge loop over gaps between cards.
        e.stopPropagation();
        e.dataTransfer.dropEffect = 'move';
        if (e.target === itemsContainer) itemsContainer.classList.add('cs-drag-over');
      });
      itemsContainer.addEventListener('dragleave', e => {
        if (!itemsContainer.contains(e.relatedTarget))
          itemsContainer.classList.remove('cs-drag-over');
      });
      itemsContainer.addEventListener('drop', async e => {
        e.preventDefault();
        e.stopPropagation();
        itemsContainer.classList.remove('cs-drag-over');
        CS.snippetsState.stopEdgeScroll();
        const draggedId = CS.state.draggingSnippetId || e.dataTransfer.getData('text/plain');
        if (!draggedId) return;
        const targetGroup = group.name;
        await CS.snippetsFolders.moveSnippetToFolder(draggedId, targetGroup);
      });

      const searching = CS.snippetsHelpers.isSearchActive();
      const subfolders = searching ? [] : group.items.filter(s => s.type === 'subfolder');
      const unassigned = group.items.filter(
        s => s.type !== 'subfolder' && (searching || !s.subfolder)
      );

      // 2. Render unassigned snippets (Minimum density hides them behind a count)
      if (CS.snippetsState.currentDensity() === 'minimum') {
        if (unassigned.length > 0) {
          const hint = el('p', 'cs-loose-hint');
          hint.textContent =
            CS.i18n && CS.i18n.t
              ? CS.i18n.t('loose_snippets_hint', { count: unassigned.length })
              : '+' + unassigned.length + ' loose snippets';
          itemsContainer.appendChild(hint);
        }
      } else {
        for (const s of unassigned) {
          itemsContainer.appendChild(buildSnippetCard(s));
        }
      }

      // 3. Render subfolder boxes
      for (let i = 0; i < subfolders.length; i++) {
        const sub = subfolders[i];
        const box = el('div', 'cs-subfolder-box');

        // Box Drop Zone Logic (to drag INTO a subfolder with a snippet).
        box.addEventListener('dragover', e => {
          e.preventDefault();
          e.stopPropagation();
          e.dataTransfer.dropEffect = 'move';
          box.classList.add('cs-drag-over');
        });
        box.addEventListener('dragleave', e => {
          if (!box.contains(e.relatedTarget)) box.classList.remove('cs-drag-over');
        });
        box.addEventListener('drop', async e => {
          e.preventDefault();
          e.stopPropagation();
          box.classList.remove('cs-drag-over');

          const draggedId = CS.state.draggingSnippetId || e.dataTransfer.getData('text/plain');
          if (!draggedId) return;
          const subId = sub.id;

          try {
            const outcome = await CS.snippetsState.enqueueWrite(async () => {
              const snippets = await CS.storage.getSnippets();
              const target = snippets.find(s => s.id === subId && s.type === 'subfolder');
              const dragged = snippets.find(s => s.id === draggedId);
              if (!target || !dragged || dragged.type === 'subfolder') return { moved: false };
              const tFolder = target.folder || '';
              const tTitle = target.title || '';
              if ((dragged.folder || '') === tFolder && dragged.subfolder === tTitle) {
                return { moved: false };
              }
              const list = snippets.filter(
                s =>
                  s.id !== draggedId &&
                  s.type !== 'subfolder' &&
                  (s.folder || '') === tFolder &&
                  s.subfolder === tTitle
              );
              const maxOrder = Math.max(0, ...list.map(s => s.sortOrder || 0));
              dragged.sortOrder = maxOrder + 1;
              dragged.subfolder = tTitle;
              dragged.folder = tFolder;
              await CS.storage.saveSnippets(snippets);
              return { moved: true, title: tTitle };
            });
            if (!outcome.moved) return;
            CS.state.sortMode = 'manual';
            const loaded = await CS.snippetsPersistence.load();
            if (loaded !== null) {
              CS.toast.showToast(CS.i18n.t('toast_moved', { folder: outcome.title }));
            }
          } catch (err) {
            CS.recordError('move-subfolder', err);
            if (!(err && err.csStorageToastShown))
              CS.toast.showToast(CS.i18n.t('err_save'), 'error');
          }
        });

        box.appendChild(buildSubfolderHeader(sub));

        const isCollapsed = CS.state.collapsedSubfolders.has(sub.title);
        if (!isCollapsed) {
          const density = CS.snippetsState.currentDensity();
          // Minimum density: only render header, no child snippet cards
          if (density !== 'minimum') {
            const subItems = group.items.filter(
              s => s.type !== 'subfolder' && s.subfolder === sub.title
            );
            if (subItems.length > 0) {
              const subContainer = el('div', 'cs-subfolder-items');
              for (const s of subItems) subContainer.appendChild(buildSnippetCard(s));
              box.appendChild(subContainer);
            }
          }
        }

        itemsContainer.appendChild(box);
      }

      if (group.items.length === 0) {
        itemsContainer.appendChild(el('p', 'cs-empty', CS.i18n.t('empty_folder')));
      }

      listEl.appendChild(itemsContainer);
      return;
    }

    const _panel = listEl.parentElement;
    if (_panel) {
      const _stale = _panel.querySelector('.cs-drill-header');
      if (_stale) _stale.remove();
    }

    if (groups.length === 0) {
      listEl.appendChild(el('p', 'cs-empty', CS.i18n.t('empty_no_snippets')));
      return;
    }

    const grid = el('div', 'cs-folder-grid');
    for (const group of groups) {
      const tile = el('button', 'cs-folder-tile');
      tile.type = 'button';
      tile.appendChild(makeFolderIcon());
      const nameDiv = el('div', 'cs-folder-tile-name', group.name);
      tile.appendChild(nameDiv);
      tile.appendChild(
        el(
          'div',
          'cs-folder-tile-count',
          group.subfolders > 0
            ? `${group.snippetCount} · ${group.subfolders}sf`
            : String(group.snippetCount)
        )
      );

      CS.snippetsFolders.bindFolderContextMenu(tile, group.name);
      bindFolderDragDrop(tile, group.name);

      tile.addEventListener('click', e => {
        if (e.target.tagName === 'INPUT') return;
        CS.state.drilledFolder = group.name;
        if (CS.state.editingSnippetId) CS.snippetsEdit.cancelEdit();
        renderSnippets();
      });
      grid.appendChild(tile);
    }
    listEl.appendChild(grid);
  }

  CS.snippetsView = {
    timeAgo,
    renameSubfolder,
    deleteSubfolder,
    buildSubfolderHeader,
    buildSnippetCard,
    bindFolderDragDrop,
    renderFolderList,
    renderListView,
    renderSnippets,
    renderGridView,
  };
})();

(() => {
  'use strict';
  const CS = globalThis.CleanShelf;
  if (!CS || CS.aborted) return;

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
   * @typedef {Object} CleanShelfFolderGroup
   * @property {string} name
   * @property {CleanShelfSnippet[]} items
   * @property {number} subfolders
   * @property {number} snippetCount
   */

  /**
   * @typedef {Object} CleanShelfSnippetsModule
   * @property {(snippets: CleanShelfSnippet[]) => CleanShelfFolderGroup[]} groupByFolder
   * @property {(snippets: CleanShelfSnippet[]) => void} renderFolderList
   * @property {(snippet: CleanShelfSnippet) => HTMLDivElement} buildSnippetCard
   * @property {() => void} renderListView
   * @property {() => void} renderGridView
   * @property {() => void} renderSnippets
   * @property {() => Promise<CleanShelfSnippet[]>} load
   * @property {() => Promise<boolean>} handleSave
   * @property {(snippet: CleanShelfSnippet) => void} startEdit
   * @property {() => void} cancelEdit
   * @property {(id: string) => Promise<void>} deleteSnippet
   * @property {() => boolean} hasEditChanges
   * @property {(oldName: string) => void} startRenameFolder
   * @property {(folderName: string) => Promise<void>} deleteFolder
   * @property {() => void} updateFolderInputState
   * @property {() => Promise<void>} createNewFolder
   * @property {(folderName: string) => Promise<void>} insertSubfolder
   * @property {() => void} updateLeftActionBtn
   * @property {(baseTitle: string, folder: string, snippets: CleanShelfSnippet[]) => string} getUniqueTitle
   */

  // timeAgo/renameSubfolder/deleteSubfolder/buildSubfolderHeader/buildSnippetCard/bindFolderDragDrop/renderFolderList/renderListView moved overlay-snippets-view.js (slices 3A.6a/3A.6b); reach via CS.snippetsView.*

  // renderListView() moved overlay-snippets-view.js (slice 3A.6b); reach via CS.snippets.renderListView()

  // renderGridView() moved overlay-snippets-view.js (slice 3A.6b); reach via CS.snippets.renderGridView()

  // renderSnippets() moved overlay-snippets-view.js (slice 3A.6b); reach via CS.snippets.renderSnippets()
  // load() moved to overlay-snippets-persistence.js (slice 3A.3); reach via CS.snippetsPersistence.load()

  // handleSave() moved to overlay-snippets-persistence.js (slice 3A.3); reach via CS.snippetsPersistence.handleSave()

  /** @type {CleanShelfSnippetsModule} */
  const snippets = {
    groupByFolder: (...args) => CS.snippetsHelpers.groupByFolder(...args),
    renderFolderList: (...args) => CS.snippetsView.renderFolderList(...args),
    buildSnippetCard: (...args) => CS.snippetsView.buildSnippetCard(...args),
    renderListView: (...args) => CS.snippetsView.renderListView(...args),
    renderGridView: (...args) => CS.snippetsView.renderGridView(...args),
    renderSnippets: (...args) => CS.snippetsView.renderSnippets(...args),
    load: (...args) => CS.snippetsPersistence.load(...args),
    handleSave: (...args) => CS.snippetsPersistence.handleSave(...args),
    startEdit: (...args) => CS.snippetsEdit.startEdit(...args),
    cancelEdit: (...args) => CS.snippetsEdit.cancelEdit(...args),
    deleteSnippet: (...args) => CS.snippetsEdit.deleteSnippet(...args),
    hasEditChanges: (...args) => CS.snippetsEdit.hasEditChanges(...args),
    startRenameFolder: (...args) => CS.snippetsFolders.startRenameFolder(...args),
    deleteFolder: (...args) => CS.snippetsFolders.deleteFolder(...args),
    updateFolderInputState: (...args) => CS.snippetsFolders.updateFolderInputState(...args),
    createNewFolder: (...args) => CS.snippetsFolders.createNewFolder(...args),
    insertSubfolder: (...args) => CS.snippetsFolders.insertSubfolder(...args),
    updateLeftActionBtn: (...args) => CS.snippetsFolders.updateLeftActionBtn(...args),
    getUniqueTitle: (...args) => CS.snippetsHelpers.getUniqueTitle(...args),
  };
  CS.snippets = snippets;
})();

(() => {
  'use strict';
  const CS = globalThis.CleanShelf;
  if (!CS || CS.aborted) return;

  /**
   * @typedef {Object} CleanShelfOptionsModule
   * @property {(onBack: () => void) => {view: HTMLDivElement, backBtn: HTMLButtonElement, fileInput: HTMLInputElement}} buildOptionsView
   * @property {() => void} syncOptionRadios
   * @property {() => void} applySettingsToDom
   * @property {(layout: "grid"|"list") => void} setLayout
   * @property {(theme: CleanShelfSettings["theme"]) => void} setTheme
   * @property {(contrast: "normal"|"high") => void} setContrast
   * @property {(size: "sm"|"md"|"lg") => void} setFontSize
   * @property {(rate: "fast"|"relaxed") => void} setDraftRate
   * @property {(lang: "en"|"tr") => void} setLanguage
   */

  const radioGroups = {};

  function buildRadioGroup(titleKey, title, name, options) {
    const { el } = CS.dom;
    const group = el('div', 'cs-options-group');
    const titleLabel = el('label', 'cs-label', title);
    if (titleKey) titleLabel.setAttribute('data-i18n', titleKey);
    group.appendChild(titleLabel);
    const inputs = {};
    for (const opt of options) {
      const wrap = el('label', 'cs-option-radio');
      const input = document.createElement('input');
      input.type = 'radio';
      input.name = name;
      input.value = opt.value;
      input.addEventListener('change', () => {
        if (input.checked) opt.onSelect(opt.value);
      });
      wrap.appendChild(input);
      const span = el('span', null, opt.label);
      if (opt.i18nKey) span.setAttribute('data-i18n', opt.i18nKey);
      wrap.appendChild(span);
      group.appendChild(wrap);
      inputs[opt.value] = input;
    }
    return { group, inputs };
  }

  function buildOptionsView(onBack) {
    const { el } = CS.dom;
    const view = el('div', 'cs-options-view');
    view.dataset.view = 'options';
    view.hidden = true;

    const header = el('div', 'cs-options-header');
    const backBtn = el('button', 'cs-back-btn', '← Back');
    backBtn.type = 'button';
    backBtn.setAttribute('data-i18n', 'btn_back');
    backBtn.addEventListener('click', onBack);
    header.appendChild(backBtn);
    const titleEl = el('h2', 'cs-options-title', 'Options');
    titleEl.setAttribute('data-i18n', 'opt_title');
    header.appendChild(titleEl);
    view.appendChild(header);

    const body = el('div', 'cs-options-body');
    const colLeft = el('div', 'cs-options-col');
    const colRight = el('div', 'cs-options-col');

    radioGroups.layout = buildRadioGroup('opt_layout', 'Layout', 'cs-layout', [
      {
        value: 'grid',
        label: 'Folder grid (icons, 3 columns)',
        i18nKey: 'opt_grid',
        onSelect: setLayout,
      },
      {
        value: 'list',
        label: 'List (grouped by folder)',
        i18nKey: 'opt_list',
        onSelect: setLayout,
      },
    ]);
    colLeft.appendChild(radioGroups.layout.group);

    radioGroups.theme = buildRadioGroup('opt_theme', 'Color scheme', 'cs-theme', [
      { value: 'dark', label: 'Dark', i18nKey: 'opt_dark', onSelect: setTheme },
      { value: 'light', label: 'Light', i18nKey: 'opt_light', onSelect: setTheme },
      { value: 'dracula', label: 'Dracula', i18nKey: 'opt_dracula', onSelect: setTheme },
      { value: 'nord', label: 'Nord', i18nKey: 'opt_nord', onSelect: setTheme },
      { value: 'sepia', label: 'Sepia', i18nKey: 'opt_sepia', onSelect: setTheme },
      { value: 'dark-sepia', label: 'Dark Sepia', i18nKey: 'opt_dark_sepia', onSelect: setTheme },
    ]);
    colLeft.appendChild(radioGroups.theme.group);

    radioGroups.contrast = buildRadioGroup('opt_contrast', 'Contrast', 'cs-contrast', [
      { value: 'normal', label: 'Normal', i18nKey: 'opt_normal', onSelect: setContrast },
      { value: 'high', label: 'High', i18nKey: 'opt_high', onSelect: setContrast },
    ]);
    colLeft.appendChild(radioGroups.contrast.group);

    radioGroups.fontSize = buildRadioGroup('opt_font_size', 'Font size', 'cs-fontsize', [
      { value: 'sm', label: 'Small', i18nKey: 'opt_sm', onSelect: setFontSize },
      { value: 'md', label: 'Medium', i18nKey: 'opt_md', onSelect: setFontSize },
      { value: 'lg', label: 'Large', i18nKey: 'opt_lg', onSelect: setFontSize },
    ]);
    colLeft.appendChild(radioGroups.fontSize.group);

    // Language and Draft Save Rate moved to right column (Data section)
    radioGroups.draftRate = buildRadioGroup('opt_draft_rate', 'Draft Save Rate', 'cs-draftrate', [
      {
        value: 'fast',
        label: 'Fast (400ms after typing stops)',
        i18nKey: 'opt_fast',
        onSelect: setDraftRate,
      },
      {
        value: 'relaxed',
        label: 'Relaxed (2 seconds after typing stops)',
        i18nKey: 'opt_relaxed',
        onSelect: setDraftRate,
      },
    ]);
    radioGroups.language = buildRadioGroup('opt_language', 'Language', 'cs-language', [
      { value: 'en', label: 'English', i18nKey: 'opt_english', onSelect: setLanguage },
      { value: 'tr', label: 'Turkish', i18nKey: 'opt_turkish', onSelect: setLanguage },
    ]);

    // Data Group (Right Column)
    const dataGroup = el('div', 'cs-options-group');
    const dataLabel = el('label', 'cs-label', 'Data');
    dataLabel.setAttribute('data-i18n', 'opt_data');
    dataGroup.appendChild(dataLabel);

    const exportBtn = el('button', 'cs-btn cs-option-action', 'Export JSON');
    exportBtn.type = 'button';
    exportBtn.setAttribute('data-i18n', 'opt_export');
    exportBtn.addEventListener('click', () => CS.exportImport.exportSnippets());

    const importReplaceBtn = el('button', 'cs-btn cs-option-action', 'Import (Replace)');
    importReplaceBtn.type = 'button';
    importReplaceBtn.setAttribute('data-i18n', 'opt_import_replace');

    const importMergeBtn = el(
      'button',
      'cs-btn cs-option-action cs-option-secondary',
      'Import (Merge)'
    );
    importMergeBtn.type = 'button';
    importMergeBtn.setAttribute('data-i18n', 'opt_import_merge');

    const fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.accept = '.json,application/json';
    fileInput.className = 'cs-hidden';

    importReplaceBtn.addEventListener('click', () => {
      fileInput.dataset.mode = 'replace';
      fileInput.click();
    });
    importMergeBtn.addEventListener('click', () => {
      fileInput.dataset.mode = 'merge';
      fileInput.click();
    });

    fileInput.addEventListener('change', () => {
      const file = fileInput.files && fileInput.files[0];
      if (file) CS.exportImport.importFromFile(file, fileInput.dataset.mode);
      fileInput.value = '';
    });

    dataGroup.appendChild(exportBtn);
    dataGroup.appendChild(importReplaceBtn);
    dataGroup.appendChild(importMergeBtn);
    dataGroup.appendChild(fileInput);
    const dataHint = el(
      'p',
      'cs-options-hint',
      'Export downloads stored snippets and folders. Replace overwrites all current snippets and folders with the file. Merge overwrites matching IDs and keeps other items.'
    );
    dataHint.setAttribute('data-i18n', 'opt_data_hint');
    dataGroup.appendChild(dataHint);
    colRight.appendChild(dataGroup);

    // Language (right column - own island rectangle)
    colRight.appendChild(radioGroups.language.group);

    // Draft Save Rate (right column - own island rectangle)
    colRight.appendChild(radioGroups.draftRate.group);

    // Tips section (right column)
    const tipsGroup = el('div', 'cs-options-group');
    const tipsLabel = el('label', 'cs-label', 'Tips');
    tipsLabel.setAttribute('data-i18n', 'tip_title');
    tipsGroup.appendChild(tipsLabel);
    const allTipsBtn = el('button', 'cs-btn cs-option-action', 'All tips');
    allTipsBtn.type = 'button';
    allTipsBtn.setAttribute('data-i18n', 'btn_all_tips');
    allTipsBtn.setAttribute('data-role', 'all-tips');
    tipsGroup.appendChild(allTipsBtn);
    colRight.appendChild(tipsGroup);

    body.appendChild(colLeft);
    body.appendChild(colRight);
    view.appendChild(body);
    return { view, backBtn, fileInput };
  }

  function syncOptionRadios() {
    const s = CS.state.settings;
    if (radioGroups.layout) {
      radioGroups.layout.inputs.grid.checked = s.layout === 'grid';
      radioGroups.layout.inputs.list.checked = s.layout === 'list';
    }
    if (radioGroups.theme) {
      for (const k of ['dark', 'light', 'dracula', 'nord', 'sepia', 'dark-sepia']) {
        radioGroups.theme.inputs[k].checked = s.theme === k;
      }
    }
    if (radioGroups.contrast) {
      radioGroups.contrast.inputs.normal.checked = s.contrast === 'normal';
      radioGroups.contrast.inputs.high.checked = s.contrast === 'high';
    }
    if (radioGroups.fontSize) {
      radioGroups.fontSize.inputs.sm.checked = s.fontSize === 'sm';
      radioGroups.fontSize.inputs.md.checked = s.fontSize === 'md';
      radioGroups.fontSize.inputs.lg.checked = s.fontSize === 'lg';
    }
    if (radioGroups.draftRate) {
      radioGroups.draftRate.inputs.fast.checked = s.draftRate === 'fast';
      radioGroups.draftRate.inputs.relaxed.checked = s.draftRate === 'relaxed';
    }
    if (radioGroups.language) {
      radioGroups.language.inputs.en.checked = s.language === 'en';
      radioGroups.language.inputs.tr.checked = s.language === 'tr';
    }
  }

  function applySettingsToDom() {
    const host = CS.ui && CS.ui.host;
    if (!host) return;
    host.dataset.theme = CS.state.settings.theme;
    host.dataset.contrast = CS.state.settings.contrast;
    host.dataset.size = CS.state.settings.fontSize;
  }

  function setLanguage(lang) {
    if (lang !== 'en' && lang !== 'tr') return;
    if (CS.state.settings.language === lang) return;
    CS.state.settings.language = lang;
    CS.storage.persistSettings();
    if (CS.i18n && typeof CS.i18n.applyTranslations === 'function') {
      try {
        CS.i18n.applyTranslations();
      } catch (err) {
        CS.recordError('i18n', err);
      }
    }
  }

  function setDraftRate(rate) {
    if (rate !== 'fast' && rate !== 'relaxed') return;
    if (CS.state.settings.draftRate === rate) return;
    CS.state.settings.draftRate = rate;
    CS.storage.persistSettings();
  }

  function setLayout(layout) {
    if (layout !== 'grid' && layout !== 'list') return;
    if (CS.state.settings.layout === layout) return;
    const wasDrilled = CS.state.drilledFolder !== null;
    CS.state.settings.layout = layout;
    CS.state.drilledFolder = null;
    if (wasDrilled && !CS.state.editingSnippetId && CS.ui && CS.ui.folderInput)
      CS.ui.folderInput.value = '';
    CS.snippets.renderSnippets();
    CS.storage.persistSettings();
  }

  function setTheme(theme) {
    const validThemes = ['dark', 'light', 'dracula', 'nord', 'sepia', 'dark-sepia'];
    if (!validThemes.includes(theme)) return;
    if (CS.state.settings.theme === theme) return;
    CS.state.settings.theme = theme;
    applySettingsToDom();
    CS.storage.persistSettings();
  }

  function setContrast(contrast) {
    if (contrast !== 'normal' && contrast !== 'high') return;
    if (CS.state.settings.contrast === contrast) return;
    CS.state.settings.contrast = contrast;
    applySettingsToDom();
    CS.storage.persistSettings();
  }

  function setFontSize(size) {
    if (size !== 'sm' && size !== 'md' && size !== 'lg') return;
    if (CS.state.settings.fontSize === size) return;
    CS.state.settings.fontSize = size;
    applySettingsToDom();
    CS.storage.persistSettings();
  }

  /** @type {CleanShelfOptionsModule} */
  const options = {
    buildOptionsView,
    syncOptionRadios,
    applySettingsToDom,
    setLayout,
    setTheme,
    setContrast,
    setFontSize,
    setDraftRate,
    setLanguage,
  };
  CS.options = options;
})();

(() => {
  'use strict';
  const CS = globalThis.CleanShelf;
  if (!CS || CS.aborted) return;

  /**
   * @typedef {Object} CleanShelfDebugModule
   * @property {() => {panel: HTMLDivElement, lastErrorEl: HTMLSpanElement, runBtn: HTMLButtonElement, stepsEl: HTMLUListElement}} buildDebugPanel
   * @property {() => Promise<void>} runChecks
   * @property {Array<{name: string, fn: () => Promise<unknown>|unknown}>} checks
   */

  /**
   * @param {string} k
   * @param {Record<string, string|number>} [p]
   * @returns {string}
   */
  const _t = (k, p) => (CS.i18n && typeof CS.i18n.t === 'function' ? CS.i18n.t(k, p) : k);

  /** @type {Array<{name: string, fn: () => Promise<unknown>|unknown}>} */
  const checks = [
    {
      name: 'check_storage_api',
      fn: () => {
        if (!chrome || !chrome.storage || !chrome.storage.local) {
          throw new Error('chrome.storage.local unavailable');
        }
      },
    },
    {
      name: 'check_storage_round',
      fn: async () => {
        const k = '__cleanshelf_check__';
        const v = Date.now();
        await chrome.storage.local.set({ [k]: v });
        const out = await chrome.storage.local.get(k);
        await chrome.storage.local.remove(k);
        if (out[k] !== v) throw new Error('read-back mismatch');
      },
    },
    {
      name: 'check_snippets',
      fn: async () => {
        const list = await CS.storage.getSnippets();
        if (!Array.isArray(list)) throw new Error('not an array');
        return `${list.length} items`;
      },
    },
    {
      name: 'check_folders',
      fn: async () => {
        const list = await CS.storage.getFolders();
        if (!Array.isArray(list)) throw new Error('not an array');
        return `${list.length} folders`;
      },
    },
    {
      name: 'check_settings',
      fn: async () => {
        const s = await CS.storage.getSettings();
        if (!['grid', 'list'].includes(s.layout)) throw new Error('layout: ' + s.layout);
        if (!['dark', 'light', 'dracula', 'nord', 'sepia', 'dark-sepia'].includes(s.theme))
          throw new Error('theme: ' + s.theme);
        if (!['normal', 'high'].includes(s.contrast)) throw new Error('contrast: ' + s.contrast);
        if (!['sm', 'md', 'lg'].includes(s.fontSize)) throw new Error('fontSize: ' + s.fontSize);
        if (!['fast', 'relaxed'].includes(s.draftRate))
          throw new Error('draftRate: ' + s.draftRate);
        if (!['en', 'tr'].includes(s.language)) throw new Error('language: ' + s.language);
        return `${s.layout}/${s.theme}/${s.contrast}/${s.fontSize}/${s.draftRate}/${s.language}`;
      },
    },
    {
      name: 'check_draft',
      fn: async () => {
        const k = '__cleanshelf_draft_check__';
        const v = { title: 't', folder: 'f', content: 'c', updatedAt: 1 };
        await chrome.storage.local.set({ [k]: v });
        const out = await chrome.storage.local.get(k);
        await chrome.storage.local.remove(k);
        if (!out[k] || out[k].title !== 't') throw new Error('draft round-trip failed');
      },
    },
    {
      name: 'check_clipboard',
      fn: () => {
        if (!navigator.clipboard || !navigator.clipboard.writeText) {
          throw new Error('navigator.clipboard.writeText missing');
        }
      },
    },
    {
      name: 'check_crypto',
      fn: () => {
        if (typeof crypto.randomUUID !== 'function') {
          throw new Error('crypto.randomUUID missing');
        }
      },
    },
    {
      name: 'check_dom',
      fn: () => {
        const ui = CS.ui || {};
        const missing = [];
        if (!ui.titleInput) missing.push('title');
        if (!ui.folderInput) missing.push('folder');
        if (!ui.contentInput) missing.push('content');
        if (!ui.saveBtn) missing.push('save');
        if (!ui.listEl) missing.push('list');
        if (!ui.mainView) missing.push('mainView');
        if (!ui.options || !ui.options.view) missing.push('optionsView');
        if (!ui.options || !ui.options.fileInput) missing.push('fileInput');
        if (!ui.btnGear) missing.push('gear');
        if (!ui.draftIndicator) missing.push('draftIndicator');
        if (!ui.toast) missing.push('toast');
        if (missing.length) throw new Error('missing: ' + missing.join(', '));
      },
    },
    {
      name: 'check_modules',
      fn: () => {
        if (!CS.snippets || typeof CS.snippets.renderSnippets !== 'function')
          throw new Error('snippets.renderSnippets');
        if (!CS.options || typeof CS.options.applySettingsToDom !== 'function')
          throw new Error('options.applySettingsToDom');
        if (!CS.exportImport || typeof CS.exportImport.exportSnippets !== 'function')
          throw new Error('exportImport.exportSnippets');
        if (!CS.drafts || typeof CS.drafts.persistDraft !== 'function')
          throw new Error('drafts.persistDraft');
      },
    },
  ];

  function renderCheckRow(check) {
    const { el } = CS.dom;
    const li = el('li', 'cs-debug-step');
    const status = el('span', 'cs-debug-step-status');
    const name = el('span', 'cs-debug-step-name', _t(check.name));
    name.setAttribute('data-i18n', check.name);
    const detail = el('span', 'cs-debug-step-detail');
    li.appendChild(status);
    li.appendChild(name);
    li.appendChild(detail);
    return { li, status, detail };
  }

  function buildDebugPanel() {
    const { el } = CS.dom;
    const panel = el('div', 'cs-debug-panel');
    panel.hidden = true;

    const lastErrorRow = el('div', 'cs-debug-row');
    const lastErrorLabel = el('span', 'cs-debug-key', _t('debug_last_error'));
    lastErrorLabel.setAttribute('data-i18n', 'debug_last_error');
    lastErrorRow.appendChild(lastErrorLabel);
    const lastErrorEl = el('span', 'cs-debug-val', 'none');
    lastErrorRow.appendChild(lastErrorEl);
    panel.appendChild(lastErrorRow);

    const checkRow = el('div', 'cs-debug-row');
    const checkLabel = el('span', 'cs-debug-key', _t('debug_checkup'));
    checkLabel.setAttribute('data-i18n', 'debug_checkup');
    checkRow.appendChild(checkLabel);
    const runBtn = el('button', 'cs-debug-btn', _t('debug_run'));
    runBtn.setAttribute('data-i18n', 'debug_run');
    runBtn.type = 'button';
    runBtn.addEventListener('click', () => runChecks());
    checkRow.appendChild(runBtn);
    panel.appendChild(checkRow);

    const stepsEl = el('ul', 'cs-debug-steps');
    panel.appendChild(stepsEl);

    return { panel, lastErrorEl, runBtn, stepsEl };
  }

  async function runChecks() {
    const dbg = CS.ui && CS.ui.debug;
    if (!dbg) return;
    const { stepsEl, runBtn } = dbg;
    stepsEl.innerHTML = '';
    runBtn.disabled = true;

    const rows = checks.map(c => {
      const row = renderCheckRow(c);
      row.li.classList.add('cs-debug-step-run');
      row.status.textContent = _t('debug_run_step');
      stepsEl.appendChild(row.li);
      return row;
    });

    let failed = 0;
    for (let i = 0; i < checks.length; i++) {
      const c = checks[i];
      const row = rows[i];
      try {
        const out = await c.fn();
        row.li.classList.remove('cs-debug-step-run');
        row.li.classList.add('cs-debug-step-pass');
        row.status.textContent = _t('debug_pass');
        row.detail.textContent = out || '';
      } catch (err) {
        failed++;
        row.li.classList.remove('cs-debug-step-run');
        row.li.classList.add('cs-debug-step-fail');
        row.status.textContent = _t('debug_fail');
        row.detail.textContent = err && err.message ? err.message : String(err);
      }
    }

    runBtn.disabled = false;
    CS.toast.showToast(
      failed === 0 ? _t('toast_all_passed') : _t('toast_checks_failed', { count: failed }),
      failed === 0 ? 'success' : 'error'
    );
  }

  /** @type {CleanShelfDebugModule} */
  const debug = { buildDebugPanel, runChecks, checks };
  CS.debug = debug;
})();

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

/** Refactor slice 3B.1a (insert-only): UI construction split out overlay-index.js. Inert at load: exports CS.uiBuild.build only; overlay-index.js calls it CS.state/CS.ui init (pass 1c). Body ranges copied verbatim; nothing else runs at load. */
(() => {
  'use strict';
  const CS = globalThis.CleanShelf;
  if (!CS || CS.aborted) return;
  const { HOST_ID } = CS.constants;
  const { el, makeGearIcon, makeDraftIcons } = CS.dom;

  function build(showMain) {
    CS.uiState = {};

    // --- PAGE SCROLL LOCK (save originals once) ---
    const docEl = document.documentElement;
    const bodyEl = document.body;
    const hadDocOverflow = docEl.style.overflow;
    const hadBodyOverflow = bodyEl.style.overflow;
    CS.uiState.savedOverflow = { doc: hadDocOverflow, body: hadBodyOverflow };
    docEl.style.overflow = 'hidden';
    bodyEl.style.overflow = 'hidden';

    const host = document.createElement('div');
    host.id = HOST_ID;
    host.style.cssText = 'all:initial;position:fixed;inset:0;z-index:2147483647;display:block;';
    document.documentElement.appendChild(host);
    CS.ui.host = host;

    const shadow = host.attachShadow({ mode: 'closed' });
    CS.styles.applyStyles(shadow);
    CS.ui.shadow = shadow;

    const backdrop = el('div', 'cs-backdrop');
    const card = el('div', 'cs-card');
    backdrop.appendChild(card);
    shadow.appendChild(backdrop);
    CS.ui.backdrop = backdrop;
    CS.ui.card = card;

    // --- Block mouse clicks from leaking to webpage ---
    card.addEventListener('pointerdown', e => e.stopPropagation());
    card.addEventListener('mousedown', e => e.stopPropagation());
    card.addEventListener('click', e => e.stopPropagation());

    card.addEventListener('contextmenu', e => {
      if (e.target.tagName !== 'INPUT' && e.target.tagName !== 'TEXTAREA') {
        e.preventDefault();
      }
    });

    const toastEl = el('div', 'cs-toast');
    toastEl.hidden = true;
    toastEl.setAttribute('role', 'status');
    toastEl.setAttribute('aria-live', 'polite');
    shadow.appendChild(toastEl);
    CS.ui.toast = toastEl;

    // --- HEADER ---
    const header = el('header', 'cs-header');
    const headerText = el('div', 'cs-header-text');

    const titleEl = el('h1', 'cs-title', 'CleanShelf');
    titleEl.setAttribute('data-i18n', 'app_title');
    headerText.appendChild(titleEl);

    const subtitleEl = el('p', 'cs-preview', '');
    subtitleEl.setAttribute('data-i18n', 'app_subtitle');
    headerText.appendChild(subtitleEl);

    header.appendChild(headerText);
    card.appendChild(header);

    // --- MAIN VIEW ---
    const mainView = el('div', 'cs-view');
    mainView.dataset.view = 'main';
    CS.ui.mainView = mainView;

    const searchRow = el('div', 'cs-search-row');
    const searchInput = el('input', 'cs-input cs-search-input');
    CS.uiState.searchInput = searchInput;
    searchInput.setAttribute('data-i18n-placeholder', 'search_placeholder');
    searchRow.appendChild(searchInput);
    // searchRow is moved into the right panel below so it shares the form column

    const mainLayout = el('div', 'cs-main-layout');

    // --- LEFT PANEL ---
    const leftPanel = el('div', 'cs-left-panel');
    const listSection = el('div', 'cs-section cs-section-list');
    listSection.style.margin = '0';

    const leftHeader = el('div', 'cs-input-header');
    const leftLabel = el('label', 'cs-label', 'Your snippets');
    leftLabel.setAttribute('data-i18n', 'your_snippets');
    leftHeader.appendChild(leftLabel);

    const leftBtnGroup = el('div');
    leftBtnGroup.style.display = 'flex';
    leftBtnGroup.style.gap = '6px';

    const leftActionBtn = el('button', 'cs-debug-toggle', '+ Folder');
    leftActionBtn.type = 'button';
    leftActionBtn.style.padding = '2px 8px';
    leftActionBtn.style.marginTop = '0';
    leftActionBtn.setAttribute('data-i18n', 'btn_folder');
    CS.ui.leftActionBtn = leftActionBtn;

    const leftSubfolderBtn = el('button', 'cs-debug-toggle', '+ Subfolder');
    leftSubfolderBtn.type = 'button';
    leftSubfolderBtn.style.padding = '2px 8px';
    leftSubfolderBtn.style.marginTop = '0';
    leftSubfolderBtn.hidden = true;
    leftSubfolderBtn.setAttribute('data-i18n', 'btn_subfolder');
    CS.ui.leftSubfolderBtn = leftSubfolderBtn;

    leftBtnGroup.appendChild(leftActionBtn);
    leftBtnGroup.appendChild(leftSubfolderBtn);
    leftHeader.appendChild(leftBtnGroup);

    listSection.appendChild(leftHeader);
    const listEl = el('div', 'cs-list');
    listSection.appendChild(listEl);
    leftPanel.appendChild(listSection);
    CS.ui.listEl = listEl;
    CS.ui.leftPanel = leftPanel;
    mainLayout.appendChild(leftPanel);

    // --- Manual scrolling during Drag & Drop ---
    listEl.addEventListener(
      'dragover',
      e => {
        const threshold = 60;
        const rect = listEl.getBoundingClientRect();
        const y = e.clientY - rect.top;
        if (y < threshold) {
          listEl.scrollTop -= 20;
        } else if (y > rect.height - threshold) {
          listEl.scrollTop += 20;
        }
      },
      { passive: true }
    );

    // --- RIGHT PANEL ---
    const rightPanel = el('div', 'cs-right-panel');
    rightPanel.prepend(searchRow);
    const inputHeader = el('div', 'cs-input-header');

    const formLabel = el('label', 'cs-label', 'New snippet');
    formLabel.setAttribute('data-i18n', 'new_snippet');
    CS.ui.formLabel = formLabel;
    inputHeader.appendChild(formLabel);

    const draftIndicator = el('span', 'cs-draft-indicator');
    draftIndicator.dataset.state = 'idle';
    const { dotIcon, checkIcon, errIcon } = makeDraftIcons();
    draftIndicator.appendChild(dotIcon);
    draftIndicator.appendChild(checkIcon);
    draftIndicator.appendChild(errIcon);

    const draftText = el('span', 'cs-draft-text', 'Draft');
    draftText.setAttribute('data-i18n', 'draft_label');
    draftIndicator.appendChild(draftText);
    inputHeader.appendChild(draftIndicator);
    CS.ui.draftIndicator = draftIndicator;
    rightPanel.appendChild(inputHeader);

    const fieldRow = el('div', 'cs-field-row');
    const titleInput = el('input', 'cs-input');
    titleInput.type = 'text';
    titleInput.setAttribute('data-i18n-placeholder', 'title_placeholder');

    const folderInput = el('input', 'cs-input cs-input-folder');
    folderInput.type = 'text';
    folderInput.setAttribute('data-i18n-placeholder', 'folder_placeholder');
    folderInput.setAttribute('list', 'cs-folder-list');

    fieldRow.appendChild(titleInput);
    fieldRow.appendChild(folderInput);

    const folderDatalist = document.createElement('datalist');
    folderDatalist.id = 'cs-folder-list';
    rightPanel.appendChild(fieldRow);
    rightPanel.appendChild(folderDatalist);

    const contentInput = el('textarea', 'cs-textarea');
    contentInput.setAttribute('data-i18n-placeholder', 'content_placeholder');
    rightPanel.appendChild(contentInput);

    const btnRow = el('div', 'cs-btn-row');
    const saveBtn = el('button', 'cs-btn', 'Save');
    saveBtn.type = 'button';
    saveBtn.setAttribute('data-i18n', 'btn_save');
    const cancelEditBtn = el('button', 'cs-btn cs-option-secondary', 'Cancel');
    cancelEditBtn.type = 'button';
    cancelEditBtn.hidden = true;
    cancelEditBtn.setAttribute('data-i18n', 'btn_cancel');

    btnRow.appendChild(saveBtn);
    btnRow.appendChild(cancelEditBtn);
    rightPanel.appendChild(btnRow);

    CS.ui.titleInput = titleInput;
    CS.ui.folderInput = folderInput;
    CS.ui.folderDatalist = folderDatalist;
    CS.ui.contentInput = contentInput;
    CS.ui.saveBtn = saveBtn;
    CS.ui.cancelEditBtn = cancelEditBtn;
    CS.ui.rightPanel = rightPanel;
    mainLayout.appendChild(rightPanel);

    mainView.appendChild(mainLayout);
    card.appendChild(mainView);

    const optionsBuilt = CS.options.buildOptionsView(() => showMain());
    CS.ui.options = optionsBuilt;
    card.appendChild(optionsBuilt.view);

    // --- FOOTER ---
    const footer = el('div', 'cs-footer');
    const footerLeft = el('div');
    footerLeft.style.display = 'flex';
    footerLeft.style.gap = '8px';

    const btnDebug = el('button', 'cs-debug-toggle', 'Debug ▾');
    btnDebug.type = 'button';
    btnDebug.setAttribute('data-i18n', 'btn_debug');

    const btnTips = el('button', 'cs-debug-toggle', '? Tips');
    CS.uiState.btnTips = btnTips;
    btnTips.type = 'button';
    btnTips.setAttribute('data-i18n', 'btn_tips');

    footerLeft.appendChild(btnDebug);
    footerLeft.appendChild(btnTips);

    const footerBackup = el('span', 'cs-footer-backup');
    footerBackup.setAttribute('data-i18n', 'footer_backup');
    footerBackup.style.cssText =
      'display: inline-flex; align-items: center; font-size: var(--cs-fs-2xs); color: var(--cs-text-dim); margin-left: 8px; white-space: nowrap; line-height: 1;';
    footerLeft.appendChild(footerBackup);

    const btnGear = el('button', 'cs-gear');
    btnGear.type = 'button';
    btnGear.setAttribute('aria-label', 'Options');
    btnGear.appendChild(makeGearIcon());

    footer.appendChild(footerLeft);
    footer.appendChild(btnGear);
    card.appendChild(footer);
    CS.ui.footer = footer;
    CS.ui.btnDebug = btnDebug;
    CS.ui.btnGear = btnGear;
  }

  CS.uiBuild = { build };
})();

(() => {
  'use strict';
  const CS = globalThis.CleanShelf;
  if (!CS || CS.aborted) return;
  const { el } = CS.dom;

  function init() {
    // --- TIPS PANEL ---
    const tipsPanel = el('div', 'cs-tips-panel');
    tipsPanel.hidden = true;

    const tipsHeader = el('div', 'cs-tips-header', 'CleanShelf Tips');
    tipsHeader.setAttribute('data-i18n', 'tip_title');
    tipsPanel.appendChild(tipsHeader);

    const tipsList = el('ul', 'cs-tips-list');
    tipsPanel.appendChild(tipsList);
    CS.ui.shadow.appendChild(tipsPanel);
    CS.uiState.tipsPanel = tipsPanel;

    const TIPS_MAIN = ['tip_all_settings', 'tip_rc', 'tip_copy', 'tip_search', 'tip_move'];
    const TIPS_FOLDER = ['tip_all_settings', 'tip_folder_form', 'tip_subfolder', 'tip_rename'];
    const TIPS_ALL = [
      ...new Set([
        ...TIPS_MAIN,
        ...TIPS_FOLDER,
        'tip_backup',
        'tip_local',
        'tip_drag',
        'tip_reorder',
        'tip_drag_sub',
      ]),
    ];
    const TIPS_WARNING_KEYS = new Set(['tip_backup']);
    function resolveTipsContext() {
      return CS.state.drilledFolder !== null ? 'folder' : 'main';
    }

    function tipsListForContext(context) {
      return context === 'folder' ? TIPS_FOLDER : TIPS_MAIN;
    }

    function renderTipsList(keys) {
      tipsList.replaceChildren();
      for (const key of keys) {
        const li = el('li', TIPS_WARNING_KEYS.has(key) ? 'cs-tip cs-tip-warning' : 'cs-tip');
        li.setAttribute('data-i18n-html', key);
        const html = CS.i18n && typeof CS.i18n.t === 'function' ? CS.i18n.t(key) : key;
        li.innerHTML =
          CS.i18n && typeof CS.i18n.sanitizeHtml === 'function' ? CS.i18n.sanitizeHtml(html) : html;
        tipsList.appendChild(li);
      }
    }

    function positionTipsPanel(anchor) {
      const rect = anchor.getBoundingClientRect();
      tipsPanel.style.left = Math.max(16, rect.left - 100) + 'px';
      tipsPanel.style.bottom = window.innerHeight - rect.top + 8 + 'px';
      tipsPanel.style.top = 'auto';
    }

    function showTipsPanel(anchor, keys) {
      renderTipsList(keys);
      tipsPanel.hidden = false;
      positionTipsPanel(anchor);
    }

    function toggleTips(anchor) {
      if (tipsPanel.hidden) {
        showTipsPanel(anchor, tipsListForContext(resolveTipsContext()));
      } else {
        hideTips();
      }
    }

    function showAllTips(anchor) {
      showTipsPanel(anchor, TIPS_ALL);
    }

    function hideTips() {
      tipsPanel.hidden = true;
    }

    CS.uiState.btnTips.addEventListener('click', e => {
      e.stopPropagation();
      CS.ui.tips.toggle(CS.uiState.btnTips);
    });
    // F3B: primary pointer-down outside panel and outside trigger closes
    // tips. Shadow-root capture mirrors context-menu dismiss below;
    // trigger excluded so click toggle never fought by instant
    // re-close, and clicks inside panel never close it.
    CS.ui.shadow.addEventListener(
      'pointerdown',
      e => {
        if (e.button !== 0 || tipsPanel.hidden) return;
        if (tipsPanel.contains(e.target) || CS.uiState.btnTips.contains(e.target)) return;
        hideTips();
      },
      true
    );

    // --- CONTEXT MENU ---
    const contextMenu = el('div', 'cs-context-menu');
    contextMenu.hidden = true;

    const editItem = el('button', 'cs-context-item', 'Edit');
    editItem.type = 'button';
    editItem.setAttribute('data-i18n', 'menu_edit');

    const deleteSnippetItem = el('button', 'cs-context-item cs-danger', 'Delete');
    deleteSnippetItem.type = 'button';
    deleteSnippetItem.setAttribute('data-i18n', 'menu_delete');

    const renameFolderItem = el('button', 'cs-context-item', 'Rename');
    renameFolderItem.type = 'button';
    renameFolderItem.setAttribute('data-i18n', 'menu_rename');

    const deleteFolderItem = el('button', 'cs-context-item cs-danger', 'Delete');
    deleteFolderItem.type = 'button';
    deleteFolderItem.setAttribute('data-i18n', 'menu_delete');

    const sortNewestItem = el('button', 'cs-context-item', 'Sort Newest');
    sortNewestItem.type = 'button';
    sortNewestItem.setAttribute('data-i18n', 'menu_sort_newest');

    const sortTitleItem = el('button', 'cs-context-item', 'Sort A-Z');
    sortTitleItem.type = 'button';
    sortTitleItem.setAttribute('data-i18n', 'menu_sort_az');

    const insertSubfolderItem = el('button', 'cs-context-item', 'Insert Subfolder');
    insertSubfolderItem.type = 'button';
    insertSubfolderItem.setAttribute('data-i18n', 'menu_insert_subfolder');
    const moveItem = el('button', 'cs-context-item', 'Move to folder…');
    moveItem.type = 'button';
    moveItem.setAttribute('data-i18n', 'menu_move_folder');
    let moveDestButtons = [];

    contextMenu.appendChild(editItem);
    contextMenu.appendChild(deleteSnippetItem);
    contextMenu.appendChild(renameFolderItem);
    contextMenu.appendChild(deleteFolderItem);
    contextMenu.appendChild(sortNewestItem);
    contextMenu.appendChild(sortTitleItem);
    contextMenu.appendChild(insertSubfolderItem);
    contextMenu.appendChild(moveItem);
    CS.ui.shadow.appendChild(contextMenu);
    CS.uiState.contextMenuEl = contextMenu;

    const ctx = {
      targetType: null,
      targetData: null,
      show(type, data, x, y) {
        this.targetType = type;
        this.targetData = data;
        clearMoveDestinations();

        if (type === 'snippet') {
          editItem.hidden = false;
          deleteSnippetItem.hidden = false;
          renameFolderItem.hidden = true;
          deleteFolderItem.hidden = true;
          sortNewestItem.hidden = true;
          sortTitleItem.hidden = true;
          insertSubfolderItem.hidden = true;
          moveItem.hidden = false;
        } else {
          editItem.hidden = true;
          deleteSnippetItem.hidden = true;
          renameFolderItem.hidden = false;
          deleteFolderItem.hidden = false;
          sortNewestItem.hidden = false;
          sortTitleItem.hidden = false;
          insertSubfolderItem.hidden = false;
          moveItem.hidden = true;
        }

        contextMenu.style.left = x + 'px';
        contextMenu.style.top = y + 'px';
        contextMenu.hidden = false;
      },
      hide() {
        this.targetType = null;
        this.targetData = null;
        clearMoveDestinations();
        contextMenu.hidden = true;
      },
    };
    CS.ui.contextMenu = ctx;

    function clearMoveDestinations() {
      for (const btn of moveDestButtons) btn.remove();
      moveDestButtons = [];
    }

    function showMovePicker() {
      const snippet = ctx.targetData;
      if (!snippet || !snippet.id) return;
      clearMoveDestinations();
      editItem.hidden = true;
      deleteSnippetItem.hidden = true;
      moveItem.hidden = true;
      renameFolderItem.hidden = true;
      deleteFolderItem.hidden = true;
      sortNewestItem.hidden = true;
      sortTitleItem.hidden = true;
      insertSubfolderItem.hidden = true;

      const addDestButton = (label, dest) => {
        const btn = el('button', 'cs-context-item', label);
        btn.type = 'button';
        btn.addEventListener('click', async () => {
          const id = snippet.id;
          ctx.hide();
          await CS.snippetsFolders.moveSnippetToFolder(id, dest);
        });
        moveDestButtons.push(btn);
        contextMenu.appendChild(btn);
      };

      const backBtn = el('button', 'cs-context-item', CS.i18n.t('btn_back'));
      backBtn.type = 'button';
      backBtn.addEventListener('click', () => {
        clearMoveDestinations();
        editItem.hidden = false;
        deleteSnippetItem.hidden = false;
        moveItem.hidden = false;
      });
      moveDestButtons.push(backBtn);
      contextMenu.appendChild(backBtn);

      addDestButton(CS.i18n.t('menu_move_root'), CS.constants.UNFILED);

      const lang = CS.state.settings.language === 'tr' ? 'tr' : 'en';
      const folders = [...new Set(CS.state.folders || [])].sort((a, b) => a.localeCompare(b, lang));
      for (const name of folders) addDestButton(name, name);
    }

    editItem.addEventListener('click', async () => {
      if (ctx.targetType === 'snippet') {
        try {
          CS.snippets.startEdit(ctx.targetData);
        } catch (err) {
          CS.recordError('start-edit', err);
        }
      }
      ctx.hide();
    });

    deleteSnippetItem.addEventListener('click', async () => {
      const s = ctx.targetData;
      ctx.hide();
      if (s) await CS.snippets.deleteSnippet(s.id);
    });

    renameFolderItem.addEventListener('click', () => {
      if (ctx.targetType === 'folder') CS.snippets.startRenameFolder(ctx.targetData);
      ctx.hide();
    });

    deleteFolderItem.addEventListener('click', async () => {
      const name = ctx.targetData;
      ctx.hide();
      if (name) await CS.snippets.deleteFolder(name);
    });

    sortNewestItem.addEventListener('click', () => {
      CS.state.sortMode = 'newest';
      CS.snippets.renderSnippets();
      CS.ui.contextMenu.hide();
    });

    sortTitleItem.addEventListener('click', () => {
      CS.state.sortMode = 'title';
      CS.snippets.renderSnippets();
      CS.ui.contextMenu.hide();
    });

    insertSubfolderItem.addEventListener('click', () => {
      const folderName = ctx.targetData;
      CS.ui.contextMenu.hide();
      if (folderName) CS.snippets.insertSubfolder(folderName);
    });
    moveItem.addEventListener('click', () => {
      if (ctx.targetType === 'snippet') showMovePicker();
    });
    // Left-click outside the open context menu closes it. This must observe events
    // inside the shadow root: the root is mode 'closed', so composedPath() is empty
    // for a document-level listener and a document-level check hid the menu on
    // pointerdown, before a menu item's click could land.
    CS.ui.shadow.addEventListener(
      'pointerdown',
      e => {
        if (e.button !== 0 || ctx.targetType === null) return;
        if (!contextMenu.contains(e.target)) ctx.hide();
      },
      true
    );

    // --- TIPS UI SEAM (late-bound; handlers call through it) ---
    CS.ui.tips = {
      toggle: anchor => toggleTips(anchor),
      showAll: anchor => showAllTips(anchor),
      hide: () => hideTips(),
    };
  }

  CS.uiContext = { init };
})();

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
