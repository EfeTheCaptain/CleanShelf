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
