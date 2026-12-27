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
