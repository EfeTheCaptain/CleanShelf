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
