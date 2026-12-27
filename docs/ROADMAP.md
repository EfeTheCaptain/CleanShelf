# CleanShelf Improvement Roadmap

## Milestone 1: Security & Critical Bug Fixes ✅

**Target**: 1 session
**Done when**:

- [x] CSP added to manifest.json with `script-src 'self' 'wasm-unsafe-eval'; object-src 'none';`
- [x] i18n `innerHTML` replaced with safe DOM construction or DOMPurify-style sanitization
- [x] Optional chaining added to `overlay-i18n.js:276` for `CS.state?.settings?.language`
- [x] Singleton guard in `overlay-constants.js` cleaned up (no `aborted: true` side effect)
- [x] All existing functionality verified manually

## Milestone 2: Code Quality Tooling ✅

**Target**: 1 session
**Done when**:

- [x] ESLint config added (eslint.config.js) with recommended rules for browser extensions
- [x] Prettier config added (.prettierrc)
- [x] TypeScript declaration files (.d.ts) created for all CS modules
- [x] JSDoc `@typedef` and `@type` annotations added to module exports
- [x] `npm lint` and `npm format` scripts work
- [x] Duplicate dark-sepia theme removed from `overlay-styles.js`

## Milestone 2.5: Reviewer Fixes (COMPLETED)

- [x] Restored `aborted: true` singleton flag for toggle-close behavior
- [x] Fixed sanitizeHtml TreeWalker bug (use querySelectorAll)
- [x] Exported sanitizeHtml and used for tips first-paint
- [x] Fixed ESLint 9 lint scripts (--ext removed)
- [x] Cleaned eslint.config.js dead globals, added caughtErrorsIgnorePattern
- [x] Removed dead build script

## Milestone 2.6: Data Safety Fixes (NEW - Before Modularization) — implemented 2026-12-14, reviewer PASS, browser-confirmed 2026-12-14 by user (installed/reloaded in Brave)

**Target**: 1 session
**Priority**: Highest — user-directed, addresses silent data loss vectors
**Reviewer warning respected**: Does NOT touch drag-drop, storage schema/migration, sanitizeHtml, or draft timing — only error surfacing and pre-checks.

**Done when**:

- [x] **Storage write failures surfaced**: `overlay-storage.js` calls (saveSnippets, setDraft, removeDraft, saveFolders) wrapped or callers updated so failures produce visible toast via `CS.toast.showToast` + `CS.recordError` instead of silent propagation. Verified: manually simulate storage quota (devtools) → save snippet → toast appears.
- [x] **Draft flush hardened** (debounce timing unchanged — 400ms fast / 2000ms relaxed preserved; only flush triggers and error surfacing change):
  - `overlay-drafts.js` flushDraft removes fire-and-forget `.catch(()=>{})` on close paths; errors recorded via `CS.recordError` and toast shown.
  - Add `beforeunload` and `pagehide` handlers in `overlay-index.js` (or `overlay-drafts.js`) that call `flushDraft()` and await it; errors recorded.
  - Verified: type in snippet form, close overlay via backdrop → draft persists on reopen; simulate storage failure on flush → error recorded in debug panel.
- [x] **Import quota pre-check**: `overlay-export-import.js` importFromFile() estimates payload size (JSON stringify length) before parse/transform; compares against `chrome.storage.local.QUOTA_BYTES` (or conservative 10MB heuristic); refuses oversized imports with clear toast "Import too large (>10MB). Use smaller file." without partial write.
  - Verified: create >12MB JSON file → import → toast error, existing snippets unchanged.
- [x] **Import version field acknowledged**: `overlay-export-import.js` reads `version` from imported JSON; logs to console/debug panel if mismatch with current export version (3); no migration yet — future-proofing only.
- [x] **No regression**: All existing features work (folders, subfolders, drag-drop, undo, export/import, drafts, themes, search, debug panel). Lint/typecheck/format:check pass.

**Verification Gates** (run before and after):

- `npm run lint` — 0 errors (warnings OK)
- `npm run format:check` — pass
- `npm run typecheck` — 0 errors
- Manual browser smoke: open overlay, save snippet, create folder, drag-drop, export, import, edit, delete, undo, close/reopen draft, switch themes, run debug checks

**Stop/Rollback Condition**: If any manual smoke test fails that passed before, `git checkout v1.2.10` and re-plan. (Tag `milestone-2.5-reviewer-fixes` does not exist; `v1.2.10` is current release tag; `milestone-2-tooling` also valid.)

**Out of Scope**:

- Storage schema changes or migration
- Drag-drop logic changes
- sanitizeHtml changes
- Draft timing/debounce changes
- New UI screens
- Backup reminder feature

## Milestone 3: Modularization & Maintainability

**Target**: 2 sessions
**Depends on**: Milestone 2.6 complete (lint/typecheck clean)

### 3A: Split `overlay-snippets.js` (7 slices, one ownership boundary per slice)

**Target**: 2 sessions
**Depends on**: Milestone 2.6 complete (lint/typecheck clean)
**Version rule**: Current version is **1.2.18**. After each completed code slice (gates, review, and browser smoke pass), bump patch **+0.0.1** in `manifest.json`, `package.json`, and the README badge, and add a brief `CHANGELOG.md` entry. 3A.6 is the next code slice and ships as **1.2.19**. Doc-only edits do not bump.

**Rules for every remaining 3A slice**:

- Locate functions **by name**. Line numbers from earlier slices are historical and must not be used as edit targets.
- Keep `overlay-snippets.js` loaded until 3A.7. Insert each new IIFE before it in `background.js` OVERLAY_FILES, in the slice order below. Every intermediate tree must load without console errors.
- Preserve the public `CS.snippets` 19-key API after every slice. Exported functions forward to their current owner at invocation time; do not capture cross-module function references during script evaluation.
- Every cross-module call is late-bound as `CS.<namespace>.<fn>()`. Calls through the public `CS.snippets` forwarder are allowed while a callee remains in `overlay-snippets.js`.
- After 3A.2, `CS.snippetsState` is the sole owner of all shared mutable state listed there. No other file keeps a copy; later slices access it through that namespace.
- Rollback means: stop, revert **only this slice's working-tree diff** (including its version/metadata bump if already made), and keep Milestone 2.6 and all earlier approved slices. Do not reset to `v1.2.10` or discard uncommitted prior work.

#### 3A.1: Extract Pure Helpers → `overlay-snippets-helpers.js` — implemented 2026-12-14, reviewer PASS, browser-confirmed 2026-12-14 by user

**Target**: 0.5 session
**Functions moved** (exact names, current lines): `getFilteredSnippets` (50-66), `isSearchActive` (73-75), `queryOverlay` (68-71), `orderedSubfolders` (115-126), `groupByFolder` (155-204), `getUniqueTitle` (1443-1460)
**Shared state moved**: None (all pure or read CS.state/CS.constants only)
**Risk**: Low — no DOM writes, no storage calls, no drag-drop
**Mechanism**: New IIFE module `overlay-snippets-helpers.js` assigns `CS.snippetsHelpers = { getFilteredSnippets, isSearchActive, queryOverlay, orderedSubfolders, groupByFolder, getUniqueTitle }`. Loaded via `background.js` OVERLAY_FILES immediately before `overlay-snippets.js`. Inside `overlay-snippets.js`, call sites switch to `CS.snippetsHelpers.<fn>()` (see call sites below). Public `CS.snippets` API (19 keys, lines 1640-1658) unchanged.
**Call sites in overlay-snippets.js to update**: `getFilteredSnippets` (844, 957), `isSearchActive` (186, 920, 963, 1086), `queryOverlay` (523, 533), `orderedSubfolders` (129, 175, 360, 391, 1331), `groupByFolder` (175, 1640 export), `getUniqueTitle` (1525, 1658 export).
**Type update**: Add `interface CleanShelfSnippetsHelpers` to `types/cleanshelf.d.ts` with 6 functions; assign `snippetsHelpers?: CleanShelfSnippetsHelpers` on `CleanShelfNamespace`.
**Done when**:

- [ ] New `overlay-snippets-helpers.js` exports 6 functions via `CS.snippetsHelpers`; `overlay-snippets.js` uses `CS.snippetsHelpers.<fn>()` at all 22 call sites above
- [ ] `background.js` OVERLAY_FILES inserts `overlay-snippets-helpers.js` immediately before `overlay-snippets.js`
- [ ] `types/cleanshelf.d.ts` includes `CleanShelfSnippetsHelpers` and `snippetsHelpers` on namespace
- [ ] `powershell -NoProfile -File "tools/gate.ps1" all` passes (lint/typecheck/format:check)
- [ ] Manual smoke: search filters, folder grouping, unique title generation, subfolder ordering work identically
      **Stop/Rollback**: `git checkout v1.2.10` (current release tag) if search/grouping/unique-title/subfolder-order regresses

#### 3A.2: Extract Shared Runtime State → `overlay-snippets-state.js` — implemented 2026-12-14, reviewer PASS (runtime browser test still pending)

**Why first**: Renderers and folder/edit/drag code share mutable state and call each other in cycles (`renderListView`/`renderGridView` call `cancelEdit` at :877/:887/:1128 and `bindFolderContextMenu` at :783/:939/:1122, `renderSnippets` calls `updateLeftActionBtn` at :1266, while `renameSubfolder`/`deleteSubfolder` call `renderSnippets` back at :322/:790). Extracting shared runtime state first prevents duplicate copies across interim slices; persistence, folders, and edit can then move using public `CS.snippets` render forwarders before the renderer/view slice moves last.
**Target**: 0.5 session
**Files**: New `overlay-snippets-state.js`; edit `overlay-snippets.js`, `background.js`, `types/cleanshelf.d.ts`.
**Functions moved by name**: `enqueueWrite`, `stopEdgeScroll`, `tickEdgeScroll` (private inside the new IIFE), `startEdgeScroll`, `currentDensity`.
**State moved (single owner)**: `writeChain`, `scrollDrag`, `EDGE_THRESHOLD`, `EDGE_SCROLL_SPEED`, `movedSnippetId`, `movedSubfolderId`, `DENSITIES`.
**Namespace seam**: `CS.snippetsState` exposes `enqueueWrite`, `startEdgeScroll`, `stopEdgeScroll`, `currentDensity`, read-only `DENSITIES`, `getMovedSnippetId`, `setMovedSnippetId`, `getMovedSubfolderId`, `setMovedSubfolderId`. The two ID variables, `writeChain`, and `scrollDrag` remain private to this module. All former call sites, including inline drag handlers, use this namespace at invocation time.
**Injection order**: After `overlay-snippets-helpers.js`, immediately before `overlay-snippets.js`.
**Types**: Add `CleanShelfSnippetsState` and `snippetsState` on `CleanShelfNamespace`.
**Risk**: Medium — little rendering logic moves, but many write/drag call sites change.
**Done when**:

- [x] No declaration or second copy of the moved state remains in `overlay-snippets.js`; all reads/writes go through `CS.snippetsState`.
- [x] Public `CS.snippets` still exposes the same 19 keys and the overlay loads with no console errors.
- [x] `powershell -NoProfile -File "tools/gate.ps1" all` passes.
- [ ] Browser smoke: save two snippets rapidly; reorder a subfolder; drag at the list edge to auto-scroll; cycle Expanded/Compact/Minimum; verify moved-item flash still appears once and clears.
      **Stop/rollback**: Apply the common 3A rollback rule if writes serialize differently, density changes, moved-item flashes, or edge scrolling regresses.

#### 3A.3: Extract Persistence → `overlay-snippets-persistence.js` — implemented 2026-12-14, gates pass, reviewer PASS on code criteria (one scope-wording finding re-scoped prior v1.2.11 work), user brief-tested 2026-12-15 (reload, create, edit, duplicate-title "working nicely"); draft-clear and storage-failure UI checks still pending

**Target**: 0.5 session
**Files**: New `overlay-snippets-persistence.js`; edit `overlay-snippets.js`, `background.js`, `types/cleanshelf.d.ts`.
**Functions moved by name**: `load`, `handleSave`.
**State moved**: None. Write serialization stays exclusively in `CS.snippetsState.enqueueWrite`.
**Namespace seam**: `CS.snippetsPersistence = { load, handleSave }`. Calls to folder/edit/render functions that remain behind use the late-bound public `CS.snippets` forwarders; no render internals are captured.
**Injection order**: After `overlay-snippets-state.js`, before `overlay-snippets.js`.
**Types**: Add `CleanShelfSnippetsPersistence` and `snippetsPersistence` on `CleanShelfNamespace`.
**Risk**: High — storage round-trips, duplicate handling, drafts, and Milestone 2.6 error surfacing must remain intact.
**Done when**:

- [x] `load` and `handleSave` move without changing storage schema, write ordering, duplicate prompts, draft clearing, or error visibility.
- [x] Public `CS.snippets.load` and `handleSave` forward to `CS.snippetsPersistence` at invocation time; all 19 keys remain available.
- [x] `powershell -NoProfile -File "tools/gate.ps1" all` passes.
- [x] 3A.3 made no code edits outside its approved files; pre-existing reviewed v1.2.11 working-tree edits remain (reviewer scope finding re-scoped).
- [ ] Browser smoke: reload and verify snippets/folders load; create a snippet; edit it; trigger the duplicate-title choice; verify draft clears after save and storage failures still produce the Milestone 2.6 error UI.
      **Stop/rollback**: Apply the common 3A rollback rule on any load/save/draft/error-surfacing regression; do not weaken the 2.6 storage interface to make the extraction pass.

#### Feature F1 (post-3A.3): Click snippet copies + shows in edit boxes — implemented 2026-12-15 (v1.2.15), reviewer PASS, browser-confirmed 2026-12-15 by user

**Status**: Implemented in v1.2.15; assumptions approved with #5 reversed (loaded card shows `cs-editing` highlight). Separate from 3A.4; not folded into it.
**Target**: 0.25 session
**Depends on**: Implemented/reviewed 3A.3 code; its remaining draft-clear/storage-failure UI smoke stays independently pending and is not ticked by F1. Complete F1, including its brief browser smoke, before 3A.4 starts.
**Version**: 1.2.15 only after gates, reviewer pass, and brief browser smoke; doc-only edits do not bump.
**Implementation file**: `overlay-snippets.js` only — the primary-click listener inside `buildSnippetCard(snippet)` plus an adjacent F1 traceability comment. No new module, helper, state, i18n key, style, or type declaration.
**Seam**: Keep listener signature `(MouseEvent) => void`. Invoke `CS.clipboard.copySnippet(snippet)` first to start the copy attempt, then synchronously invoke public `CS.snippets.startEdit(snippet)`. Do not await the copy: waiting would delay form loading and allow older clipboard promises to overwrite a later click. `copySnippet` retains its existing `Promise<void>`/internal error-and-toast contract; `startEdit` remains synchronous and owns all form/edit-state changes. Neither function's signature or error behavior changes.
**Release bookkeeping**: After acceptance, one file per edit task: `manifest.json`, `package.json`, `package-lock.json`, `README.md` badge, and `CHANGELOG.md`; all depend on the implementation task and none owns another task's file.
**Out of scope**: Folder tiles, context-menu actions, middle-click, drag/drop logic, search, density, copy implementation/toasts, `startEdit`, peek/preview UI, confirmation/undo, and every 3A.4+ extraction.

**Done when**:

- [x] `buildSnippetCard` left-click starts the existing copy operation and then calls late-bound `CS.snippets.startEdit(snippet)`; its comment names F1 and the future view/edit-slice forwarding obligation; no other production logic changes.
- [x] `powershell -NoProfile -File "tools/gate.ps1" all` passes and independent reviewer PASSes the F1 diff.
- [x] Brief Brave smoke: click a long snippet in list/grid/drilled/search views → pasted clipboard content is correct and complete, and full stored title/folder/content appear in the boxes with Update/Cancel edit UI; Save updates that clicked snippet rather than creating another.
- [x] Brief Brave smoke: click with unsaved new text, then while editing another snippet → clicked stored values replace the boxes with no prompt; right-click Edit still loads without copying; empty content and simulated clipboard failure keep their existing toasts and still load.
- [x] Brief Brave smoke: the loaded card is visibly highlighted after both left-click and right-click **Edit**; clicking another card moves the highlight to it, and Cancel or Save clears the highlight.
- [x] Brief Brave smoke: drag-reorder and drag to folder/subfolder produce no click copy/form load or edit-state change; no console errors.

**Stop/rollback**: On any F1 regression, stop before 3A.4 and revert only the F1 click-handler change and its adjacent comment; preserve all 3A work and unrelated working-tree changes. If release metadata was already bumped, reverse only F1's own 1.2.15 metadata entries. Do not suppress drag clicks or change copy/edit internals without a new plan.

#### 3A.4: Extract Folder Operations → `overlay-snippets-folders.js` — implemented 2026-12-15, gates pass, reviewer PASS round 2 (round-1 FAIL = missing types interface, fixed), browser test pending

**Target**: 0.75 session
**Files**: New `overlay-snippets-folders.js`; edit `overlay-snippets.js`, `background.js`, `types/cleanshelf.d.ts`.
**Functions moved by name**: `normalizeSubfolderOrder`, `updateFolderInputState`, `startRenameFolder`, `renameFolder`, `deleteFolder`, `insertSubfolder`, `updateLeftActionBtn`, `startInlineSnippetPrompt`, `createNewFolder`, `bindFolderContextMenu`.
**State moved**: None. Continue using `CS.snippetsState` for write serialization and moved IDs; `CS.state.folders`, collapse sets, and drilled-folder state remain in the existing global state object.
**Namespace seam**: `CS.snippetsFolders` exposes the functions above. Render calls still remaining in `overlay-snippets.js` use `CS.snippetsFolders.bindFolderContextMenu()` at event-binding time. Folder operations call rendering through public `CS.snippets` forwarders, avoiding a load-time cycle.
**Injection order**: After `overlay-snippets-persistence.js`, before `overlay-snippets.js`.
**Types**: Add `CleanShelfSnippetsFolders` and `snippetsFolders` on `CleanShelfNamespace`.
**Risk**: High — folder CRUD, undo snapshots, subfolder ordering, and context-menu actions.
**Done when**:

- [x] All ten functions move into the new file; `renameFolder` and `normalizeSubfolderOrder` are not left behind or duplicated, and `CleanShelfSnippetsFolders`/`snippetsFolders` types are declared.
- [x] Public folder-related keys keep their exact signatures; the full 19-key API remains present.
- [x] `powershell -NoProfile -File "tools/gate.ps1" all` passes.
- [x] 3A.4 code edits are confined to its approved files; pre-existing cumulative-tree edits remain under the scope established at 3A.3.
- [ ] Browser smoke: create/rename/delete a folder with undo; create a subfolder; verify normalized manual order; exercise every folder context-menu item; verify the left action button and folder datalist in main, drilled, search, and editing states.
      **Stop/rollback**: Apply the common 3A rollback rule if any folder operation, undo result, ordering, context-menu action, or button state differs.

#### Feature F2: Page-Specific Tips + Remove Drilled Snippet Button — implemented 2026-12-15, gates pass, reviewer PASS, browser test pending

- **Target:** 0.5 session
- **Version:** **1.2.17** (after 3A.4; 3A.5 follows as 1.2.18)
- **Spec:** `docs/SPEC.md` → Feature F2. All assumptions and decisions approved by user directive of 2026-12-15 ("act more autonomously"); coder dispatch is unblocked.
- **Files / exclusive seams (one task per file):**
  1. `overlay-index.js` — replace the ten-item list with main/folder contextual lists and the combined All tips mode; own `CS.ui.tips = { toggle(anchor: HTMLElement): void, showAll(anchor: HTMLElement): void, hide(): void }`; context precedence: drilledFolder !== null → folder, otherwise main. Reuse the existing panel and sanitizer.
  2. `overlay-options.js` — add the small Tips group with one **All tips** button; late-bind click to the seam above. `buildOptionsView(onBack)` and its existing return shape do not change. Runtime integration depends on task 1.
  3. `overlay-i18n.js` — add EN+TR section/button labels and `tip_all_settings`, `tip_search`, `tip_folder_form`; delete EN+TR `tip_plus`. Independent of tasks 1–2 once key names are fixed.
  4. `overlay-snippets-folders.js` — drilled mode hides the primary quick-add button and shows only Subfolder; outside mode preserves Folder/`createNewFolder`; delete `startInlineSnippetPrompt` and its `CS.snippetsFolders` export. Independent of tips tasks; do not edit `overlay-snippets.js` or persistence.
  5. `types/cleanshelf.d.ts` — declare `CleanShelfTipsUI` and `CleanShelfUI.tips`; remove only `CleanShelfSnippetsFolders.startInlineSnippetPrompt`. Depends on the fixed seams in tasks 1 and 4, not on their internals.
- **Conflict rule:** F2 replaces the old single tips list and quick-add branch only. The public `CS.snippets` API remains 19 keys, and no stylesheet, storage, search, right-panel Save, injection, or folder-operation rewrite is in scope.

**Done when:**

1. Static contextual-list and seam checks (browser behavior remains unchecked below):
   - [x] Code defines exactly the four specified main keys with `tip_all_settings` first; search resolves to that same main list, not a search context.
   - [x] Code defines exactly four folder keys with the pointer first and right-panel Save guidance. There is no Settings contextual list or Settings ? Tips button, and the footer stays hidden in Settings.
   - [x] `overlay-options.js` has one Tips group and one **All tips** button late-bound to `CS.ui.tips.showAll`; `overlay-index.js` owns `toggle`/`showAll`/`hide` and renders the de-duplicated main + folder + `tip_backup` + `tip_local` list in the existing panel with outside-click/Escape handling preserved.
2. F2B, localization, types, and scope:
   - [x] EN and TR dictionaries define every new section/button/tip key (`tip_all_settings`, `tip_search`, `tip_folder_form`, `btn_all_tips`); `tip_plus` and its + Snippet advertising are deleted.
   - [x] Drilled code hides the primary quick-add button and exposes only **+ Subfolder**; outside mode retains **+ Folder** wired to `createNewFolder` without rewriting folder operations.
   - [x] `startInlineSnippetPrompt` has no source/type/export reference; `CleanShelfTipsUI` and optional `CS.ui.tips` are declared, and the `CS.snippets` export list remains the same 19 keys by static inspection.
   - [ ] Browser-only persistence check: create via right-panel title/content inside a drilled folder, reload/reopen, and confirm it persisted in that folder with no inline prompt.
3. Automated gates:
   - [x] `tools/gate.ps1 all` reports `gates failed: 0`, including `node --check`/lint for all touched JavaScript (0 errors; 215 pre-existing warnings) and Prettier clean after `--write` on four files.
   - [x] `npx tsc --noEmit` passes with 0 errors; all pre-existing 4 warning cascades remain fixed.
4. Independent review:
   - [x] Reviewer PASSes fresh-diff mode against `docs/SPEC.md` Feature F2, including exact lists/seams, EN+TR coverage, no new persisted state, unchanged public API, and no out-of-scope files. Sandbox denied shell; reviewer inspected the supplied gate output and SPEC-vs-code list match.
5. Browser smoke and release:
   - [ ] Brief browser smoke on a real page: main-with-search and folder show their respective lists with pointer first; Settings footer remains hidden and its single **All tips** button opens the full list; EN/TR render without raw keys; drilled left side shows Subfolder only, outside shows Folder; Escape/outside click close the panel.
   - [ ] Only after gates, review, and brief browser smoke: finish the manifest/package/README badge bump to **1.2.17**, confirm the F2 CHANGELOG entry, reload, and confirm the new version; then hand off without starting 3A.5.

#### 3A.5: Extract Edit Operations → `overlay-snippets-edit.js` — implemented 2026-12-15, gates pass, reviewer PASS, browser test deferred final batch test (user waiver)

**Target**: 0.5 session
**Files**: New `overlay-snippets-edit.js`; edit `overlay-snippets.js`, `background.js`, `types/cleanshelf.d.ts`.
**Functions moved by name**: `hasEditChanges`, `startEdit`, `cancelEdit`, `deleteSnippet`.
**State moved**: None. Existing `CS.state.editingSnippetId` and `originalEditData` remain the sole edit-state owners; writes use `CS.snippetsState.enqueueWrite`.
**Namespace seam**: `CS.snippetsEdit = { hasEditChanges, startEdit, cancelEdit, deleteSnippet }`. Calls to rendering and persistence are late-bound through the appropriate `CS.*` namespace or public `CS.snippets` forwarder.
**Injection order**: After `overlay-snippets-folders.js`, before `overlay-snippets.js`.
**Types**: Add `CleanShelfSnippetsEdit` and `snippetsEdit` on `CleanShelfNamespace`.
**Risk**: Medium — form population, unsaved-change guards, deletion undo, and draft behavior.
**Done when**:

- [x] All four functions move verbatim into `CS.snippetsEdit` with no copies left in `overlay-snippets.js`; staying `cancelEdit` callsites are converted, four public forwarders preserve the 19-key `CS.snippets` API, injection order is helpers → state → persistence → folders → edit → overlay-snippets.js, and `CleanShelfSnippetsEdit` is declared.
- [x] `powershell -NoProfile -File "tools/gate.ps1" all` passes twice with `gates failed: 0` (lint 0 errors; 216 pre-existing warnings).
- [x] Reviewer PASS on all criteria could read; byte-compare moved bodies NOT verified reviewer (sandbox shell denied, git diff unavailable) and gates not re-run by it. Orchestrator read pre-move bodies session, grep-verified residuals and converted call sites after move, and ran both gate passes itself.
- [ ] Browser smoke: start edit and verify form/folder lock; cancel with and without changes; save an edit; delete and undo; switch folders/search while editing and confirm the same guards and renders as before (deferred final combined test 3D per user waiver 2026-12-15).
      **Stop/rollback**: Apply the common 3A rollback rule if form state, unsaved-change handling, deletion, undo, or rendering regresses.

#### 3A.6: Extract View + Inline Interactions → `overlay-snippets-view.js` — implemented 2026-12-15, gates pass, reviewer PASS, browser test deferred final batch test (user waiver)

**Version**: **1.2.19** shipped; manifest, package/lock CleanShelf entries, README badge, and CHANGELOG entry verified on disk.
**Target**: 1 session
**Files**: New `overlay-snippets-view.js`; edit `overlay-snippets.js`, `background.js`, `types/cleanshelf.d.ts`.
**Functions moved by name**: `timeAgo`, `renameSubfolder`, `deleteSubfolder`, `buildSubfolderHeader`, `buildSnippetCard`, `bindFolderDragDrop`, `renderFolderList`, `renderListView`, `renderGridView`, `renderSnippets`.
**Inline code moved with its parent function**: card drag/click listeners, subfolder-header drop/rename/delete handlers, list/grid root drops, subfolder-box drops, keyboard reorder handlers, and context/dismiss listeners. Do not invent standalone `cardDragListeners`, `listRootDrop`, `gridRootDrop`, or `keyboardMove` functions merely to match an older plan.
**State moved**: None. `CS.snippetsState` remains the sole owner of moved IDs, edge scrolling, density values, and write serialization. Folder normalization/context binding use `CS.snippetsFolders`; edit calls use `CS.snippetsEdit` or public forwarders.
**Namespace seam**: `CS.snippetsView` exposes the ten functions above. Same-module calls may remain local; every call into another module is late-bound. Public render keys forward to this namespace.
**Injection order**: After `overlay-snippets-edit.js`, immediately before `overlay-snippets.js`.
**Types**: Add `CleanShelfSnippetsView` and `snippetsView` on `CleanShelfNamespace`.
**Risk**: High — this is the fragile renderer/drag-drop boundary with zero automated tests. Keeping each function and its inline listeners together avoids breaking closures; it does not reduce the need for exhaustive browser verification.
**Execution note**: Delivered as 6a (six leaf/builders) and 6b (four renderers, split b-1/b-2) after a single ~840-line move repeatedly hit coder step limits; two finisher repairs fixed mid-move corruption. Smaller batches make future failures easier to localize and debug.
**Done when**:

- [x] All ten view functions moved into `CS.snippetsView` (10 members); `overlay-snippets.js` (~100 lines) retains only typedefs, markers, and 19-key public export forwarders, with no duplicated renderer or inline drag-drop implementation. View loads after edit and before snippets; `CleanShelfSnippetsView` (10 members) is declared.
- [x] Static API/seam check: all 19 public `CS.snippets` keys remain; the eight same-file `CS.snippetsView.*` nit calls were fixed (2/4/2 replacements). Grid/list/search/drill and density rendering parity is not claimed and remains in the unticked browser check below.
- [x] `powershell -NoProfile -File "tools/gate.ps1" all` reports `gates failed: 0` (lint 0 errors; 217 pre-existing warnings; typecheck pass; Prettier clean after orchestrator `--write` on two snippets files). After the nit fix, `npx tsc --noEmit --skipLibCheck` exits 0.
- [x] Reviewer PASS on all eight criteria it could read. Sandbox shell was denied: no git diff, gate re-run, or byte-compare against HEAD, so moved bodies were NOT byte-verified by the reviewer; its seam reads were clean and found no duplication or truncation. Orchestrator verified the exact nit lines before the coder fix.
- [ ] Browser smoke: card click/copy and context menus; drag snippet to folder/subfolder/main area; reorder snippets and subfolders; drag over cards and at both scroll edges; keyboard reorder; folder collapse/expand; subfolder rename/delete with undo; moved-item flash; Turkish search; edit/cancel transitions. No console errors. NOT done; deferred to the one final combined test 3D per standing user waiver 2026-12-15.
      **Stop/rollback**: Apply the common 3A rollback rule on any visual, event, keyboard, or drag-drop regression. Do not proceed to 3A.7 or 3B until the full smoke list passes.

#### 3A.7: Create Public API Index → `overlay-snippets-index.js` — implemented 2026-12-15, gates pass, reviewer PASS, browser test deferred final batch test (user waiver)

**Version**: **1.2.20** shipped; manifest, package/lock CleanShelf entries, README badge, and CHANGELOG entry verified on disk.
**Target**: 0.25 session, only after 3A.6 passes browser smoke.
**Files**: New `overlay-snippets-index.js`; delete `overlay-snippets.js`; edit `background.js`, `types/cleanshelf.d.ts` only if declarations need correction.
**Action**: Replace the legacy file with an IIFE that assigns the same 19 `CS.snippets` keys using invocation-time forwarders to the six internal namespaces: `CS.snippetsHelpers`, `CS.snippetsState`, `CS.snippetsPersistence`, `CS.snippetsFolders`, `CS.snippetsEdit`, and `CS.snippetsView`. No implementation code moves in this slice.
**Injection order**: Load helpers → state → persistence → folders → edit → view → index; remove `overlay-snippets.js` from OVERLAY_FILES.
**Execution note**: Deletion done by orchestrator (worker shell denied file deletion) after exact-diff verification; `overlay-snippets.js` recoverable via git. References in sibling header comments still name old file historically; no functional reference remains.
**Done when**:

- [x] `CS.snippets` has exactly the original 19 keys with unchanged signatures — verified by reviewer (key list present, sorted 19 items, forwarders use `groupByFolder`/`getUniqueTitle` and all other 17) and orchestrator Compare-Object diff (byte-identical except `groupByFolder`→`CS.snippetsHelpers.groupByFolder` (direct ref) and `getUniqueTitle`→`CS.snippetsHelpers.getUniqueTitle` (direct ref); typedefs/markers intact).
- [x] `overlay-snippets.js` is deleted from disk (orchestrator Remove-Item after exact-diff verify); `background.js` slot renamed to `overlay-snippets-index.js` (last among snippets-family, followed by options/debug/export-import/index — reviewer noted position not a defect); grep of `overlay-snippets.js` in `*.js` yields 13 hits, ALL inside sibling historical split-out header comments only — no functional reference.
- [x] `powershell -NoProfile -File "tools/gate.ps1" all` reports `gates failed: 0` (lint 0 errors; 3 pre-existing curly warnings carried verbatim — background 29/45, overlay-snippets-index 4; typecheck clean; Prettier clean after orchestrator `--write` on index+background).
- [x] Reviewer PASS on criteria 1–4 with path:line evidence (19 keys present/sorted, forwarders match NS targets, file absent from OVERLAY_FILES and disk, typedefs intact). Criterion 5 (gate evidence in repo) reviewer could not verify (sandbox shell denied, git diff unavailable); orchestrator re-ran gate checks and records evidence in LOG. Reviewer could not byte-compare vs HEAD (git denied).
- [ ] Repeat the complete browser smoke lists from 3A.2–3A.6, including load/save, folder CRUD/undo, edit/delete/undo, search/themes/densities, and every drag-drop path; no console errors. NOT done; deferred to the one final combined test 3D per standing user waiver 2026-12-15.
      **Stop/rollback**: Apply the common 3A rollback rule if any API key is missing, any forwarder changes behavior, or any smoke step fails.

### 3B: Split `overlay-index.js` (757 lines)

**Target**: 1 session across 4 sub-slices (3B.1–3B.4).
**Convention**: All new files use `overlay-*.js`. Insert before `overlay-index.js` in `background.js` OVERLAY_FILES; `overlay-index.js` stays last.
**Shared surface — NO ad-hoc keys**: Public `CS.ui` keys stay exactly as-is. Refs not already on `CS.ui` go on ONE internal holder `CS.uiState = {}` owned by 3B.1 and declared in `types/cleanshelf.d.ts`.
**Pattern per sub-slice**: insert-first, then convert `overlay-index.js`, then finisher-delete originals. New files are **inert at load time**: they export `CS.uiBuild.build()`, `CS.uiContext.init()`, or `CS.uiEvents.init()`. They must not construct DOM, lock scroll, focus, or register listeners at file load. `overlay-index.js` invokes them only after `CS.state = CS.createState()` and `CS.ui = {}`; this preserves the original side-effect order relative to every other overlay file. Each insertion pass moves <=~220 lines; same-file passes are sequential, never parallel.

**Internal holder `CS.uiState`** (declared in `types/cleanshelf.d.ts` in 3B.1; initialized by `build()`, not at module load):

| key                                            | owner slice | type                   |
| ---------------------------------------------- | ----------- | ---------------------- |
| `searchInput: HTMLInputElement`                | 3B.1        | input element          |
| `btnTips: HTMLButtonElement`                   | 3B.1        | button element         |
| `savedOverflow: { doc: string; body: string }` | 3B.1        | original page overflow |
| `tipsPanel: HTMLDivElement`                    | 3B.2        | div element            |
| `contextMenuEl: HTMLDivElement`                | 3B.2        | div element            |

Module-local `ctx`, `tipsList`, tip constants, `optionsBuilt` alias, `lastFocusedOverlayEl`, `focusAttempts`, and `AbortController` do not enter the holder. Existing `CS.ui.options` and `CS.ui.contextMenu` are their shared seams.

**Public CS.ui keys preserved verbatim** (all 27 existing assignments stay on CS.ui, no renames, no removals, no additions).

---

#### 3B.1: Extract UI Build → `overlay-ui-build.js` — implemented 2026-12-15, gates pass, reviewer PASS round 2, browser test deferred final combined test 3D (user waiver)

**Version**: **1.2.21** shipped; manifest, package/lock CleanShelf entries, README badge, and CHANGELOG entry verified on disk.
**Depends on**: None (first slice).
**Files**: New `overlay-ui-build.js`; edit `overlay-index.js`, `background.js`, `types/cleanshelf.d.ts`.
**Seam**: `CS.uiBuild.build(): void`. `build(showMain: () => void): void`. `build` initializes `CS.uiState`, then performs construction in original order. The `showMain` parameter exists because options construction (L232–234) stays in this file — the callback closes over `showMain` at invocation time; `overlay-index.js` passes its hoisted local `showMain`.
**Insertion passes**:

1. **3B.1a — shell/main/options (196 lines)** into `build()`: L14–20; L22–55; L57–79; L84–127; L131–143; L146–195; L197–201; L203–219; L232–234; L278–311 is reserved for 1b. L80–83, L196, L202, L220–230 stay for events. Emit `CS.uiState.savedOverflow` and `.searchInput`; keep all existing public `CS.ui.*` assignments, including `.options`.
2. **3B.1b — footer (34 lines)**: append original L278–311 inside `build()` after options construction; emit `CS.uiState.btnTips`. Tips/context DOM is not in this file.
3. **3B.1c — index conversion + finisher-delete**: immediately after `CS.ui = {}`, call `CS.uiBuild.build(showMain)` (the still-local function declaration is hoisted). Replace removed locals with one compatibility alias block sourced only from existing `CS.ui` keys plus `CS.uiState`: `host`, `shadow`, `backdrop`, `card`, `mainView`, `listEl`, `titleInput`, `folderInput`, `contentInput`, `saveBtn`, `cancelEditBtn`, `footer`, `btnDebug`, `btnGear`, `optionsBuilt` (`CS.ui.options`), `searchInput`, `btnTips`, `docEl`, `bodyEl`, `hadDocOverflow`, `hadBodyOverflow`. Then delete every range copied in 1a/1b; leave all unmoved logic in original relative order.
   **State owner**: 3B.1 owns only `savedOverflow`, `searchInput`, and `btnTips`. `docEl/bodyEl` aliases use `document.documentElement/document.body`; overflow aliases read `CS.uiState.savedOverflow`. Public `CS.ui` gains no keys.
   **Conversions allowed**: Inside moved code, only the options callback uses the `showMain` parameter instead of the old closure. No other moved expression changes. Staying callers use the compatibility aliases above, not scattered rewrites.
   **Types**: Declare `CleanShelfUIState` (5 keys total), `CleanShelfUIBuild` (`build`), and namespace fields `uiState`/`uiBuild`; `CS.ui` remains unchanged.
   **Injection order**: `'overlay-ui-build.js'` immediately before `'overlay-index.js'`; module export is inert until called by index.
   **Execution note**: Insert passes 1a/1b and conversion passes A/B1/B2/C used chunk deletions and markers, not shifting historical line numbers. Orchestrator range comparison caught and restored omitted seam lines L128 (`mainLayout.appendChild(leftPanel)`), L130 (comment), and the L144 dragover close. Reviewer round 1 found `makeGearIcon` stranded in index scope, which would have made the build footer throw `ReferenceError`; both affected destructures were fixed before orchestrator gate re-runs. Round 2 PASSed with a clean stranded-helper sweep and no regressions found. Accepted nit: `overlay-index.js:6` retains unused, harmless `makeDraftIcons` dead binding (0 calls).
   **Done when**:

- [x] Build file exports only inert `build`; the 255-line module contains all 1a/1b ranges in original order and the 3 holder emissions; `node --check` passes via gates.
- [x] Finisher grep of overlay-index.js finds zero `const searchInput`, `const hadDocOverflow`, `const btnTips`, `const optionsBuilt`, or `const footer`; `CS.uiBuild.build(showMain)` and `CS.state = CS.createState()` each occur once. Index is 548 lines (from 757), calls `build` once at line 13 after state/UI initialization, and retains the 21-line compatibility alias block and staying listeners.
- [x] OVERLAY_FILES loads the build module immediately before index; `CleanShelfUIState` (3 required keys plus optional 3B.2 keys), `CleanShelfUIBuild`, and optional `uiState`/`uiBuild` declarations match this seam; public `CS.ui` key diff is empty.
- [x] Orchestrator ran `powershell -NoProfile -File "tools/gate.ps1" all` twice → `gates failed: 0` (lint 0 errors/218 warnings, typecheck pass, Prettier clean writes including docs). Reviewer round 2 PASS; its shell was denied, so it did not byte-diff against HEAD or re-run gates.
- [ ] Browser smoke NOT done; deferred to the one final combined test 3D per standing user waiver 2026-12-15. Current proof is static-only: runtime `build()` execution beyond the corrected gear-helper line remains unproven.
      **Stop/rollback**: Revert only this slice's diff; recover originals via `git show HEAD:overlay-index.js`.

---

#### 3B.2: Extract Context Menu + Tips → `overlay-ui-context.js` — implemented 2026-12-15, gates pass, reviewer PASS round 2, browser test deferred final combined test 3D (user waiver)

**Version**: **1.2.22** shipped.
**Depends on**: 3B.1 (build supplies `CS.ui.shadow`, `.options`, and `CS.uiState.btnTips`).
**Files**: New `overlay-ui-context.js`; edit `overlay-index.js`, `background.js`, `types/cleanshelf.d.ts`.
**Seam**: `CS.uiContext.init(): void`; inert export at load. All tips/context DOM, functions, `ctx`, and listeners live inside `init`, so their original local references remain intact.
**Moved line ranges**:

- L314–337: tipsPanel/tipsHeader/tipsList DOM, shadow append, TIPS_MAIN/FOLDER/ALL, TIPS_WARNING_KEYS.
- L340–387: `resolveTipsContext`, `tipsListForContext`, `renderTipsList`, `positionTipsPanel`, `showTipsPanel`, `toggleTips`, `showAllTips`, `hideTips`.
- L389–392: btnTips click listener.
- L395–470: contextMenu + seven item elements, appendChildren/shadow append, `ctx` object and existing `CS.ui.contextMenu = ctx`.
- L472–510: all seven context-item click handlers.
- L706–713: shadow pointerdown context-dismiss listener.
- L715–721: exact `CS.ui.tips = { toggle, showAll, hide }` F2 seam. `allTipsBtn` wiring at L722–728 stays in `overlay-index.js` for 3B.3.
  **State owner**: emits `CS.uiState.tipsPanel` and `.contextMenuEl` for events; `ctx`, tipsList, item elements, and tip constants remain local to `init`. `CS.ui.contextMenu` remains the public shared object seam.
  **Conversions allowed**: `shadow.appendChild` → `CS.ui.shadow.appendChild`; shadow pointerdown target → `CS.ui.shadow`; `btnTips` listener/anchor → `CS.uiState.btnTips`. Everything else, including same-file `ctx.hide()`/tips calls, stays bare. The unmoved `allTipsBtn` wiring and its `optionsBuilt.view` lookup remain unchanged in this slice.
  **Index conversion + finisher-delete**: replace the moved tips block at original L314 with `CS.uiContext.init()`; delete the other moved ranges. Add only three compatibility aliases for staying lifecycle/backdrop code: `tipsPanel = CS.uiState.tipsPanel`, `contextMenu = CS.uiState.contextMenuEl`, `ctx = CS.ui.contextMenu`. `CS.ui.options` already exists because build owns options construction.
  **F2/host contracts**: `CS.ui.tips` shape is exactly `{toggle(anchor),showAll(anchor),hide()}`; `CS.ui.contextMenu.show/hide/targetType/targetData` unchanged. Debug conditional L513–523 stays for 3B.3.
  **Injection order**: `'overlay-ui-context.js'` after `'overlay-ui-build.js'`, before `'overlay-index.js'`.
  **Execution note**: Insert passes A/B/C plus an anchor fix preceded conversion deletions D1/D2/D3. Orchestrator grep caught a stranded `btnTips` argument reference, fixed before review. Before deletion, orchestrator range-compared the insertions against the live pre-move file: 64/64, 167/167, and 18/18 nonempty lines identical modulo the listed conversions. HEAD predates F2, so no HEAD byte-diff exists for tips blocks. Reviewer round 1 was INCOMPLETE at its step limit (PASS on criteria 1/3/5/6/7; partial 2/4; gates unverified); its two temporary files were deleted and confirmed absent.
  **Done when**:
- [x] Context file exports only inert `init`; the 229-line module contains every moved range above with only the listed conversions; `node --check` passes via gates.
- [x] Finisher grep of overlay-index.js finds zero `function toggleTips`, `const ctx = {`, `const contextMenu = el`, `CS.ui.tips =`, or `editItem.addEventListener`; `CS.uiContext.init()` occurs once. Index shrank from 544 to 335 lines; the `tipsPanel`, `contextMenu`, and `ctx` aliases resolve through `CS.uiState`/`CS.ui`, and originals were deleted in passes D1/D2/D3.
- [x] OVERLAY_FILES loads build → context → index last. Type declarations add `CleanShelfUIContext`/`uiContext`; the two 3B.2 holder keys were already declared in 3B.1, and the public `CS.ui` key diff remains empty.
- [x] Orchestrator ran `powershell -NoProfile -File "tools/gate.ps1" all` twice → `gates failed: 0` (lint 0 errors/219 warnings; typecheck and Prettier clean after LOG formatting). Reviewer round 2 narrow PASS: six `CS.snippets` members resolve in types+forwarders, baseline ACCEPT, evidence chain accepted, and its HEAD spot-checks covered context-menu parts. Reviewer shell was denied throughout; it did not re-run gates.
- [ ] Browser smoke NOT done; deferred to the one final combined test 3D per standing user waiver 2026-12-15. Current proof is static-only: runtime `init()` execution remains unproven.
      **Stop/rollback**: Revert only this slice's diff; recover via `git show HEAD:overlay-index.js`.

---

#### 3B.3: Extract Events + Lifecycle → `overlay-ui-events.js` — implemented 2026-12-15, gates pass, reviewer PASS, browser test deferred final combined test 3D (user waiver)

**Version**: **1.2.23** shipped.
**Depends on**: 3B.1, 3B.2 (all DOM elements, `CS.uiState`, `CS.ui.contextMenu`, `CS.ui.tips` exist).
**Files**: New `overlay-ui-events.js`; edit `overlay-index.js`, `background.js`, `types/cleanshelf.d.ts`.
**Seam**: `CS.uiEvents.init(): void`. Inert module export. Contains all event wiring inside `init` — the moved ranges preserve their original interleaving inside the function, so bare `close()`, `focusPrimary()`, `showMain()` cross-calls remain correct.
**Bulk range inside `init`**: L80–83, L196, L202, L220–226, L228–230, L232–234 (options construction — `showMain` callback closure resolves at call time), L236–276 (focus), L526–584 (showMain, showOptions, close, `host.__csClose`), L586–683 (onKey, onPaste, AbortController, onPageExit, window listeners, `host.__csCleanup`), L686–700 (backdrop events). L722–728 (allTipsBtn wiring, now here instead of 3B.2). Debug conditional L513–523 stays here too.
**State owner**: `CS.uiState.ac` and `.showMain` emitted here; `lastFocusedOverlayEl`, `focusAttempts` local inside `init`.
**Conversions allowed** — exactly this set, no others:

- Local vars from 3B.1/3B.2 accessed inside `init`: read from `CS.uiState` and `CS.ui`: `searchInput`, `tipsPanel`, `contextMenu`, `btnTips`, `host`, `shadow`, `backdrop`, `card`, `mainView`, `footer`, `contentInput`, `titleInput`, `saveBtn`, `cancelEditBtn`, `listEl`, `searchInput`, `btnGear`, `btnDebug`. All resolved via `CS.ui.` or `CS.uiState.` at the top of `init`.
- `tipsPanel.hidden` set/read → `CS.uiState.tipsPanel.hidden` or `CS.ui.tips.hide()` (where intent matches).
- `ctx.*` → `CS.ui.contextMenu.*` (public seam, same contract).
- `contextMenu` element → `CS.uiState.contextMenuEl`.
- `btnTips.contains` → `CS.uiState.btnTips.contains`.
- `optionsBuilt.view` in the moved `allTipsBtn` wiring → `CS.ui.options.view`, preserving the existing `if (allTipsBtn)` null guard.
- `docEl/bodyEl` overflow restores → use `CS.uiState.savedOverflow` values.
- `ac` → `CS.uiState.ac`; `showMain` is emitted as `CS.uiState.showMain` after its definition.
- `host.__csClose = close` and `host.__csCleanup = ...` move unchanged.
  **Index conversion**: delete all moved ranges; add bare `CS.uiEvents.init()` call immediately after `CS.uiContext.init()`. Only compatibility aliases: none needed — `init` uses `CS.ui.*` and `CS.uiState.*` directly.
  **Injection order**: `'overlay-ui-events.js'` after `'overlay-ui-context.js'`, before `'overlay-index.js'`.
  **Execution note**: Insertions were range-compared against the live pre-move index before deletions: cumulative 233/233 nonempty lines identical modulo the listed conversions and `CS.uiState` emissions. Orchestrator comparison caught one doubled-backslash corruption in copied `onKey`; it was fixed before deletion and a single `'\n'` was verified. The index dispatcher is `CS.uiBuild.build(() => CS.uiState.showMain && CS.uiState.showMain());` because `showMain` is emitted by `uiEvents.init()` and build only stores it as the options back-callback, never invokes it during build. `CS.uiEvents.init()` occurs once (L41), and both bootstrap focus calls use `CS.ui.focusPrimary()`. The interim alias block (L15–40) remains for 3B.4 removal; its unused/write-only aliases, including `docEl`/`bodyEl`/`had*`, are the reviewer's cosmetic lint note.
  **Done when**:
- [x] Events file exports only inert `init`; the 290-line module contains all bulk ranges above with only the listed conversions and emissions; `node --check` passes via gates.
- [x] Finisher grep of overlay-index.js finds zero `function onKey`, `function onPaste`, `async function close`, `function showMain`, `function focusPrimary`, `host.__csClose`, `host.__csCleanup`, or `addEventListener`; `CS.uiEvents.init()` occurs once. Index shrank from 330 to 71 lines after D1–D6 deletion chunks.
- [x] OVERLAY_FILES loads build → context → events → index last; public `CS.ui` is unchanged.
- [x] Type declarations add `CleanShelfUIEvents`/optional `uiEvents` and optional `UIState.ac`/`UIState.showMain` holder keys.
- [x] Orchestrator ran `powershell -NoProfile -File "tools/gate.ps1" all` twice → `gates failed: 0` (lint 0 errors/247 warnings, typecheck pass, Prettier clean on touched files and docs). Reviewer PASS on all eight criteria; its gate criterion was UNVERIFIED because shell was denied, and HEAD was not a valid moved-content baseline because it predates F2-era content.
- [ ] Browser smoke NOT done; deferred to the one final combined test 3D per standing user waiver 2026-12-15. Current proof is static-only: runtime `init()` execution remains unproven.
      **Stop/rollback**: Revert only this slice's diff; recover via `git show HEAD:overlay-index.js`.

---

#### 3B.4: Shrink `overlay-index.js` → Bootstrap Shim — implemented 2026-12-15, gates pass, reviewer code criteria PASS (bump-ordering FAIL resolved), browser test deferred final combined test 3D (user waiver)

**Version**: **1.2.24** shipped.
**Depends on**: 3B.1–3B.3 complete (all `CS.uiBuild`, `CS.uiContext`, `CS.uiEvents` exist).
**Files**: Edit `overlay-index.js` only (no new file). Final content:

```
(() => {
  'use strict';
  const CS = globalThis.CleanShelf;
  if (!CS || CS.aborted) return;

  CS.state = CS.createState();
  CS.state.searchQuery = '';
  CS.ui = {};

  CS.uiBuild.build(() => CS.uiState.showMain && CS.uiState.showMain()); // 3B.1 – late-bound dispatcher; showMain emitted by uiEvents.init()
  CS.uiContext.init();                // 3B.2 – wires context menu + tips
  CS.uiEvents.init();                 // 3B.3 – wires events + lifecycle

  (async () => {                      // bootstrap – final side-effects
    try {
      CS.state.settings = await CS.storage.getSettings();
    } catch (err) {
      CS.recordError('settings/load', err);
    }
    CS.options.applySettingsToDom();
    CS.options.syncOptionRadios();
    if (CS.i18n && typeof CS.i18n.applyTranslations === 'function') {
      try { CS.i18n.applyTranslations(); } catch (err) { CS.recordError('i18n', err); }
    }
    await CS.drafts.loadDraft();
    await CS.snippets.load();
    CS.ui.focusPrimary();              // set by 3B.3
    requestAnimationFrame(() => {
      try { CS.ui.focusPrimary(); } catch (_) { /* ignore */ }
    });
  })();
})();
```

**Conversions**: None beyond what each prior slice already converted. `showMain` moved to `CS.uiState.showMain` in 3B.3; the final build call uses a late-bound dispatcher because `uiEvents.init()` emits the callback after build. This is the only finisher change beyond plain deletion.

**Execution note**: `overlay-index.js` shrank 70 → 42 lines: singleton guard; `@type`-preserved `CS.state`/`CS.ui` initialization; late-bound build dispatcher L11, context init L12, events init L13; retained BOOTSTRAP banner and verbatim async bootstrap block (guarded settings/i18n, awaited drafts then snippets, `CS.ui.focusPrimary()` twice). Deleted the `HOST_ID`/`el`/`makeDraftIcons` destructures and full alias block. Finisher greps found zero `el(`, `addEventListener`, `function showMain`/`close`, `const ctx`/`tipsPanel`; `createState()` and `ui = {}` occur once each. Reviewer ACCEPTED all plan-snippet deviations: comments and BOOTSTRAP banner retained; 42 lines vs ~35 from expanded try/i18n formatting. Minor accepted note: `searchQuery = ''` duplicates the `createState` default, is harmless, and preserves original order.

**Review record**: Reviewer C1–C6 code criteria PASS; C7 gate UNVERIFIED because shell was denied. Overall reviewer verdict was FAIL solely because the v1.2.24 bump was absent at review time (expected process order: PASS, then bump); the bump coder had been dispatched in parallel. The bump completed after review and the orchestrator verified v1.2.24 on disk. This is not recorded as an overall reviewer PASS.

**Done when**:

- [x] `overlay-index.js` implements the shim above in 42 lines; `node --check` passes via gates. Reviewer accepted the retained comments/BOOTSTRAP banner and expanded try/i18n formatting versus the ~35-line sketch.
- [x] Grep finds zero `el(`, `addEventListener`, `function showMain`, `function close`, `const ctx`, `const tipsPanel` — all moved.
- [x] `CS.state = CS.createState()` and `CS.ui = {}` are present once each.
- [x] `background.js` OVERLAY_FILES order remains as verified in 3B.3 (no 3B.4 reorder): `'overlay-index.js'` last; previous slice files ordered before it in sequence.
- [x] Orchestrator ran `powershell -NoProfile -File "tools/gate.ps1" all` → all gates failed: 0 (lint 0 errors/220 baseline warnings; interim unused-alias warnings gone; typecheck pass; Prettier clean on CHANGELOG.md and `overlay-index.js`).
- [x] Reviewer C1–C6 code criteria PASS: shim is minimal, shows call chain `state/ui init → build → context → events → bootstrap`, with no residual moved code. C7 gate UNVERIFIED by reviewer (shell denied); overall FAIL was solely bump ordering and is recorded above, not claimed as overall PASS.
- [ ] Browser smoke NOT done; deferred to the final combined test list immediately below per user waiver, never claimed tested. Current proof is static-only: shim runtime execution remains unproven.
      **Stop/rollback**: Revert only this slice's diff; recover via `git show HEAD:overlay-index.js`.

---

#### 3B Final Combined Browser Test (deferred to 3D per standing waiver)

Tick none now. After all 3B sub-slices merge, run once:

- [ ] Open via `Ctrl/Cmd+Shift+K` and toolbar click — identical DOM.
- [ ] Close via Escape (1 press no panels; 2 presses with tips open).
- [ ] Close via backdrop click.
- [ ] Context menu on snippet card right-click → Edit/Delete work.
- [ ] Context menu on folder right-click → Rename/Delete/Sort/Insert Subfolder work.
- [ ] Tips: main context shows main list; folder context shows folder list; Settings All tips shows combined.
- [ ] Tips footer `?` toggle works; outside-click closes tips.
- [ ] Paste outside overlay redirects into focused input; paste inside overlay doesn't leak to page.
- [ ] Page exit (beforeunload/pagehide) flushes draft.
- [ ] No console errors on any step.
- [ ] Shadow DOM isolation holds (no style bleed either direction).

**Stop/Rollback (3B overall)**: If any open/close, context menu, tips, or event wiring regresses, revert the offending sub-slice diff only. **Start gate superseded by user waiver 2026-12-15**: the former “Do not start 3C until combined test passes” requirement is waived so work may proceed autonomously through 3C/3D on static gates and review. Every browser box above remains unchecked and pending the one final combined test; no runtime pass may be claimed before it.

### 3C: Extract CSS — staged source split + deterministic generation

**Version**: **1.2.25**, bumped once only after 3C.2 passes its static gates and independent review. 3C.1 is inert source staging and gets no separate bump; splitting it into two shipped versions would add metadata churn without a second runtime change. **3D remains 1.2.26.**

**Target**: two sub-slices, one checked-in generated runtime file, no runtime loader change.

**Behavior boundary**: `CS.styles = { STYLES, applyStyles }`, `applyStyles(shadowRoot)`, the third position in `background.js` `OVERLAY_FILES`, and all visual behavior stay unchanged. `styles/*.css` becomes source truth; `overlay-styles.js` remains the injected file but becomes generated output. Keeping that output path avoids a new background entry, runtime CSS fetch, `web_accessible_resources`, or a second built-file loader; none is safer here.

**Verified baseline (v1.2.24, read 2026-12-15)**: `overlay-styles.js` is LF-only. Its prefix is L1–13, ending with the opening template delimiter; actual CSS source is L14–1244; L1245 is the closing delimiter, not CSS. The suffix is L1245–1262, with `applyStyles` at L1247–1257, the typedef/export at L1259–1261, and the IIFE close at L1262. There is no `${}` interpolation. The UTF-8 SHA-256 of the concatenated CSS source (L14–1244, without the literal's initial delimiter newline) is **`acd747e8481988adbe12a4b1753b93f91c2e39161a28ac29e17bbe7cc8e93c11`**; the complete original raw literal including that initial newline is **`4180d08cf8e533480d5018506ff512b7dbb16e5ac2653c1d44d9ba9b1286007a`**.

**Hash-definition correction (3C.1, 2026-12-15)**: The two values immediately above are correct only under the original lines-join convention that drops LF bytes; retain them as historical notes, not physical-file hashes. The four physical files concatenated in fixed order with an empty string have SHA-256 **`aa895fa52f466acdd2c67f8a8599c62ebbe84dadcf0d6a9587d045cb416791ae`**. Prefixing that concatenation with exactly one LF equals the original raw `STYLES` literal bytes, whose physical SHA-256 is **`64029dae7f5e4853ed0e1436ef96cb2cea5287ec3ac425a4cc4d939c4d20c9f6`**. The reviewer independently reproduced both hashes and `prefixLF_eq_literal true`; 3C.2 must use physical-byte equality against the legacy literal, not the historical line-join values.

**Conflict/order rule**: do not de-duplicate or reorder. Later duplicates such as `.cs-item`, `.cs-toast`, `.cs-item.cs-dragging`, and `.cs-subfolder-kb` must keep winning. Concatenation order is always **themes → layout → components → overrides**, never filesystem/alphabetical order. Every comparison and error stops the current sub-slice before version metadata changes.

#### 3C.1: Create Verbatim CSS Source Files (implemented 2026-12-15; gates pass; reviewer PASS; inert, no version bump)

**File ownership** — one coder task per file; the four CSS tasks are independent, and all finish before 3C.2:

| File                    | Verbatim source range from pre-3C `overlay-styles.js` | Contents/boundary                                                                                                     |
| ----------------------- | ----------------------------------------------------: | --------------------------------------------------------------------------------------------------------------------- |
| `styles/themes.css`     |                                           **L14–244** | Universal reset, blank line, base tokens, six theme blocks, contrast, size                                            |
| `styles/layout.css`     |                                          **L245–491** | Leading blank, backdrop/card/header/search/panels/forms/buttons, trailing blank                                       |
| `styles/components.css` |                                         **L492–1046** | `.cs-list` through options/footer/tips/debug/context/toast and the four original keyframes                            |
| `styles/overrides.css`  |                                        **L1047–1244** | Duplicate `.cs-item` tail through drag/toast/subfolder/density rules and `.cs-loose-hint`, including final blank line |
| `.prettierignore`       |                                              New file | Ignore `/styles/*.css`; document that these are byte-verbatim generator inputs                                        |

The ranges cover **L14–1244 contiguously with no gap or overlap**. L14–15 must be included because dropping the universal reset/blank would break parity; L1245 stays in the JS suffix because it is `` `; ``, not stylesheet text. Copy bytes verbatim: same LF newlines, comments, whitespace, blank lines, and final newlines. No selector edits, formatting, minification, de-duplication, or reordering. `.prettierignore` is required because the existing Prettier glob includes standalone CSS; formatting those files would invalidate byte parity.

**Static comparison before 3C.2**: read the four physical files as UTF-8 in the fixed order and join with the empty string. The result must have physical SHA-256 `aa895fa52f466acdd2c67f8a8599c62ebbe84dadcf0d6a9587d045cb416791ae`, and that result prefixed by exactly one LF must equal the original raw `STYLES` literal with physical SHA-256 `64029dae7f5e4853ed0e1436ef96cb2cea5287ec3ac425a4cc4d939c4d20c9f6`. Do not trim or normalize either side, and do not use the historical line-join hashes for physical-byte verification. `overlay-styles.js` remains untouched and is still the only runtime stylesheet source in this sub-slice.

**Execution record (2026-12-15)**: Four inert files created at 231/247/555/198 lines in the required order, plus `.prettierignore`; physical concatenation SHA-256 `aa895fa52f466acdd2c67f8a8599c62ebbe84dadcf0d6a9587d045cb416791ae`, and exactly one leading LF plus that concatenation equals the legacy raw literal with SHA-256 `64029dae7f5e4853ed0e1436ef96cb2cea5287ec3ac425a4cc4d939c4d20c9f6` (reviewer reproduced both; `prefixLF_eq_literal true`). Orchestrator `node --check overlay-styles.js` exited 0; orchestrator and reviewer `tools/gate.ps1 all` each reported `gates failed: 0`; reviewer round 1 PASS. Runtime files remain untouched, `styles/*.css` remains unreferenced, no `build.js` exists, and version stays 1.2.24. Browser/visual verification was not run and remains deferred to the final combined test.

**Finisher repair note**: `layout.css` initially had a stray leading space, missing trailing blank, and literal backslash-n; `overrides.css` lacked its trailing blank. Both were repaired and hashes re-recorded, with no content change beyond byte parity.

**Done when**:

- [x] All four files exactly match their assigned contiguous ranges; fixed-order concatenation has the recorded physical CSS hash and matches the original literal under the one-leading-LF comparison.
- [x] `.prettierignore` protects the verbatim inputs; `node --check overlay-styles.js` and `powershell -NoProfile -File "tools/gate.ps1" all` pass.
- [x] `overlay-styles.js`, `background.js`, `manifest.json`, types, and runtime behavior are unchanged; no `build.js` or runtime CSS fetch exists yet.
- [x] Independent reviewer accepts the ranges, byte comparison, cascade order, and lack of runtime edits.
- [ ] No browser/visual box is ticked: all visual verification remains deferred to the one final combined test under the 2026-12-15 waiver.

#### 3C.2: Add `build.js` and Generate `overlay-styles.js` → **1.2.25** (implemented 2026-12-15; static gates and independent review pass; browser/visual verification deferred)

**Version**: **1.2.25** — shipped 2026-12-15 after static gates and independent review; metadata bump verified by the orchestrator on disk before LOG.

**Dependencies and file ownership**: depends on every 3C.1 task. First the `build.js` task creates the generator; then the `overlay-styles.js` task runs it and checks in only generated output. No coder manually edits the generated file, and no other production file is in this sub-slice. Version metadata follows the established release process only after all boxes below except the explicitly deferred browser box pass.

**`build.js` contract**:

1. ESM on the existing Node `>=20` toolchain, using only `node:fs` and `node:path`; run from repository root as `node build.js`. Support `node build.js --check` as a read-only exact-output comparison. Unknown arguments, unreadable/missing inputs, unsafe template-delimiter content, legacy mismatch, or check drift exit non-zero with a clear error and never write output.
2. One fixed ordered input list contains exactly `styles/themes.css`, `styles/layout.css`, `styles/components.css`, `styles/overrides.css`. Read UTF-8 and concatenate with the empty string. Never sort, trim, prettify, normalize EOLs, inject timestamps, escape/interpolate CSS, or derive order from directory contents. Reject a backtick or `${` in source rather than producing a changed or executable template literal.
3. Emit **`overlay-styles.js`** as: one header line `// GENERATED from styles/*.css by build.js — do not edit.`, then the verbatim original prefix L1–13, then the concatenated CSS, then the verbatim original suffix L1245–1262. Thus the runtime still receives the same initial newline, CSS bytes, `applyStyles`, fallback, export, and IIFE closure. No timestamp or environment-dependent text is allowed; repeated builds from identical inputs are byte-identical.
4. **First-write keep-out guard**: if the existing output lacks the generated header, treat it as the legacy original. Extract its raw `STYLES` literal and require exact equality with one LF plus the newly concatenated CSS before any write. On mismatch, leave the original untouched and stop. Once the header exists, CSS source is authoritative and normal builds may regenerate it.
5. `--check` constructs the expected complete output in memory, compares it byte-for-byte with the checked-in output, writes nothing, and fails on any drift. Default generation performs the legacy guard when applicable and writes only after every input and comparison succeeds.

**Execution and failure simulation**: run default generation against the legacy file; the guard must prove the original literal before replacement. Then run `--check`, both syntax checks, and gates. A second default build followed by `--check` proves determinism. If a coder omits the later `.cs-toast` block, the first-write hash/literal comparison fails and no overwrite occurs. If someone later hand-edits generated output, `--check` fails; a normal build restores it from CSS. None of these static proofs demonstrates browser rendering.

**Execution record (2026-12-15; orchestrator/reviewer reports, not rerun in this documentation pass)**:

- `build.js` shipped at 110 lines: ESM, only `node:fs`/`node:path`, fixed `themes -> layout -> components -> overrides` order, empty-string concatenation, backtick/`${` rejection, exit 1 without writes for unknown arguments or unreadable inputs, verbatim embedded PREFIX/SUFFIX, and generator-emitted HEADER.
- Orchestrator runtime proof: `node --check build.js` exit 0; pre-generation `node build.js --check` exit 1 (out of date) with legacy output byte-unchanged; generation wrote HEADER plus the exact pre-3C.2 `overlay-styles.js` bytes; a second build was byte-identical (SHA-256 `77e608850a2ef21187fbf77029e1679f1cc35a33bac40cf918205bb90ccf4f86`); post-generation `--check` exit 0; `--bogus` exit 1; scratch-copy `components.css` tampering produced exit 1/legacy-literal mismatch with legacy output untouched.
- Independent reviewer: **PASS** by static read; runtime/SHA claims remained UNVERIFIED by the reviewer because shell access was denied and were run by the orchestrator. Non-blocking design note: the generator cannot bootstrap a deleted checked-in output.
- Orchestrator gates: `node --check overlay-styles.js` exit 0; `tools/gate.ps1 all` reported `gates failed: 0` (lint baseline: 0 errors, 220 warnings). Milestone 3C is complete; six-theme/font/density visual parity is **not proven** and remains deferred under the batch waiver to one final combined 3D test.

**Done when**:

- [x] `build.js` honors the fixed-order, built-ins-only, verbatim-wrapper, first-write-guard, error/no-write, and `--check` contracts above.
- [x] Generated `overlay-styles.js` has the required header and unchanged `CS.styles`/`applyStyles` tail; its raw literal matches the original raw-literal hash, and `node build.js --check` passes.
- [x] Two consecutive default builds are byte-identical; `node --check build.js`, `node --check overlay-styles.js`, and `powershell -NoProfile -File "tools/gate.ps1" all` pass.
- [x] `background.js`, manifest/CSP, injection order, `overlay-ui-build.js` consumption, and type seams are unchanged; there is no runtime fetch or `web_accessible_resources` addition.
- [x] Independent reviewer passes static parity and generator safety; only then manifest/package/README/CHANGELOG metadata is bumped once to **1.2.25**. Six-theme visual parity is **not yet proven**.

**3C final visual checks — deferred to the single final combined 3D browser test per user waiver**:

- [ ] Default/dark, light, Dracula, Nord, sepia, and dark-sepia each render identically in normal and high contrast; until this runs, six-theme parity remains unproven.
- [ ] Small/default/large font sizes and expanded/compact/minimum densities remain visually identical.
- [ ] Open/close has no FOUC or shadow-host style leakage; drag/insertion/settle states, toast actions, context menus, tips, options, and debug panel retain their styling.
- [ ] The combined browser run has no console errors. These boxes must stay unchecked and must not be inferred from hashes, gates, or reviewer approval.

**Stop/Rollback**: **No pre-3C tag exists.** Stop at the first failed comparison/gate/review or the eventual visual mismatch; revert only the offending sub-slice diff from its immediate pre-slice base. For 3C.1, revert only the new CSS/ignore-file diff. For 3C.2, restore the pre-generation handwritten `overlay-styles.js` and revert its `build.js`/generated-file diff (plus 1.2.25 metadata only if already bumped); do not reset to a milestone tag or discard earlier 3A/3B work. Browser waiver defers testing, not rollback responsibility.

### 3D: Deterministic Overlay Bundle & Injection Switch

**Version**: **1.2.26**, bumped once only after both sub-slices pass their static gates and independent review. The standing waiver permits that release before browser verification; it does not permit claiming browser parity.

**Target**: two ordered sub-slices, one checked-in generated bundle, and one final user-run combined browser session. No intermediate browser requests.

**Verified basis (2026-12-15)**: `background.js` currently lists **23**, not 14 or 24, overlay files. The authoritative order is:

`overlay-constants.js` → `overlay-dom.js` → `overlay-styles.js` → `overlay-i18n.js` → `overlay-state.js` → `overlay-storage.js` → `overlay-toast.js` → `overlay-clipboard.js` → `overlay-drafts.js` → `overlay-snippets-helpers.js` → `overlay-snippets-state.js` → `overlay-snippets-persistence.js` → `overlay-snippets-folders.js` → `overlay-snippets-edit.js` → `overlay-snippets-view.js` → `overlay-snippets-index.js` → `overlay-options.js` → `overlay-debug.js` → `overlay-export-import.js` → `overlay-ui-build.js` → `overlay-ui-context.js` → `overlay-ui-events.js` → `overlay-index.js`.

All 23 currently end in LF and a semicolon-closed IIFE. `overlay-styles.js` is already the generated JavaScript wrapper containing all CSS, so **there is no separate CSS bundle and CSS must not be appended twice**.

**Adjudicated output and default**: emit **`overlay-bundle.js` at repository root and check it in**, like `overlay-styles.js`. Do not use ignored `dist/`; an ignored runtime input would be absent from a fresh clone, and changing ignore rules adds no benefit. `USE_BUNDLE` defaults to **`true`** so 3D delivers the bundle as the production path. Exact reconstruction, syntax checks, and mocked-Chrome injection proofs make that switch statically reviewable; `false` preserves the existing 23-file path for debugging and immediate rollback. Neither proof is a browser pass.

#### 3D.1: Extend `build.js` and Generate `overlay-bundle.js` (no version bump) — **SHIPPED (static gates + review PASS; browser deferred)**

**Dependency and ownership**: depends on 3C.2. One task owns `build.js`; running it also owns the generated `overlay-bundle.js` artifact. Do not edit `background.js`, any overlay source, CSS input, ignore file, manifest, or release metadata in this sub-slice. No coder manually edits either generated output.

**`build.js` extension contract**:

1. Preserve the complete 3C interface: ESM on Node `>=20`, only `node:fs`/`node:path`, and only `node build.js` or `node build.js --check`. Unknown arguments retain the existing failure/usage behavior. Default generation now emits **both** outputs; there is no bundle-specific flag. `--check` is read-only and requires **both** checked-in outputs to match exactly. Existing `overlay-styles.js` generation, legacy guard, diagnostics, and write/check log lines remain intact, with additional bundle-specific messages.
2. Treat the literal `OVERLAY_FILES` array in `background.js` as the single ordered source of truth. Read that array without evaluating JavaScript or discovering/sorting directory contents; reject a missing/ambiguous array or anything other than simple `overlay-*.js` filename strings. For this milestone it must produce exactly the verified 23-file order above. This prevents the bundle and individual fallback lists from silently drifting.
3. Compute `expectedStyles` exactly as 3C does. Because `overlay-styles.js` is both an output and bundle input number 3, use **`expectedStyles` in memory for that bundle entry**, not potentially stale bytes from disk. Every other bundle entry is the exact UTF-8 file content. The legacy-styles guard still runs before any write and wins over generation: mismatch aborts both outputs.
4. Emit exactly one fixed header, `// GENERATED from background.js OVERLAY_FILES by build.js — do not edit.` plus LF, followed by the 23 source strings joined with exactly **one LF** (`\n`). Before generation, require every source to end in LF and its trailing non-whitespace bytes to be `})();`; otherwise fail before either write. The existing semicolon therefore closes every IIFE before the next source can begin, while the source/separator LFs terminate any trailing line comment. Add no separator after the last source and no per-file banners, timestamps, source maps, minification, formatting, trimming, EOL normalization, or final-newline normalization. Existing source comments and bytes remain embedded, with one extra blank line at each boundary; the bundle's final bytes are exactly those of `overlay-index.js` (currently one LF). Do not insert a standalone semicolon separator: an in-memory probe on 2026-12-15 confirmed Prettier removes it, whereas this LF-only form passes `format:check` with the repository configuration.
5. Read and validate every CSS/JS/list input, compute both complete outputs, and perform every guard **before either output is written**. Thus unknown arguments, unreadable/missing inputs, list-parse failure, unsafe CSS, legacy mismatch, or check drift write neither output. Default mode may create a missing bundle but retains 3C's inability to bootstrap a missing `overlay-styles.js`; check mode fails if either output is missing. A second default build from unchanged inputs must be byte-identical.
6. `overlay-bundle.js` is a checked-in runtime file, not disposable `dist/` output. Existing lint/format/typecheck gates therefore cover it; do not add it to ignore files merely to hide generated-code findings. Do not hand-format it to repair a gate—fix the deterministic generator or report the conflict.

**Verification and conflict simulation**: run default generation twice, then `--check`; record before/after hashes and prove the second run changes nothing. Independently reconstruct the expected bundle from the 23 disk files after generation, substituting no content at that point, and require byte equality with `HEADER + sources.join('\n')`. Run `node --check build.js`, `node --check overlay-styles.js`, and `node --check overlay-bundle.js`, then all gates, including Prettier on the checked-in bundle. In a scratch copy, a missing late overlay input must fail before either output changes; a stale CSS/generated-styles state must make `--check` fail without writes. A normal build after a CSS change must update both the styles file and the CSS embedded at bundle position 3 coherently. If only an overlay source changes, styles remain byte-identical and only the bundle changes. Static success still says nothing about browser execution.

**Out of scope**: bundlers, minifiers, dependencies, source edits, a separate CSS artifact, runtime fetch/import, `web_accessible_resources`, `dist/` ignore changes, and automatic runtime fallback.

**Done when**:

- [ ] Default `node build.js` writes both outputs; `node build.js --check` validates both read-only; all 3C styles behavior and guards remain intact.
- [ ] The bundle uses the exact 23-file `background.js` order, fixed header/separator, in-memory `expectedStyles` at position 3, and no duplicate CSS; independent byte reconstruction passes.
- [ ] Two builds are deterministic; scratch failure cases write neither output; both relevant syntax checks and `tools/gate.ps1 all` pass.
- [ ] Generated `overlay-bundle.js` is present at root, unignored, and included in the sub-slice diff; `background.js` and all runtime sources remain unchanged.
- [ ] Independent reviewer passes 3D.1. No browser/runtime claim is made; visual and execution verification remains deferred and unticked below.

#### 3D.2: Add `USE_BUNDLE` to `background.js` → **1.2.26** — **SHIPPED (static gates + mocked-Chrome proof + review PASS; browser deferred)**

**Dependency and ownership**: starts only after 3D.1 gates and review pass. One task owns `background.js` only; it must not edit `build.js`, generated outputs, or release metadata.

**Required seam and branch logic**:

1. Keep the existing pure literal named **`OVERLAY_FILES`** unchanged and in the same 23-file order so the 3D.1 generator contract remains valid. Add `const USE_BUNDLE = true;` and a separate selected array: bundle mode is exactly `['overlay-bundle.js']`, individual mode is exactly `OVERLAY_FILES`. `chrome.scripting.executeScript` consumes only that selected array. Do not replace `OVERLAY_FILES` itself with a conditional expression.
2. Both toolbar and command listeners continue through `toggleOverlay`; target resolution, warning text, and injection timing remain unchanged. The flag is a source-time debugging switch, not a storage setting or user preference. Changing it requires reloading the extension/service worker.
3. There is **no automatic fallback** after a bundle injection error. The existing catch logs the warning and performs no second injection, avoiding duplicate/partial overlay execution. A developer must explicitly select `false` and reload. The flag alone chooses the mode; no implicit file-existence or runtime probe overrides it.

**Execution record (3D.2 implemented; static + mocked proof only)**: `background.js` keeps the pure 23-entry `OVERLAY_FILES` literal (L1-25) unchanged; L26 adds `const USE_BUNDLE = true;` and L27 `const SELECTED_OVERLAY_FILES = USE_BUNDLE ? ['overlay-bundle.js'] : OVERLAY_FILES;`. The single `chrome.scripting.executeScript` call consumes `files: SELECTED_OVERLAY_FILES`; both listeners still route through `toggleOverlay`, and the active-tab fallback plus warning text are unchanged. No automatic fallback, retry, or runtime probe was added. An ephemeral `node:vm` mocked-Chrome harness (temp only, deleted afterwards) proved on the shipped source: true mode injects the single bundle for both action and command with correct targets; an unknown command injects nothing; an in-memory `false` variant injects exactly the 23 files in order on both paths; a rejected injection yields exactly one attempt and one warning with no fallback; an undefined tab query falls back and still injects the bundle. The reviewer independently re-ran its own harness with the same assertions, plus `node --check`, prettier, `tools/gate.ps1 all` (gates failed: 0), and `node build.js --check` (both outputs up to date); verdict PASS. Milestone 3D is complete in static terms. Version metadata for 1.2.26 is verified on disk by the orchestrator at LOG time. Browser parity is explicitly **unproven**; no runtime or visual claim is made here.

**Static and mocked-Chrome proof**: run `node --check background.js`, `node build.js --check`, and all gates. In an ephemeral Node `node:vm` harness (no committed test file or dependency), evaluate the real background source with mocked Chrome listeners/scripting APIs. Test the source as shipped and an in-memory copy whose single `true` flag token is changed to `false`. For each mode, invoke both toolbar and command paths and assert the exact target and files array: one root bundle when true, all 23 files in the verified order when false. Also mock injection rejection and assert one warning/one attempt, never a fallback injection. This executes only the background selection logic, not the overlay in a browser.

**Done when**:

- [x] `USE_BUNDLE=true` selects only `overlay-bundle.js`; `false` selects the unchanged 23-file array; both event paths use the same selection and no automatic fallback exists.
- [x] The literal `OVERLAY_FILES` generator seam and all other background behavior remain unchanged; no manifest/CSP/permission or generated-file edit occurs.
- [x] Both in-memory flag variants pass the mocked-Chrome assertions, `node --check background.js`, `node build.js --check`, and `tools/gate.ps1 all`.
- [x] Independent reviewer passes 3D.2 and confirms bundle/individual order equivalence against 3D.1 reconstruction.
- [ ] Browser behavior remains explicitly unproven and all browser boxes below stay unticked until the user's one final combined session.

**Release bookkeeping after 3D.2 static acceptance**: bump once to **1.2.26** in `manifest.json`, `package.json`, `package-lock.json`, and the `README.md` badge, and add one accurate `CHANGELOG.md` entry. These are separate one-file edits after implementation/review, not parallel edits shared with either coder task. The changelog must describe static verification and must not claim the deferred browser pass.

#### 3D Final Combined Browser Test — user-run once, no earlier requests

**Outcome (2026-12-15, user reports):** core flows OK — "rest OK." Four defects were found: (1) tips popup text layout not clean in any tips popup; (2) outside click does not dismiss tips (only ESC); (3) no move-to-another-folder command for snippets (right-click menu requested + tip); (4) subfolder delete prompt lacks a "double-click to rename" hint line. All four were fixed in 3E (v1.2.27), and the affected-area retest passed with blanket in-browser confirmation, not per-item sign-off. Only the bundle-mode combined box is ticked on that basis; the other two test boxes remain unticked.

- [x] Bundle-mode combined checklist (core flows reported OK earlier; all four 3E defects fixed and affected-area retest passed by blanket user confirmation).
- [ ] USE_BUNDLE=false individual-mode parity comparison (NOT yet run by user).
- [ ] Missing/corrupt bundle not silently masked by individual-file injection (NOT yet run).
- [ ] The two unticked scenarios above still require real browser runs; neither `USE_BUNDLE=false` parity nor missing/corrupt-bundle behavior is verified, so "both modes work" remains unproven despite static gates, reviewer approval, and the bundle-mode retest.

**Stop/Rollback**: **No pre-3D tag exists.** Stop at the first failed comparison, gate, review, or eventual browser check. For a 3D.1 failure, revert only the `build.js` extension and new bundle artifact from the immediate pre-3D.1 base, restoring `overlay-styles.js` only if this slice changed it. For a bundle-only injection failure, revert only the 3D.2 `background.js` diff to restore the pre-3D.2 individual-file path; retain 3D.1 for diagnosis unless the milestone is abandoned, in which case revert that slice separately. Reverse only 1.2.26 metadata if already bumped. Never reset to a milestone tag or discard 3A/3B/3C or unrelated work.

### 3E: Post-Final-Test Fixes (v1.2.27) — implemented/static-verified/reviewed 2026-12-15; affected-area browser retest passed by blanket user confirmation 2026-12-15

**Version**: **1.2.27**, bumped once after all sub-slices pass static gates + independent review; then one affected-area user retest.
**Spec**: `docs/SPEC.md` Feature F3.
**Shared ownership rule**: `overlay-ui-context.js` and `overlay-i18n.js` are each touched by ONE task only (all edits serialised inside that task) so no two tasks share a file.

**Execution record (2026-12-15 22:02 +03:00; static + mocked/gate evidence + independent review only)**: 3E.1–3E.7 were implemented across disjoint CODER passes with the exact file ownership below. Orchestrator checkpoint: Prettier `--write` on touched files; `node --check` clean on all four touched JS files; `node build.js` regenerated `overlay-styles.js` and `overlay-bundle.js`; `node build.js --check` reported both up to date; `tools/gate.ps1 all` reported `gates failed: 0` after also formatting `docs/ROADMAP.md` and `docs/SPEC.md` (required for `format:check`). Independent reviewer PASSed F3A/F3B/F3C/F3D and regression checks: `overlay-ui-events.js` ESC path untouched; tips dismissal cannot fight trigger/panel; `clearMoveDestinations()` runs in both `ctx.show` and `ctx.hide`; same-folder/no-subfolder move is a silent no-op; drag-drop toast parity holds (the `UNFILED` early return makes the old unreachable toast moot); EN/TR key sets are identical; `sanitizeHtml` remains applied. Reviewer shell gates were permission-denied, so gate evidence is the orchestrator's run, not a reviewer rerun. Version metadata 1.2.27 is verified on disk at `manifest.json:4`, `package.json:3`, `package-lock.json:3` and `:9`, the README badge, and CHANGELOG `## v1.2.27` above `## v1.2.26`. **Browser affected-area retest was not done at that checkpoint; its later outcome is recorded below.** The tips-layout root cause was pinned to CSS; the user screenshot was unviewable, so A1 visual acceptance rested on the user's retest, not static inspection.

**Sub-slice order and file ownership (serial where a file recurs):**

1. [x] **3E.1 — Tips CSS fix** → `styles/components.css` only. Independent. Done when: `.cs-tip` is block+relative/padding-left and `.cs-tip::before` absolute bullet; warning variant clears bullet; `.cs-tips-panel` width `min(340px, calc(100vw - 32px))`; `node build.js` regenerates `overlay-styles.js` byte-clean and `node build.js --check` passes; no JS edited in this task.
2. [x] **3E.2a — Move mutation** → `overlay-snippets-folders.js` only. Independent (seam fixed in SPEC F3C.3). Done when: `moveSnippetToFolder(snippetId, targetFolderName)` added and exported on `CS.snippetsFolders` (10→11 members) (erratum: pre-3E count 9; shipped count 10) mirroring the drag-drop sequence (root via `UNFILED`, delete subfolder, `updatedAt`, `sortOrder=-1`, `enqueueWrite`→`CS.snippetsPersistence.load()`, toast `toast_moved_main`/`toast_moved`, error `move`+`err_save`); reviewer diff confirms body matches cited drag sequence.
3. [x] **3E.2b — Drag routes through shared fn** → `overlay-snippets-view.js` only. Depends on 3E.2a. Done when: `bindFolderDragDrop` drop handler calls `await CS.snippetsFolders.moveSnippetToFolder(...)`; `UNFILED` early-return and dragover/dragleave highlight unchanged; subfolder header drop and list root-drop handlers untouched.
4. [x] **3E.4 — i18n keys** → `overlay-i18n.js` only. Independent. Done when: EN+TR add `menu_move_folder`, `menu_move_root`, `tip_move`; `confirm_delete_subfolder` gains a trailing "double-click to rename" line in both locales without altering the delete sentence; no raw-key fallback.
5. [x] **3E.3 — Tips dismissal + Move menu + tip** → `overlay-ui-context.js` only. Depends on 3E.2a (function) and 3E.4 (labels/text). Done when: shadow-root capture `pointerdown` hides tips when target outside `tipsPanel` and outside `CS.uiState.btnTips` (trigger toggle preserved, panel clicks don't close); new `moveItem` shown only for `targetType==='snippet'` swaps the single menu box to a destination list (Back + Unfiled + sorted `CS.state.folders`) calling `CS.snippetsFolders.moveSnippetToFolder` then hiding; both picker and item reset in `ctx.show`/`ctx.hide`; `tip_move` added to `TIPS_MAIN` (and thus All tips); reviewer confirms no context-menu/backdrop regression.
6. [x] **3E.5 — Types** → `types/cleanshelf.d.ts` only. Depends on 3E.2a. Done when: `CleanShelfSnippetsFolders` declares `moveSnippetToFolder: (snippetId: string, targetFolderName: string) => Promise<void>` matching the implementation; `npx tsc --noEmit` passes.
7. [x] **3E.6 — Regenerate + gates** → generated `overlay-styles.js`, `overlay-bundle.js` (build). Depends on 3E.1, 3E.2b, 3E.3. Done when: `node build.js` regenerates both; `node build.js --check` passes; `powershell -NoProfile -File "tools/gate.ps1" all` → `gates failed: 0`; git diff shows generated files changed only from source edits.
8. [x] **3E.7 — Release metadata** → `manifest.json`, `package.json`, `package-lock.json`, README badge, `CHANGELOG.md`. Depends on 3E.6 + reviewer PASS. Done when: version 1.2.27 in all four; one CHANGELOG entry describing the four fixes and honestly noting static/review vs retest status.

**Reviewer (independent, read-only)** completed after 3E.6 and before 3E.7: fresh read of every diff against `docs/SPEC.md` F3 returned PASS per F3A–F3D plus the regression checks above. Reviewer shell gates were permission-denied; gate evidence is the orchestrator's run.

**User retest (affected areas only — everything else reported OK):** completed 2026-12-15.

- [x] Tips layout clean (no fragmented words / horizontal scroll) in main, folder, and All-tips popups.
- [x] Outside click closes tips; `?` still toggles; panel clicks stay open; ESC still closes.
- [x] Snippet right-click → Move to folder… → Unfiled/folders/Back shown; moving works, persists across reopen/reload, correct toast.
- [x] Folder drag-drop still moves a snippet (path refactored).
- [x] Subfolder right-click delete prompt shows the extra rename-hint line (EN and TR).

**User retest outcome (2026-12-15):** "Looks behaves expected good. If I missed anything, time tell rest." All five boxes above are ticked from this blanket in-browser confirmation of the affected areas; per-item sign-off was not given.

**Stop/Rollback**: revert only the failing sub-slice's own file from its immediate pre-slice base; regenerate `overlay-styles.js`/`overlay-bundle.js` after any revert so the bundle matches source; reverse only 1.2.27 metadata if bumped. Never reset to a milestone tag or discard 3A–3D.

## Milestone 4: Test Coverage

**Target**: 1 session
**Depends on**: Milestone 3 complete (modular code is testable)

**Done when**:

- [ ] Vitest configured for JSDOM environment (`vitest.config.js`)
- [ ] Unit tests for: `storage`, `i18n`, `drafts`, `clipboard`, `export-import`, `constants`
- [ ] Integration tests for: snippet CRUD, folder operations, drag-drop logic (mocked DOM)
- [ ] `npm test` runs all tests and passes
- [ ] Coverage threshold: 70% for tested modules
- [ ] Tests run in CI (GitHub Actions or similar)

**Verification Gates**:

- `npm run lint` — 0 errors
- `npm run format:check` — pass
- `npm run typecheck` — 0 errors
- `npm test` — all pass, coverage >= 70%

**Out of Scope**: E2E browser tests (Playwright/Puppeteer) — JSDOM unit/integration only.

## Milestone 5: Performance & UX Polish (Stretch)

**Target**: 1 session
**Independent**: Can be done anytime after Milestone 1

**Done when**:

- [ ] Virtualized list rendering for >100 snippets (IntersectionObserver or simple windowing)
- [ ] Keyboard navigation: ArrowUp/Down, Home, End, Enter to copy, Escape to close
- [ ] Search highlighting: wrap matching text in `<mark>` in snippet cards
- [ ] Focus management audit: every action restores focus to logical element
- [ ] No regression in existing features
- [ ] Lint/typecheck/format:check pass

**Verification Gates**:

- `npm run lint` — 0 errors
- `npm run format:check` — pass
- `npm run typecheck` — 0 errors
- Manual browser smoke: 500+ snippets load fast, keyboard nav works, search highlights, focus correct

## Rollback Strategy

- Each milestone committed separately with descriptive messages
- `git tag milestone-1-security`, `milestone-2-tooling`, `milestone-2.5-reviewer-fixes`, `milestone-2.6-data-safety`, `milestone-3a-snippets-split`, `milestone-3b-index-split`, `milestone-3c-css-extract`, `milestone-3d-build-script`, `milestone-4-tests`, `milestone-5-perf-ux`
- If any milestone breaks production behavior: `git checkout <tag>` and re-plan
- `docs/LOG.md` appended with summary after each milestone

## Dependencies

- Milestone 1 blocks nothing (pure fixes)
- Milestone 2 enables Milestone 3 (linting validates splits)
- Milestone 2.6 (Data Safety) blocks Milestone 3 (must have clean lint/typecheck + error surfacing before splitting)
- Milestone 3 enables Milestone 4 (modular code is testable)
- Milestone 5 independent, can be done anytime after 1

## Milestone 6: Review Round 2 Fixes (target 1.2.28) — REVISION 2, authoritative

Contracts: `docs/SPEC.md` "Review Round 2 (v1.2.28): Data-Integrity, Drag-Drop, Trust, Tooling — REVISION 2 (authoritative)". This Milestone 6 replaces ALL earlier Milestone 6 slices/revisions (old 6.1, 6.1a, 6.1R, 6.1S3R, 6.2–6.6 and old Waves block are removed — nothing in them applies). Binding user decisions: **D-1** one queue/cache never input/ASCII `.toLowerCase()` reserved check/import overwrite-by-id stays; **D-2** no features, no new deps, existing repo files only; **D-3** honesty in docs/comments, never claim "fully secure/tested"; **D-4** `startEdit`/`cancelEdit` stay SYNCHRONOUS `=> void` (async conversion forbidden/reverted).

### Verified working-tree status at planning time (so coders continue, not redo or revert good work)

- **S5 items mostly landed on disk** (uncommitted working tree): D1 backslash check (`build.js:99-101`), D2 partial pid-temp write+rename (`build.js:218-246` — upgraded by F-O to `.bak-<pid>` rename restore), D3 `npm` guard (`tools/gate.ps1:24-29`), D4 CSS dedupe (`styles/overrides.css`), D5 single language group (`overlay-options.js:122`), D6 keys removed EN+TR, D7 `$` replacer fixed (`overlay-i18n.js:342`), and `err_folder_reserved` already added EN+TR (`overlay-i18n.js:134,291`). S5 verifies these read-only where outside its files.
- **S1 partially landed on disk** in `persistence.js`, `folders.js`, `edit.js` (and wrapper `overlay-ui-context.js` which stays UNTOUCHED now): main mutator reads mostly moved inside `enqueueWrite`, `moveSnippetToFolder` already exported (10 `folders` members — so `overlays.md` `(9 members)` is stale), but two-key writes are still sequential `saveSnippets`+`saveFolders`, `handleSave` still reads live `CS.state.editingSnippetId` in queue and has `saveBtn`-only re-entrancy guard, `deleteFolder` Undo uses pre-confirm `toDelete`, Undos lack id-dedupe/inner `try/catch`, case-only rename still blocked at `folders.js:144`, `persistence.js:189` ignores `clearDraft` failure, and error catches double-toast `writeWithError`.
- **`startEdit`/`cancelEdit` are ALREADY synchronous on disk** (`overlay-snippets-edit.js:53,84` call `clearDraft()` without `await` and focus synchronously at `:81,102`); `types/cleanshelf.d.ts:177-178,226-227` are ALREADY `=> void`; `view.js:303` and `ui-context.js:241` already call `startEdit` without `await`. Per D-4 KEEP sync — only `edit.js:108` drops `await` on `cancelEdit` and `edit.js:79,101` use `void CS.drafts.clearDraft()`.
- **S3 `isTrusted` guards already on disk** in `overlay-ui-events.js` (`:167` `onKey`, `:221` `onPaste`, `:251` `onPageExit` with `!e ||`). S3 keeps them and adds F-G close check, F-L cleanup/liveness, F-M shadow bubble stoppers in its 3 owned files.
- **S2 NOT started on disk**: `getFolders` still `catch { return []; }` at `overlay-storage.js:155-157`; no `writeBoth`; import still unqueued sequential writes; export still reads `CS.state` and appends `<a>` to host/body; clipboard fallback still appends `<textarea>` to host/body; `types/cleanshelf.d.ts` unchanged.
- **S4 NOT started on disk**: C1–C4 and `view.js` F-C read-outside-queue sites all still present (`view.js:53,93,114` reads outside queue; root drops `:526,:705` still inline `delete dragged.subfolder`; `maxOrder` folder-blind; regex `/\\{count\\}/` at `:733`).
- Version still `1.2.27` in `manifest.json:4`, `package.json:3`, `package-lock.json:3,9`, `README.md:3` (S6 bumps once, last).

### Slice Table (strict ownership — files pairwise disjoint across ALL 6 slices, not just within a wave)

Every slice edits ONLY files in its Exclusive files list. Intersection of Exclusive file lists of any two distinct slices is **EMPTY** (zero shared source, type, CSS, script, or doc files across all waves — orchestrator never has to serialize two slices on a shared file). `overlay-styles.js` and `overlay-bundle.js` appear in NO slice's Exclusive list — they are orchestrator-only build outputs.

| Slice  | Wave                                                               | Exclusive files (only files coder may edit)                                                                                                                 | Findings owned (single accountable slice; F-A…F-Q each listed exactly once below) | Round-1 / legacy items in scope                                                                                                                                                                                                                                                            |
| ------ | ------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **S1** | 1                                                                  | `overlay-snippets-persistence.js`, `overlay-snippets-folders.js`, `overlay-snippets-edit.js`                                                                | **F-D, F-E, F-F, F-P** (4)                                                        | A1 (S1 3 files), A2 (verify), A4, A5, sync `startEdit`/`cancelEdit` per D-4                                                                                                                                                                                                                |
| **S2** | 1                                                                  | `overlay-storage.js`, `overlay-export-import.js`, `overlay-clipboard.js`, `types/cleanshelf.d.ts`                                                           | **F-A, F-B, F-H, F-I, F-J, F-K, F-Q** (7)                                         | A3, S-I `writeBoth` seam, S-G (`getFolders` throws; `getSnippets` verified non-swallowing); `overlay-debug.js` NOT edited (zero diff required)                                                                                                                                             |
| **S3** | 1                                                                  | `overlay-ui-events.js`, `overlay-drafts.js`, `overlay-snippets-state.js`                                                                                    | **F-G, F-L, F-M** (3)                                                             | B1 guards preserved (already on disk); N4/N4-b verified Discard behavior kept explicitly; F4-3 timing unchanged while connected (only disconnect bail); `tickEdgeScroll` disconnect stop in `snippets-state.js`                                                                            |
| **S4** | 1                                                                  | `overlay-snippets-view.js`                                                                                                                                  | **F-C** (1)                                                                       | C1, C2, C3, C4; A1 `view.js` sites; applies subfolder Undo id-dedupe rule in `view.js` (F-D finding owner is S1)                                                                                                                                                                           |
| **S5** | 1                                                                  | `build.js`, `tools/gate.ps1`, `styles/overrides.css`                                                                                                        | **F-O** (1)                                                                       | F-O build backup/restore; verify D1–D7 already on disk (D5/D6/D7 verified read-only — S5 NEVER edits `overlay-options.js` or `overlay-i18n.js`); planner writes gate protocol in ROADMAP                                                                                                   |
| **S6** | 2 (LAST — after Wave 1 merged, built, gate-green, reviewer-passed) | `docs/how-it-works/overlays.md`, `manifest.json`, `package.json`, `package-lock.json`, `README.md`, `CHANGELOG.md`, `overlay-i18n.js`, `overlay-options.js` | **F-N** (1 — accepted residual documented)                                        | Version 1.2.28 (5 values) + CHANGELOG; `opt_data_hint` EN+TR + options literal honesty; `overlays.md` `10 methods` & folders `10 members`, stale import-queue gap & "never swallowed" removal, R1–R6 residual section; docs for D8/F4-1/F4-2/F4-3 dispositions; F-M residual R1 doc mirror |

Ownership arithmetic check for F-A…F-Q (17 findings): S1 {D,E,F,P} = 4, S2 {A,B,H,I,J,K,Q} = 7, S3 {G,L,M} = 3, S4 {C} = 1, S5 {O} = 1, S6 {N} = 1. Sum = 4+7+3+1+1+1 = **17**, union = {A,B,C,D,E,F,G,H,I,J,K,L,M,N,O,P,Q}, pairwise disjoint. Verified.

Consumer obligations across exclusive files (how cross-file findings stay single-owner yet complete): when an owned rule also governs code inside another slice's exclusive file, the SPEC module contract for THAT file states the exact code to write and THAT slice's Done-when checks its own file. In particular:

- S1 implements in its own 3 files: `getFolders` rejection catch behavior + `load()` `load_failed`/`null`/no-write/no-retry behavior (SPEC F-A audit rows 1–5 & F-Inv4); `writeBoth` in `handleSave`, `renameFolder`, `deleteFolder`, `deleteFolder` Undo and `csStorageToastShown` single-toast guards in all catches (SPEC F-Inv3/F-Inv5); subfolder-part-free F-D Undo rules in `folders.js` and `edit.js`; consumes `clearDraft(): Promise<boolean>` from S3 by contract (S3 implements it in same Wave 1). S1 never edits `storage.js`, `types`, `drafts.js` or `view.js`.
- S4 applies F-D subfolder Undo id-dedupe/try/catch in `view.js` (checked in S4 Done-when #5) — F-D finding owner remains S1.
- S3's `flushDraft`/`clearDraft` boolean contract is consumed by S1 `handleSave` and by `overlay-toast.js` Undo callers (already ignore return safely); S3 never edits `persistence.js`.
- S5's `writeBoth`-style build helpers are local to `build.js` (private functions in `build.js`, NOT on `CS.*`); no slice depends on new build exports.
- `overlay-debug.js` is in NO slice's Exclusive list — zero diff required from everyone (SPEC F-A row 7 explains why guarding it would cause a false PASS).

### Waves & serialization

- **Wave 1 — run in parallel (5 coders): S1 ∥ S2 ∥ S3 ∥ S4 ∥ S5.** All five Exclusive file sets are pairwise disjoint (verified above: S1 3 files, S2 4 files, S3 3 files, S4 1 file, S5 3 files = 14 distinct files). Cross-slice calls (`CS.storage.writeBoth`, `clearDraft(): Promise<boolean>`, `err_folder_reserved` i18n key, `CS.snippetsFolders.moveSnippetToFolder` existing 10th export) are FIXED by SPEC signatures and all present in merged integration tree — coders code against SPEC signatures without waiting on sibling branches. `err_folder_reserved` and `moveSnippetToFolder` already exist on disk today.
- **Wave 1 merge & integration gate (orchestrator only):** merge all five Wave 1 slices into ONE integration branch/tree. Merge generated files (`overlay-styles.js`, `overlay-bundle.js`) by REGENERATING them (never hand-merge or accept a coder's copy — coders were forbidden to touch them, so take ours/HEAD then regenerate). Run Gate Protocol G-3 + G-4 + G-5 once, serialized, then dispatch independent reviewer on merged Wave 1 diff. Do NOT start S6 before reviewer pass on Wave 1 (reviewer findings on Wave 1 code can be fixed by a targeted follow-up in the owning file's slice before S6 so S6's CHANGELOG/docs describe final truth).
- **Wave 2 — run alone (1 coder): S6.** After S6 edits (which DO touch `overlay-i18n.js` and `overlay-options.js`, both inside `overlay-bundle.js`), orchestrator MUST run Gate Protocol G-3 again in full (prettier → `node build.js` → `node build.js --check` → `tools/gate.ps1 all`) + G-4 checks, then final independent reviewer pass.
- Explicit answer to orchestrator's shared-file question: **NO file is shared by two slices in Exclusive file lists** (across ALL waves). Only shared outputs are generated `overlay-styles.js` and `overlay-bundle.js`, serialized by rule (orchestrator-only regeneration after each wave merge). `docs/LOG.md` / `docs/CHANGES.md` are orchestrator-only workflow logs — no coder slice lists them.

### Gate Protocol (written ONCE here — applies to every slice; slices reference IDs and do not repeat it)

- **G-1 Coder boundaries (every slice):**
  - Edit ONLY files in own Exclusive files list. Zero new repo files (no test scripts, fixtures, or config files added to repo). Zero new dependencies; zero new i18n keys; zero new storage keys.
  - NEVER edit `overlay-styles.js` or `overlay-bundle.js` by hand and NEVER run `node build.js` (with or without args — coder never builds). NEVER run `tools/gate.ps1` on an unmerged slice branch (cross-slice seams are integrated by orchestrator).
  - NEVER touch zero-diff files: `overlay-debug.js`, `overlay-snippets-index.js`, `overlay-snippets-helpers.js`, `overlay-state.js`, `overlay-constants.js`, `overlay-toast.js`, `overlay-ui-build.js`, `overlay-ui-context.js`, `overlay-index.js`, `background.js`, `tsconfig.json`, `package.json` (except S6 version field), `package-lock.json` (except S6 two version fields). Exception within S3: `overlay-snippets-state.js` is in S3's list ONLY for `tickEdgeScroll` guard + comment (`enqueueWrite` and exports unchanged).
  - Do NOT revert or overwrite other Wave 1 slices' edits already in the shared working tree. If coders share one working directory rather than separate worktrees, each coder touches ONLY own Exclusive files with targeted edits (never `git checkout -- .`, never `git restore` of whole files they don't exclusively own, never `prettier --write .` across repo).
- **G-2 Coder self-check (only allowed checks coders run):**
  - Syntax: `node --check <each edited .js file>` (exit 0). For `types/cleanshelf.d.ts` (S2 only): `npx tsc --noEmit --skipLibCheck` optional — orchestrator runs full `typecheck` at gate anyway.
  - Targeted `rg` greps from own Done-when that reference ONLY own Exclusive files (plus explicit read-only greps listed in S5 where stated). Report exact command output in brief.
  - Per user rule (`docs/INTERVIEW.md:64-66`): coders run only the exact check command(s) named in brief; if a check is blocked, stop and report one line — no retries, no permission workarounds. Orchestrator runs everything else at checkpoints.
- **G-3 Orchestrator serialized build & static gate (run strictly in order, ONCE per wave after merging ALL slices of that wave — never concurrent, never two terminals):**
  1. Format sources BEFORE building (so generated bundle is built from formatted sources and `format:check` stays clean; NEVER pass generated files to prettier):
     - After Wave 1 merge, run `npx prettier --write` with this explicit file list:
       `overlay-snippets-persistence.js overlay-snippets-folders.js overlay-snippets-edit.js overlay-storage.js overlay-export-import.js overlay-clipboard.js overlay-ui-events.js overlay-drafts.js overlay-snippets-state.js overlay-snippets-view.js build.js styles/overrides.css types/cleanshelf.d.ts`
       (Do NOT run prettier on `tools/gate.ps1` — not a prettier language; `tools/gate.ps1` is untouched or plain ASCII.)
     - After Wave 2 (S6) merge, run `npx prettier --write docs/how-it-works/overlays.md README.md CHANGELOG.md manifest.json package.json package-lock.json overlay-i18n.js overlay-options.js` (and `npx prettier --write docs/SPEC.md docs/ROADMAP.md` only if orchestrator edited them).
  2. `node --check build.js` (sanity before executing build) then ONE serialized `node build.js` — regenerates `overlay-styles.js` and `overlay-bundle.js` from merged sources. Exit code must be 0.
  3. `node build.js --check` — must print both `up to date` lines and exit 0. Writes nothing.
  4. `tools/gate.ps1 all` (in PowerShell; non-interactive equivalent `powershell -NoProfile -ExecutionPolicy Bypass -File tools/gate.ps1 all`) — must print `gates failed: 0` and exit 0 (`lint` 0 errors, `typecheck` 0 errors, `format:check` clean).
  5. Run G-4 AST verifier and G-5 mock harnesses (harness files written by orchestrator ONLY in OS temp directory `C:\Users\W11 Custom\AppData\Local\Temp\opencode\cs-m6\` — outside repo — executed via `node <temp-path>`). All assertions must pass.
  6. Check repo cleanliness/scope: `git status --porcelain` shows NO untracked files inside repo and modified files ⊆ union of wave Exclusive files + `{overlay-styles.js, overlay-bundle.js}` (+ `package-lock.json` only in S6 wave; `docs/LOG.md`/`docs/CHANGES.md` only if orchestrator wrote them). Also `git diff --exit-code HEAD -- overlay-debug.js overlay-snippets-index.js overlay-snippets-helpers.js overlay-ui-context.js` → exit 0 (note: `overlay-ui-context.js` WAS modified by pre-existing Wave 1 partial work before this plan — for `overlay-ui-context.js` require NO NEW diff beyond pre-plan snapshot `git diff` hash captured by orchestrator at dispatch time; all other named files have `HEAD` diff = 0 and must stay 0 — `overlay-debug.js` explicitly must equal HEAD).
  7. After G-3.1–G-3.6 pass: independent reviewer pass on merged diff. Only after Wave 1 reviewer PASS may S6 dispatch.
- **G-4 Mechanical AST & source verifier (orchestrator runs from temp script using repo `typescript` package — `ts.createSourceFile(fileName, text, ts.ScriptTarget.ES2022, true, ts.ScriptKind.JS)`):**
  - Target 5 files `M = [overlay-snippets-persistence.js, overlay-snippets-folders.js, overlay-snippets-edit.js, overlay-snippets-view.js, overlay-export-import.js]`:
    - Compute callback ranges of every `enqueueWrite(...)` call whose callee text ends with `enqueueWrite` (argument 0 arrow/function body `[pos, end]`).
    - A node is `inQueue` iff its `[getStart(), end]` is contained in at least one such callback range; innermost callback = smallest containing range.
    - Assert for EVERY call to `CS.storage.getSnippets` / `getFolders` / `saveSnippets` / `saveFolders` / `writeBoth` in all 5 files: `inQueue` is TRUE (100% inside queue — zero exceptions).
    - Assert inside EVERY `enqueueWrite` callback range: 0 nested `enqueueWrite` calls; 0 `load` calls on `CS.snippetsPersistence` or `CS.snippets` (property access `.load` call); 0 calls to `CS.drafts.clearDraft` or `CS.drafts.flushDraft`; 0 direct `chrome.storage.local` calls.
    - Assert for EVERY save call (`saveSnippets`/`saveFolders`/`writeBoth`): inside its INNERMOST enclosing `enqueueWrite` callback there is at least one `getSnippets` or `getFolders` call whose `getStart()` is strictly less than the save's `getStart()` (read precedes write in same unit).
    - Assert NO `enqueueWrite` callback range contains BOTH a `CS.storage.saveSnippets` call and a `CS.storage.saveFolders` call (no sequential pair writes — `writeBoth` only).
    - In `view.js` `enqueueWrite` callbacks: 0 `.dataTransfer` accesses and 0 `.draggingSnippetId` property accesses.
    - In `persistence.js` `enqueueWrite` callbacks: 0 `.editingSnippetId` property accesses.
    - Assert `saveSnippets`/`saveFolders`/`writeBoth` are called directly within their queue callback (enclosing function of each save call is the queue callback function itself or nested `if`/`for` blocks inside it — if nearest enclosing FunctionLike is NOT the queue callback function itself, FAIL: prevents hiding writes in helper closures).
  - `overlay-storage.js` checks: `getFolders` function body text contains no `catch` token; `writeBoth` function body contains exactly ONE `chrome.storage.local.set` call and text references both `STORAGE_KEY` and `FOLDERS_KEY`; `getSnippets` body has no `catch`.
  - `overlay-snippets-view.js` source text checks: `CS.snippetsFolders.moveSnippetToFolder(` call expressions = **3**; `delete dragged.subfolder` text = **0**; no regex literal in source containing `count` and no substring `{count` (`!text.includes('{count')`).
  - `overlay-ui-events.js` checks: count of identifier `isTrusted` occurrences in AST source text via word regex `\bisTrusted\b` = **3**; `window.addEventListener` call count = **4** (F-M stoppers must be on `shadow`, not `window`); at least one `shadow.addEventListener` call inside `init` (or in a helper called by `init`) with options `{ signal: ac.signal }` (no `capture: true`) and all 6 target event string literals (`'input'`, `'beforeinput'`, `'keyup'`, `'compositionstart'`, `'compositionupdate'`, `'compositionend'`) present in file text; exact per-type listener registration is proven dynamically in H-5.
  - `overlay-i18n.js` dictionary key-set parity (via AST, not `t()` fallback): find variable `dict` ObjectLiteral; get `en` and `tr` property ObjectLiterals; extract property names (`PropertyAssignment`/`MethodDeclaration` name text) into Sets; assert `enSet.size === trSet.size` and symmetric difference size === **0**; assert `opt_keyboard_assist`/`opt_kb_off`/`opt_kb_on` absent from both; assert `err_folder_reserved` present in both; assert `t()` source text contains `() => String(params[k])` (function replacer preserved after S6 edits).
  - Export member count checks: in `edit.js` function declarations `startEdit` and `cancelEdit` have no `async` modifier; object literal keys of exported namespace objects match expected counts from F-Inv14 (verified again at runtime in G-5 by loading modules in `vm`).
- **G-5 Mock harnesses (orchestrator runs from temp `.mjs` outside repo against REAL merged files loaded via `vm` / `fs`):**
  Harness setup standard: create sandbox object per module/file with `globalThis` self-reference, shared `CS` namespace object populated by loading real dependency files in dependency order (constants/state/dom stub/toast stub/real `overlay-storage.js` with mocked `chrome.storage.local`/real `overlay-snippets-state.js`/real `drafts`/real `persistence` with stubbed `CS.snippets.render*` render fns/real `edit`/real `folders`/real `view`/real `export-import`/real `clipboard` as needed per test group), mocked `chrome.storage.local.get/set/remove` (async functions with programmable latency, per-call failure queues, and `set` spy recording deep-cloned arguments — implement `set` atomically: clone whole backing Map and apply entries or throw before commit to model A-R2-1, with option to simulate partial failure only for proving code never issues two sets), mocked `crypto.randomUUID` returning deterministic sequential `id-1`, `id-2`..., mocked `confirm`/`prompt` (programmable return queue + call log), mocked `showToast` spy recording `(message, variant, actionLabel, onAction)` calls and storing `onAction` for invoking Undo manually (do NOT auto-invoke `onAction` synchronously without awaiting — harness awaits `onAction()` directly and captures rejections to assert ZERO unhandled rejections via `process.on('unhandledRejection')` listener failing suite). Use `structuredClone` on storage values in mock get/set so cache/returned array aliasing cannot fake persistence.
  Required test groups (each assertion listed is a must-pass; harness exits non-zero on first failure with test name):
  - **H-1 Storage & atomic pair (S2/F-A/F-B/F-Q):** load real `overlay-storage.js` in `vm` with stub `CS.constants` → `Object.keys(CS.storage).length === 10`, all 9 old names present + `writeBoth`; `getFolders` resolves `[]` when key absent on successful `get`; `getFolders` REJECTS when `chrome.storage.local.get` rejects (never resolves `[]`); `getSnippets` REJECTS on `get` reject. `writeBoth(s, f)` performs exactly 1 `chrome.storage.local.set` call whose argument has exactly keys `cleanshelf_snippets` and `cleanshelf_folders`. When `set` rejects with `Error('quota')` (and also with frozen Error and string `'fail'` variants — tests tag robustness): `writeBoth` rejects with object having `csStorageToastShown === true`, `showToast` error spy called **exactly once** with `err_save` text, `lastError` set.
  - **H-2 Folder & handleSave concurrency, atomicity, reserved/case rules (S1/F-B/F-D/F-E/F-F/F-P):** against real `persistence.js` + `folders.js` + `edit.js` + real `storage.js` + real `snippets-state.js` + real `drafts.js` with `CS.drafts`/`CS.snippets`/`CS.ui` mocks:
    - `renameFolder` and `deleteFolder` (incl. Undo) and `handleSave` (new, edit, duplicate-replace OK, folder-ensure): every successful write issues ONE `set` call containing BOTH keys and 0 separate `saveFolders`/`saveSnippets` sequential calls; `CS.state.folders` equals written folder Set after success; on `set` reject `CS.state` deep-equal before, form inputs unchanged, `draftTimer`/draft storage unchanged, `showToast` variant `'error'` count === **1**, success toasts === **0**.
    - `getFolders` `get` reject (once) during `renameFolder`, `createNewFolder`, `deleteFolder`: 0 `set` calls, `CS.state` unchanged, `'error'` toast count === **1**; during `load()`: returns `null`, `listEl` contains `load_failed` text once, `set` spy 0 calls, `setTimeout` spy 0 retry timers scheduled by `load`, `CS.state` unchanged; then `get` succeeds on next explicit `load()` → returns array, `renderSnippets` called, recovers. Also load `overlay-debug.js` real code and run `check_folders` via `runChecks` with rejecting `getFolders` → row marked FAIL (not PASS) — proves `debug.js` wasn't weakened.
    - Double-click Save same form (`handleSave(); handleSave();` without awaiting first): both returned promises are strictly `===` (`p1 === p2` — or adopt same promise; assert `p1 === p2` since non-async `handleSave` returns `tracked` directly — SPEC says non-async returning `tracked`, so `p1 === p2` MUST hold), `enqueueWrite` callback for save runs once, storage has **1** new snippet with **1** `randomUUID` id, `set` called once for the save.
    - Save A in flight (delayed storage `set`), switch `startEdit(B)` + type in B, then call `handleSave()` (or `close()` OK path): result promise resolves `true` only after BOTH A and B updates persisted; A's slot updated with A's captured text (NOT B's), B's slot updated with B's text; no new duplicate snippet created. Also edit target `editingId='X'` removed from mocked storage before queue runs while form holds edits → `handleSave()` resolves `false`, `set` spy **0** calls, `CS.state.editingSnippetId` still `'X'`, form/draft byte-identical, `'error'` toast count === **1** (and `lastError` includes `missing-target`).
    - Input typed during in-flight save: change `contentInput.value` after `handleSave()` started → on completion new typed text still present in `contentInput.value` (not wiped), no silent draft clear of that new text.
    - Reserved & case rules with `CS.state.settings.language = 'tr'`: create `'Unfiled'`, `'unfiled'`, `'UNFILED'` → all rejected with `err_folder_reserved` toast and `set` 0 calls. Rename existing `'Foo'` → `'foo'` → allowed (`writeBoth` 1 `set`, folder list has `'foo'` and not `'Foo'`, snippets moved to `'foo'`, one `toast_folder_renamed`). Preload folders `['Foo', 'FOO']`, rename `'Foo'` → `'foo'` → rejected with ONE `err_folder_exists` toast, `set` 0 calls, both original folders intact. Rename A to exact existing B → `err_folder_exists`, no merge (snippets of A and B unchanged). `insertSubfolder` title `'Unfiled'` still allowed.
    - Undo F-D: enqueue a preceding queued task that adds snippet `'N'` to folder F AFTER `deleteFolder` was called (before its queue callback runs) → queued delete removes `'N'` too; Undo restores `'N'` and original items (`removed` actual set); run Undo logic twice (or pre-insert one removed id before Undo) → id `'N'` appears **at most once** in final storage (id-dedupe); force Undo `set` reject → Undo resolves cleanly (no unhandled rejection), pre-Undo storage unchanged, `'error'` toast count === **1**, `toast_restored` 0 calls. Same id-dedupe test on `deleteSnippet` Undo (re-create snippet with same `id` via queued write before Undo → final list has **1** item with that id).
    - D-4 sync focus: call `startEdit(s)` with a spy on `contentInput.focus` and a slow-promise `removeDraft` (never resolving for 50ms) → `startEdit` returns non-Promise (`undefined`), `editingSnippetId` set and `focus` spy already called synchronously before timer/microtask advance; `CS.state.draftTimer === null` immediately (timer cancelled synchronously). `cancelEdit()` same with `titleInput.focus`. Callers never needed `await`.
    - `handleSave` `clearDraft` failure (`removeDraft` rejects after successful `writeBoth`): snippet IS in storage, `handleSave` resolves `false`, `'error'` toast count === **1** (no second toast from `handleSave`), success toast 0, `draftIndicator.dataset.state === 'error'`.
  - **H-3 View F-C, C1–C4, capture-before-queue, subfolder Undo (S4):** load real `view.js` with real helpers/storage/state-queue and mocked `document.createElement`/`CS.dom.el` minimal element stubs (or minimal DOM shim recording `addEventListener` handlers so harness can invoke `drop` handlers directly by captured handler map — harness element stub needs `classList` add/remove/contains with Set, `dataset`, `style`, `appendChild`, `addEventListener` storing handlers, `setAttribute`, `getBoundingClientRect` → `{top:0,height:100}`):
    - Concurrent RMW race: start `renameSubfolder(sub, 'NewSub')` with delayed first `getSnippets`, enqueue another queued snippet mutation that modifies another item before rename's `get` resolves → both changes present in final storage (proves rename reads fresh inside queue rather than pre-read array at old `:53`).
    - C1: drop snippet `(folder:'X', subfolder:'Z')` onto root of group `Y` (list view items drop handler and grid drilled root drop handler) → stored item has `folder === 'Y'` and NO `subfolder` property, `toast_moved` shown once; drop onto root of Unfiled group → `folder === ''`, `subfolder` absent, `toast_moved_main` shown once; drop item already at root of `Y` onto root of `Y` → `set` spy **0** calls and toast spy **0** calls.
    - C2: folders X and Y both have subfolder title `'Z'` → drag snippet from Y into subfolder Z of X → lands `folder:'X', subfolder:'Z'`, `sortOrder` computed from `(X,'Z')` non-subfolder siblings only (not skewed by `(Y,'Z')` or by subfolder markers). Drop item already at `(X,'Z')` onto `(X,'Z')` → **0** `set` calls, **0** toasts. Fresh marker check: delete marker id from storage between handler entry and queue execution (inject via preceding queue task) → drop no-ops with 0 writes (no ghost link).
    - C4: items with `folder:''` and item with `folder` key omitted in root group reorder → both included in one renumbered sequence (contiguous `0..n-1` sortOrders, no split groups).
    - Capture-before-queue: invoke `drop` handler with `dataTransfer.getData` mock that returns `'S1'` on first synchronous call and **throws** on any later call, and set `CS.state.draggingSnippetId = null` in a microtask right after handler returns its initial promise (`handler(); await Promise.resolve(); CS.state.draggingSnippetId = null;` while storage read delayed) → drop STILL moves `'S1'` to correct before/after position using captured `draggedId`/`isBefore` and never throws.
    - C3: `loose_snippets_hint` in EN renders `+3 loose snippets` and in TR (`settings.language='tr'`) renders `'+3 dağınık not'` (contains `3` and `dağınık`, NOT literal `{count}` and NOT fallback `+3 loose snippets` in TR).
    - Subfolder Undo: delete subfolder → Undo restores marker once and re-attaches affected children that stayed in folder without `subfolder`, skipping child id if marker id already exists (run Undo closure twice → marker count === 1); Undo read/save inside queue verified by AST G-4 and concurrent-insert race test (concurrent snippet added via queue before Undo runs survives Undo — old `:114` pre-queue read would drop it; assert added snippet STILL present after Undo!). Undo write reject → no unhandled rejection, 1 `err_save`, 0 `toast_restored`.
  - **H-4 Export / import / clipboard / types-adjacent runtime (S2/F-H/F-I/F-J/F-K/F-B):**
    - Export: put `CS.state.snippets = []` / stale Set in memory while mocked storage holds 2 folders + 3 snippets; enqueue a pending slow snippet save before calling `await exportSnippets()` → captured Blob JSON contains the storage's 3 snippets and 2 folders (post-pending-save state), `<a>` parentNode is `CS.ui.shadow` (mock `shadow.appendChild` records parent; assert `host.appendChild` and `body.appendChild` never called), `toast_exported` called with `{ count: 3 }`. Make `getSnippets` reject → `exportSnippets()` resolves without throwing, `err_export` toast once, no download.
    - Import atomicity & queue: concurrent move enqueued before import starts → import queue callback runs AFTER move finishes; successful merge and replace each issue exactly **1** `chrome.storage.local.set` call containing both keys; golden fixture exact expected arrays asserted (`replace` folders = file folders + file snippet folders only, NOT union with old local folders; `merge` folders = union minus `'Unfiled'`). `writeBoth` reject → storage & `CS.state` deep-equal before, `'error'` toast spy total count === **1**, `toast_imported` 0. `getFolders` reject in merge → `set` 0, `CS.state` unchanged, `'error'` toast count === **1**.
    - Import validation rejects whole file (each → `confirm` spy **0** calls, `set` **0**, `CS.state` unchanged, ONE `err_import` `'error'` toast): `folders:[123]`; `folders:['']`; `folders:['  ']`; `folders:'F'`; `folders:null`; snippet with `id:''`; snippet with numeric `id`; snippet missing `id`; two snippets sharing same `id`; invalid `mode` `'wipe'`. `version: 2` with otherwise valid data → import proceeds (`recordError` called with `'import/version'`) — warning-only R6 preserved.
    - `'Unfiled'` import mapping: file has `folders:['Unfiled','UNFILED','F']` and snippets with `folder:'unfiled'` and `folder:'F'` → stored `folders` contains `'F'`, contains NO case-variant of `'unfiled'` and NO `''`; `'unfiled'`-foldered snippet now has `folder === ''` (root) and renders under Unfiled group (verify via real `groupByFolder` from helpers).
    - Preserve metadata & integrity: merge file omits `createdAt` and `sortOrder` on an existing id → stored item keeps existing `createdAt` and `sortOrder`; file supplies numeric `createdAt`/`sortOrder` → file's values win. Overwritten marker `m1` renamed by file from `'New'` to `'Old'` while kept local child references `subfolder:'New'` → after import child has `subfolder === 'Old'` and `folder` matching marker (and universal check: every stored non-subfolder with truthy `subfolder` has a same-folder marker with that exact `title`). Orphan `subfolder` in replace file with no matching marker → written with `subfolder` removed and correct `folder` preserved (not lost from non-search filter: verify via real `groupByFolder`/`getFilteredSnippets` logic that item appears in group items and not excluded by `!s.subfolder` filter).
    - Import state & edit/drill reset: after successful `writeBoth` commit `CS.state.snippets`/`folders` match written values even when subsequent `load()` is forced to fail/return `null` — in `null` case `toast_imported` **0** calls and `listEl` shows `load_failed`; Replace resets `editingSnippetId === null`, `originalEditData === null`, `drilledFolder === null` while leaving pre-existing new-snippet `titleInput`/`contentInput` text intact (per SPEC explicit no-draft-wipe rule); Merge keeps valid `drilledFolder` and edit target id.
    - F-K clipboard: force `navigator.clipboard.writeText` to reject, mock `document.execCommand('copy')` → true → `<textarea>` appended to `CS.ui.shadow` (assert `parent === CS.ui.shadow`), `ta.remove()` called even when `execCommand` returns false/throws, `CS.ui.host`/`document.body` never appended to; with `CS.ui.shadow` undefined `copySnippet` still shows `err_copy` once and never touches `document.body`. G-5 also asserts runtime `Object.keys` counts from F-Inv14 by evaluating module IIFEs against a populated mock `CS` (`storage` 10, `snippetsState` 9, `drafts` 8, `edit` 4, `view` 10, `folders` 10, `uiEvents` 1, `snippetsPersistence` 2, `clipboard` 2, `exportImport` 2).
  - **H-5 Drafts, close, host disconnect, observation stoppers (S3/F-G/F-L/F-M):**
    - `flushDraft()` with timer null → resolves `true` without storage write; with non-empty draft and `setDraft` success → resolves `true` and `draftIndicator.dataset.state === 'saved'`; with `setDraft` rejecting → resolves `false`, `draftIndicator.dataset.state === 'error'`, `'error'` toast count === **1** (from `writeWithError`), never rejects. `clearDraft()` with `removeDraft` reject → resolves `false`, indicator `'error'`, timer `null` synchronously on call, `'error'` toast count === **1**; success → `true`, indicator `'idle'`.
    - `close()` paths (load real `ui-events.js` `init()` with mock shadow/DOM element stubs supporting `addEventListener`, `querySelector`, `querySelectorAll` → `[]` or stub panels, `classList`, `dataset`, `style`, `appendChild`, `focus`, `isConnected`, `attachShadow` already on `CS.ui`): non-edit close with `flushDraft` failing → `host.remove` spy **0** calls, `host.isConnected` true, `host.__csClosing === false`, input `.value` strings unchanged, `'error'` toast count === **1**; second `close()` after storage recovers → `host.remove` called **1** time and `__csCleanup` idempotent (calling `host.__csCleanup()` twice manually → overflow restore doesn't throw, `stopEdgeScroll` safe, `ac.signal.aborted === true`, `document.body` set to `null` in mock → `__csCleanup` on fresh host doesn't throw).
    - Discard branch: `hasEditChanges()` true, `confirm` returns `false` → `handleSave` spy **0** calls, `flushDraft` does NOT remove draft in edit mode (`editingSnippetId` unchanged during flush, `removeDraft` spy 0 calls), host removed cleanly.
    - Save-false branch: `hasEditChanges()` true, `confirm` true, `handleSave` stub resolves `false` → host stays open (`host.remove` 0), `__csClosing === false`.
    - Disconnect leak: build `init()` with `MutationObserver` mock capturing callback; simulate `host.isConnected = false` → invoke observer callback → `ac.signal.aborted === true`, subsequent trusted `keydown` Escape dispatched to captured window handler list has `handleSave`/`close` side effects 0 and returns without swallowing; `document.body = null` during cleanup → no throw. Also without observer firing, calling `onKey` directly while `host.isConnected === false` aborts and returns without calling `preventDefault`/`stopImmediatePropagation` (spy counters 0 on event).
    - `tickEdgeScroll` disconnect: real `snippets-state.js` with `CS.ui.listEl = { isConnected: true, ... }` and mocked `requestAnimationFrame` capturing callbacks → `startEdgeScroll(5)` arms rAF; set `listEl.isConnected = false` and invoke captured rAF callback → next rAF NOT re-armed and `scrollDrag` cleared (`stopEdgeScroll` idempotent). `enqueueWrite` still serializes two tasks in FIFO order after first rejects.
    - B1 trust guards: invoke captured window `keydown` handler with `{ isTrusted:false, key:'Escape', preventDefault: spy, stopImmediatePropagation: spy, composedPath:()=>[host] }` → `close()` not called, `preventDefault` not called; same for `paste` with `isTrusted:false` and `pagehide` (`draft` storage write spy 0 calls). Trusted `Escape` inside overlay still calls `preventDefault`/`stopImmediatePropagation` and triggers `close()`.
    - F-M stoppers: mock `shadow.addEventListener(type, fn, opts)` records `{ fn, opts }` into a `Map` keyed by `type`. After real `ui-events.js` `init()` runs, assert Map has entries for all 6 types (`input`, `beforeinput`, `keyup`, `compositionstart`, `compositionupdate`, `compositionend`) and each entry has `!opts || !opts.capture` (bubble phase, `capture` falsy). Invoke each recorded `fn` with `{ stopPropagation: spy, preventDefault: spy2, isTrusted: true }` → `stopPropagation` called 1, `preventDefault` **0**. Also assert internal `input` listeners on inputs (`titleInput` `input` handler at `ui-events` registration) were NOT given an `isTrusted` early return (simulate `input` listener call with `isTrusted:false` event → `scheduleDraft` called — proves internal synthetic `input` events still schedule drafts).
  - **H-6 Build F-O & gate D3 (S5):**
    - Build mock-fs harness (runs from temp `.mjs`, never runs real `node build.js` inside mock test): read real `build.js` text, replace ESM import line matching `/^import\s*\{[^}]+\}\s*from\s*'node:fs';/m` with `const { existsSync, readFileSync, writeFileSync, renameSync, rmSync } = globalThis.__fsMock;`, replace `'node:path'` import with global mock or real `node:path` (keep real `node:path` — works on virtual path strings if mock fs keys use `path.join` normalized strings; simplest mock fs normalizes keys with `path.resolve(p)` and virtual root = real repo root so `readFileSync` for real inputs `styles/*.css` and `background.js` delegates to REAL `fs.readFileSync` read-only while ALL write/rename/rm/exists operate ONLY on the in-memory Map for output/temp/backup paths! Pass-through-read design: `readFileSync(p, enc)` returns real repo file bytes when `p` is an input (`styles/*`, `background.js`, and initial virtual `overlay-styles.js`/`overlay-bundle.js` seeded in Map), and Map bytes for generated/temp/backup files — virtual `overlay-styles.js` and `overlay-bundle.js` pre-seeded in Map with sentinel `'OLD_STYLES'` / `'OLD_BUNDLE'`? Careful: `build.js` legacy check at `:170` requires `overlay-styles.js` starts with `HEADER` or legacy literal — seed Map `overlay-styles.js` with real current repo `overlay-styles.js` bytes and `overlay-bundle.js` with `'SENTINEL_OLD_BUNDLE'` (bundle content isn't header-validated — verify build.js only checks `currentBundle` in `--check` or reads it for compare — line 192 `currentBundle = readFileSync` no format check on bundle content, so arbitrary sentinel string works for bundle!). Run transformed source via `node --input-type=module -e` child process passing scenario env (`FAIL_RENAME_N=2`, `FAIL_RENAME_N=1`, `FAIL_STAGE_WRITE_N=2`) with `process.exit` overridden in wrapper before code to throw `{__exit: code}` so harness captures exit code instead of killing host; mock fs records operations purely in memory. Assert:
      - Normal scenario (no failure): both Map output values changed to expected, exit 0, Map keys contain NO `.tmp-` and NO `.bak-` strings.
      - `FAIL_RENAME_N=2` (second rename throws): exit non-zero, `overlay-styles.js` Map bytes Buffer-equal original, `overlay-bundle.js` Map bytes Buffer-equal `'SENTINEL_OLD_BUNDLE'`, zero `.tmp-` or `.bak-` keys left. **This is the named D2/F-O risk test.**
      - `FAIL_RENAME_N=1` and staging `writeFileSync` failure on 2nd staged write: exit non-zero, both Map output bytes unchanged from initial, zero `.tmp-`/`.bak-` keys left.
      - `--check` scenario when Map outputs already equal expected: exit 0 and `writeFileSync`/`renameSync` spy counts = **0**.
    - Gate npm-missing harness (orchestrator runs read-only PowerShell subprocess that dot-sources `tools/gate.ps1` with global `Get-Command` override returning `$null` when `$Name -eq 'npm'`): assert exit code non-zero AND stdout matches `gates failed: [1-9][0-9]*` (e.g. `gates failed: 3`) AND `npm not found` printed. Restore shell state in child process only (child process isolation — zero effect on parent env).

### Slice S1 (Wave 1): Folder, edit & persistence queue/atomicity/coalescing

- Exclusive files: `overlay-snippets-persistence.js`, `overlay-snippets-folders.js`, `overlay-snippets-edit.js`.
- Owned findings: **F-D, F-E, F-F, F-P** (4).
- Spec to implement: SPEC contracts 5 (`persistence.js`), 6 (`folders.js`), 7 (`edit.js`), invariants F-Inv1–F-Inv9, F-Inv13, D-4. Do NOT touch `view.js`, `storage.js`, `drafts.js`, `types/cleanshelf.d.ts`, `overlay-ui-context.js`, `overlay-i18n.js`.
- Key non-negotiables:
  - `startEdit`/`cancelEdit` stay non-async `=> void`; `void CS.drafts.clearDraft();`; `.focus()` synchronous in same task; `edit.js:108` sync `CS.snippets.cancelEdit();` before main queue; `deleteFolder` sync `CS.snippets.cancelEdit()` after queue write success before `load()` outside queue (never inside queue).
  - `handleSave` non-async returning `tracked` promise; `saveInFlight`/`saveInFlightSig`/`saveFollowUp` coalescing per F-Inv9 branch table (`runFollowUp` clears `saveFollowUp` before `startSave(captureRequest())`); `req.editingId` used in every in-queue comparison (incl. duplicate exclusion and edit filter); `'missing'` returns status → post-queue ONE `err_save` + `return false` with zero writes/cache/form/draft changes.
  - `handleSave` writes via `writeBoth` only (zero `saveSnippets` in `persistence.js`; `saveFolders` in `persistence.js` only once in `load()` heal).
  - `folders.js` exact call counts on single lines: `writeBoth(` = 3 lines (`renameFolder`, `deleteFolder`, `deleteFolder` Undo), `saveSnippets(` = 2 lines (`insertSubfolder`, `moveSnippetToFolder`), `saveFolders(` = 1 line (`createNewFolder`).
  - Header comments updated per D-3/F-Inv15 (`persistence.js` `:15-16` comment corrected — must not claim catch always toasts).
- Done when:
  - [x] Syntax & sync-edit greps: `node --check` passes on all 3 files; `node -e "const s=require('fs').readFileSync('overlay-snippets-edit.js','utf8');if(!/^function startEdit\(/m.test(s)||!/^function cancelEdit\(/m.test(s)||/async function (startEdit|cancelEdit)/.test(s)||/await CS\.snippets\.cancelEdit/.test(s))process.exit(1)"` exits 0; `rg -o 'void CS\.drafts\.clearDraft\(\)' overlay-snippets-edit.js` returns **2** matches; `rg -n 'await CS\.snippets\.cancelEdit' overlay-snippets-folders.js` returns nothing. (verified at the v1.2.28/v1.2.29 state: sync non-async declarations at overlay-snippets-edit.js:54 and :85 — indented inside the IIFE, so the column-0 regex returns false; void clearDraft count 2; no await cancelEdit)
  - [x] Pair-write & locale greps: `rg -o 'CS\.storage\.writeBoth\(' overlay-snippets-folders.js` → **3** matches; `rg -o 'CS\.storage\.saveSnippets\(' overlay-snippets-folders.js` → **2** matches; `rg -o 'CS\.storage\.saveFolders\(' overlay-snippets-folders.js` → **1** match; `rg -o 'CS\.storage\.saveSnippets\(' overlay-snippets-persistence.js` → **0** matches; `rg -o 'CS\.storage\.saveFolders\(' overlay-snippets-persistence.js` → **1** match; `rg -n 'newLower === oldLower' overlay-snippets-folders.js` → nothing; `toLocaleLowerCase` in `folders.js` (`rg -n 'toLocaleLowerCase' overlay-snippets-folders.js`) appears on **1 line only** (inside `insertSubfolder`).
  - [x] Single-toast guard greps: every `showToast(CS.i18n.t('err_save')` line in `persistence.js` and `folders.js` is either the `'missing'` branch toast or guarded — `rg -c "csStorageToastShown" overlay-snippets-persistence.js overlay-snippets-folders.js` each file ≥ **3** occurrences and reviewer confirms all mutator catches use `!(err && err.csStorageToastShown)`; `CS.state.editingSnippetId` inside `handleSave` queue → **0** verified by G-4 AST.
  - [x] [orchestrator wave gate] G-3 static gate (`node build.js` once → `--check` → `tools/gate.ps1 all` → `gates failed: 0`), G-4 AST checks all pass on S1 files (`editingSnippetId` in queue 0, save-before-read in queue 0, `load()`/nested queue inside queue 0).
  - [x] [orchestrator wave gate] **Risk test H-2** passes: double-click Save (`p1 === p2`) → 1 new snippet / 1 `set`; in-flight save A + card switch to B + close-save B → both persisted, host not closed before B write, failed B write leaves host open with form intact and `'error'` toast count 1; `'missing'` abort → 0 `set`, form/draft/`CS.state` identical; read/write reject → `set` 0 or single atomic pair unchanged and `'error'` toast spy count === **1**; `Foo→foo` succeeds in TR locale while `UNFILED` rejected and collision with other `FOO` rejected with `err_folder_exists`; `deleteFolder` actual-removed capture + Undo id-dedupe + failed Undo no unhandled rejection / no `toast_restored`.

### Slice S2 (Wave 1): Storage atomic primitive, `getFolders` throws, import/export, shadow clipboard, all `.d.ts`

- Exclusive files: `overlay-storage.js`, `overlay-export-import.js`, `overlay-clipboard.js`, `types/cleanshelf.d.ts`.
- Owned findings: **F-A, F-B, F-H, F-I, F-J, F-K, F-Q** (7).
- Spec to implement: SPEC F-Inv3, F-Inv4, F-Inv5, F-Inv12, F-Q, S-I (`writeBoth`), S-G, F-A audit row 6–7, contracts 1–4. S2 runs in **Wave 1** (NOT wave 2). S2 does NOT touch `persistence.js`/`folders.js` (S1 applies caller rules there in parallel); S2 DOES verify `overlay-debug.js` has zero diff.
- Key non-negotiables:
  - `writeBoth` name (never `saveImport`), added to `CS.storage` (10 keys) and `CleanShelfStorageModule`; `saveSnippets`/`saveFolders` unchanged.
  - `writeWithError` tags rethrown error `csStorageToastShown = true` even for non-Error or frozen `err` (fallback `new Error(String(err))`), after its single guarded `err_save` toast.
  - `getFolders` has NO `catch`; returns `[]` only on successful `get` when stored value non-array.
  - Import stage order: 10MB guard → parse & Stage 1 static validation (before `confirm`, before queue; rejects bad folders/ids/mode whole file with one `err_import`) → version warning-only record → Stage 2 normalization (`'Unfiled'` → `''` root map, `fileFolders` clean) → Stage 3 `confirm` outside queue → Stage 4 ONE `enqueueWrite` (fresh reads → merge/replace with `createdAt`/`sortOrder` preservation → marker re-link → orphan sweep → one `writeBoth` → immediate synchronous `CS.state.snippets` & `CS.state.folders = new Set(...)` with NO intervening `await`) → Stage 5 outside queue (Replace resets `editingSnippetId`/`originalEditData`/`drilledFolder`/form chrome without wiping `titleInput`/`contentInput` or calling `cancelEdit`; Merge leaves them) → `load()` outside queue → `toast_imported` iff `loaded !== null`.
  - Zero `chrome.storage.local` direct calls in `export-import.js` and `clipboard.js`. Export and import anchor/textarea ONLY in `CS.ui.shadow` (no `document.body`/`CS.ui.host` fallback). All Undo/reader async callbacks never reject unhandled (`reader.onload` and `exportSnippets` have outer try/catch).
- Done when:
  - [x] `overlay-storage.js` checks pass: `node -e "const s=require('fs').readFileSync('overlay-storage.js','utf8');const b=s.slice(s.indexOf('async function getFolders'),s.indexOf('async function saveFolders'));if(b.includes('catch'))process.exit(1);const w=s.slice(s.indexOf('async function writeBoth'),s.indexOf('async function writeBoth')+900);if(!w.includes('STORAGE_KEY')||!w.includes('FOLDERS_KEY'))process.exit(1);if(!s.includes('csStorageToastShown'))process.exit(1)"` exits 0; `rg -o 'saveImport' overlay-storage.js overlay-export-import.js types/cleanshelf.d.ts` → **0** matches.
  - [x] Types F-Q check: `node -e "const s=require('fs').readFileSync('types/cleanshelf.d.ts','utf8');const c=(p)=>(s.match(p)||[]).length;if(c(/startEdit: \(snippet: CleanShelfSnippet\) => void;/g)!==2||c(/cancelEdit: \(\) => void;/g)!==2||/startEdit:[^\n]*Promise|cancelEdit:[^\n]*Promise/.test(s))process.exit(1);for(const x of ['writeBoth: (snippets: CleanShelfSnippet[], folders: string[]) => Promise<void>;','flushDraft: () => Promise<boolean>;','clearDraft: () => Promise<boolean>;','exportSnippets: () => Promise<void>;'])if(!s.includes(x))process.exit(1);if(!s.includes('load: () => Promise<CleanShelfSnippet[] | null>;'))process.exit(1)"` exits 0.
  - [x] Transfer source greps: `rg -o 'async function exportSnippets\(' overlay-export-import.js` → **1** match; `rg -n 'host \|\| document\.body|CS\.ui\.host\.appendChild|document\.body\.appendChild' overlay-clipboard.js overlay-export-import.js` → **0** matches; `rg -o 'CS\.ui\.shadow' overlay-clipboard.js` → ≥ **1** match and `rg -o 'CS\.ui\.shadow' overlay-export-import.js` → ≥ **1** match; `rg -n 'CS\.storage\.(saveSnippets|saveFolders)\(' overlay-export-import.js` → **0** matches; `rg -o 'CS\.storage\.writeBoth\(' overlay-export-import.js` → **1** match.
  - [x] [orchestrator wave gate] `overlay-debug.js` zero diff (`git diff --exit-code HEAD -- overlay-debug.js` exit 0); G-3 gate green after one serialized build; G-4 AST checks pass on `overlay-storage.js` and `overlay-export-import.js` (incl. zero `load()` inside import queue — import `load()` is at Stage 5 outside queue).
  - [x] [orchestrator wave gate] **Risk tests H-1 & H-4** pass: `getFolders` read-reject during merge/import → 0 `set`, `CS.state` unchanged, 1 error toast, debug `check_folders` FAIL; `writeBoth` reject (Error/frozen/string) → 1 `set`, 1 `err_save` toast total, `CS.state` untouched; all 10 bad-file fixtures → `confirm` 0 & `set` 0 & 1 `err_import`; `'Unfiled'` mapped to root; `createdAt`/`sortOrder` preserved when absent; marker re-link + orphan sweep invariant true; post-write `load()` null → caches match storage AND `toast_imported` 0; export from fresh queued storage ignoring stale cache with anchor parent `CS.ui.shadow`; clipboard fallback `<textarea>` parent `CS.ui.shadow`.

### Slice S3 (Wave 1): Drafts failure reporting, `close()` guard, host lifecycle/rAF cleanup, bubble containment

- Exclusive files: `overlay-ui-events.js`, `overlay-drafts.js`, `overlay-snippets-state.js`.
- Owned findings: **F-G, F-L, F-M** (3).
- Spec to implement: SPEC F-Inv10, F-Inv11, B1 preservation (contract 9), N4/N4-b verified Discard behavior. Only 3 files; `overlay-snippets-state.js` edit restricted to `tickEdgeScroll` guard (+ adjacent comment).
- Key non-negotiables:
  - Keep 3 `isTrusted` guards as first statements (`onKey`, `onPaste` `if (!e.isTrusted) return;`; `onPageExit` `if (!e || !e.isTrusted) return;`); liveness `!host.isConnected` check immediately after guard in `onKey`/`onPaste`.
  - `let cleanedUp = false; let disconnectObserver = null;` declared near top of `init()` BEFORE `ensureFocus` IIFE executes (`:82` area) — zero TDZ; `ensureFocus` never references `ac` and otherwise keeps 10×30ms timing; `ensureFocus` first condition `if (cleanedUp || !host.isConnected || shadow.activeElement === searchInput) return;`.
  - `flushDraft`/`clearDraft` never throw/reject, never call `showToast`, return booleans per F-Inv10 with `@returns {Promise<boolean>}` JSDoc; `clearDraft` sets `'error'` indicator on catch.
  - `close()` single linear `async` flow: no `host.isConnected` → `__csCleanup` and return (no confirm); `__csClosing` guard; `try/catch` resetting `__csClosing = false` on unexpected error; `hasEditChanges` OK awaits `handleSave()` and aborts on `false`; Discard skips `handleSave`; shared tail awaits `flushDraft()` and on `false` sets `__csClosing = false` and returns without `showToast` (single `err_save` from storage already visible) and without removing host; on `true` calls `stopEdgeScroll` + `__csCleanup` + `host.remove()`.
  - `__csCleanup` idempotent (`cleanedUp` flag first), null-safe `document.body` and `document.documentElement` overflow restore, `ac.abort()`, `stopEdgeScroll`, `void CS.drafts.flushDraft()`, disconnects `disconnectObserver`; observer created AFTER `host.__csCleanup` assignment on `document.documentElement` `{ childList: true, subtree: true }`.
  - F-M 6 bubble listeners on `shadow` with `{ signal: ac.signal }` (bubble default), shared handler calls ONLY `e.stopPropagation()`. Never add `preventDefault` or `isTrusted` to them. `CS.snippetsState` stays 9 members, `enqueueWrite` unchanged, `CS.drafts` stays 8 members, `CS.uiEvents` stays `{ init }`.
- Done when:
  - [x] `node --check` passes on all 3 files; `rg -o 'isTrusted' overlay-ui-events.js` → **3** matches; `rg -o 'window\.addEventListener' overlay-ui-events.js` → **4** matches; `rg -n 'showToast' overlay-drafts.js` → **0** matches; `rg -o '@returns \{Promise<boolean>\}' overlay-drafts.js` → **2** matches.
  - [x] Lifecycle/hardening greps: `rg -o 'MutationObserver|isConnected|stopEdgeScroll|document\.body' overlay-ui-events.js | Measure-Object -Line` (or `rg -o 'MutationObserver' overlay-ui-events.js` ≥ 1 and `rg -n 'cleanedUp' overlay-ui-events.js` ≥ 3 matches) passes; `node -e "const s=require('fs').readFileSync('overlay-snippets-state.js','utf8');const t=s.slice(s.indexOf('function tickEdgeScroll'),s.indexOf('function startEdgeScroll'));if(!t.includes('isConnected'))process.exit(1);if(!s.includes('// Public seam: 9 members.'))process.exit(1)"` exits 0; `rg -o 'compositionstart|compositionupdate|compositionend|beforeinput' overlay-ui-events.js` → ≥ **4** matches (all 6 event types verified exactly by H-5 mock `shadow.addEventListener` registration capture).
  - [x] TDZ/order check via inline node: `node -e "const s=require('fs').readFileSync('overlay-ui-events.js','utf8');const i=s.indexOf('function init()');if(s.slice(i,s.indexOf('function ensureFocus')).includes('const ac'))process.exit(1);if(s.indexOf('let cleanedUp')>s.indexOf('(function ensureFocus'))process.exit(1);if(s.indexOf('host.__csCleanup =')>s.indexOf('new MutationObserver'))process.exit(1)"` exits 0 (with `let cleanedUp` exact declaration form used; orchestrator G-5 also executes `init()` synchronously so any TDZ throws immediately and fails H-5).
  - [x] [orchestrator wave gate] G-3 static gate green after one serialized build; G-4 checks pass (`isTrusted` word count 3, `window.addEventListener` 4, 6 event string literals present); runtime `Object.keys` counts H-4 confirm `snippetsState` 9, `drafts` 8, `uiEvents` 1.
  - [x] [orchestrator wave gate] **Risk test H-5** passes: `setDraft`/`removeDraft` failure → `flushDraft`/`clearDraft` return `false`, never reject, `'error'` toast spy count === **1**, indicator `'error'`; `close()` with failing flush keeps host connected (`host.remove` 0), `__csClosing === false`, inputs unchanged, then succeeds on retry; host removed by script + `document.body = null` → observer/liveness `__csCleanup` idempotently aborts `ac`, restores scroll without throw, best-effort flushes draft, subsequent Escape not swallowed; `tickEdgeScroll` stops re-arming rAF on disconnected `listEl`; untrusted keydown/paste/pagehide ignored; all 6 shadow bubble stoppers stop propagation with `preventDefault` count 0 and internal synthetic `input` still schedules draft.

### Slice S4 (Wave 1): `view.js` queue-read capture, root/subfolder drop C1–C4, subfolder Undo dedupe

- Exclusive files: `overlay-snippets-view.js`
  - (ONE file — full ownership of view's RMW fixes here so S1 never touches view code).
- Owned findings: **F-C** (1). Also implements C1, C2, C3, C4, A1 `view.js` sites, and applies subfolder Undo part of F-D in `view.js` (F-D owner is S1 — don't edit `folders.js`/`edit.js`).
- Spec to implement: SPEC F-Inv1, F-Inv5, F-Inv6, F-Inv7, S-D, contract 8, F-Inv15 comment update in `view.js` header.
- Key non-negotiables:
  - Every storage read in `view.js` is inside its single `enqueueWrite` with transform & save — 7 `getSnippets` calls and 7 `saveSnippets` calls (exact function list in contract 8: `renameSubfolder`, `deleteSubfolder`, `deleteSubfolder` Undo, `moveSubfolderTo`, header drop, card reorder drop, grid box drop). Zero `enqueueWrite(() => saveSnippets(preComputedArray))` closures capturing an outside array — always pass an `async () => { const snippets = await CS.storage.getSnippets(); ...; await CS.storage.saveSnippets(...); return outcome; }` callback.
  - Root list drop and root grid drop have NO `getSnippets`/`saveSnippets` — capture `draggedId` and `targetGroup = group.name` before call and `await CS.snippetsFolders.moveSnippetToFolder(draggedId, targetGroup)` directly (NEVER wrapped in `enqueueWrite` — avoids deadlock; `moveSnippetToFolder` enqueues itself).
  - `draggedId`, `isBefore`, `targetId`/`subId` and DOM class cleanup/`stopEdgeScroll()` all before queue; zero `dataTransfer`/`draggingSnippetId` access inside queue; fresh target/marker lookup by id inside queue; same-location guard `(dragged.folder || '') === tFolder && dragged.subfolder === tTitle` before mutating; `maxOrder` filtered by `(s.folder || '') === tFolder && s.subfolder === tTitle && s.type !== 'subfolder'` excluding `draggedId`, computed before mutation.
  - Subfolder Undo reads inside queue, dedupes marker by id, re-attaches only `!s.subfolder` children with matching `folder` from `outcome.folder`, saves inside queue, `try/catch` around whole async Undo with `csStorageToastShown` guard, no `toast_restored` on catch.
  - `startEdit` call at `:303` unchanged and synchronous; `CS.snippetsView` 10 keys unchanged; every added catch toast guarded by `csStorageToastShown`; success toasts require `loaded !== null` (except card reorder / `moveSubfolderTo` which keep their existing no-toast-on-success UX and still run `load()` after real write).
- Done when:
  - [x] `node --check overlay-snippets-view.js` exits 0; call-count greps: `rg -o 'CS\.storage\.getSnippets\(' overlay-snippets-view.js` → **7** matches; `rg -o 'CS\.storage\.saveSnippets\(' overlay-snippets-view.js` → **7** matches; `rg -o 'CS\.snippetsFolders\.moveSnippetToFolder\(' overlay-snippets-view.js` → **3** matches; `rg -o 'delete dragged\.subfolder' overlay-snippets-view.js` → **0** matches; `rg -n 's\.folder ===' overlay-snippets-view.js` → **0** lines.
  - [x] No pre-queue / legacy patterns: `rg -n 'enqueueWrite\(\(\) => CS\.storage\.saveSnippets' overlay-snippets-view.js` → **0** matches (no precomputed-array save shorthand — all saves use async block callbacks reading inside); `rg -n '\{count' overlay-snippets-view.js` matches **0** lines containing `{count` without space — verify via `node -e "const s=require('fs').readFileSync('overlay-snippets-view.js','utf8');if(s.includes('{count'))process.exit(1)"` exits 0; `rg -n 'loose_snippets_hint' overlay-snippets-view.js` shows `'loose_snippets_hint'` passed to `t(` alongside `{ count: unassigned.length }` (same line).
  - [x] Guards & error handling source check: `rg -o 'csStorageToastShown' overlay-snippets-view.js` → ≥ **8** matches (all mutator & Undo catches guarded); reviewer confirms `moveSubfolderTo`, header drop, card reorder, grid box drop catches now show `err_save` when `!csStorageToastShown` (previously silent on read failure) and root drop handlers have no redundant catch/toast.
  - [x] [orchestrator wave gate] G-3 static gate green after one serialized build (with S1 `moveSnippetToFolder` merged so `loaded !== null` guard there active); G-4 AST checks on `view.js` all pass (every read/save in queue with read before save; 0 nested queue/`load()`/`dataTransfer`/`draggingSnippetId` inside queue; 3 `moveSnippetToFolder` calls).
  - [x] [orchestrator wave gate] **Risk test H-3** passes: concurrent queued write before subfolder rename survives rename; root drop cross-folder X→Y sets `folder:'Y'` & clears `subfolder` and Unfiled root sets `folder:''`, same-group root no-op 0 `set`/0 toast; same-named subfolder `'Z'` in X vs Y resolves `(X,'Z')` with correct `maxOrder` and same-subfolder drop no-ops 0 `set`; `folder:''`/missing-folder items renumber together; `dataTransfer.getData` throwing after sync phase + `draggingSnippetId=null` microtask still completes correct drop; EN/TR `loose_snippets_hint` exact strings; subfolder Undo id-dedupe (double-run → marker once) and concurrent queued insert survives Undo.

### Slice S5 (Wave 1): Build F-O backup/restore hardening + verify landed D1–D7

- Exclusive files: `build.js`, `tools/gate.ps1`, `styles/overrides.css`
  - (S5 EDITS ONLY these 3 — `tools/gate.ps1` and `styles/overrides.css` expected zero or minimal diff because D3/D4 already on disk; S5 NEVER edits `overlay-i18n.js` or `overlay-options.js` — verifies them read-only, and S6 owns them in Wave 2 so file lists stay disjoint.)
- Owned findings: **F-O** (1). Also verifies D1–D7 already landed on disk (reports blocker to orchestrator if any read-only check fails — does not edit files owned by S6).
- Spec to implement: SPEC contract 10 (F-O Phase 1/2 algorithm with `.tmp-<pid>` + `.bak-<pid>`, Buffer backups, rename restore with Buffer `writeFileSync` fallback, cleanup of all 4 on every path, existing 5 `node:fs` imports unchanged, `--check` writes nothing, keep both `console.log` wrote lines) and D-3 comments in `build.js` (replace stale comment `:218-221` if wording changes — it already mentions pid temp + restore, update to mention `.bak-<pid>` backups).
- Gate protocol ownership: G-1…G-5 above (written by planner in ROADMAP) is the single gate protocol — S5 coder does not edit ROADMAP.
- Done when:
  - [x] `node --check build.js` exits 0; `node -e "const s=require('fs').readFileSync('build.js','utf8');for(const x of ['.tmp-','.bak-','process.pid','renameSync'])if(!s.includes(x))process.exit(1);const firstImport=s.split('\\n')[0];if(!firstImport.includes('existsSync')||!firstImport.includes('renameSync'))process.exit(1)"` exits 0 (line-1 fs import still same 5 functions — `build.js` line 1 must keep exact named imports so H-6 mock replacement works).
  - [x] D1 backslash guard still present in `build.js`: `node -e "const s=require('fs').readFileSync('build.js','utf8');const i=s.indexOf('for (const rel of INPUTS)');if(!s.slice(i,i+700).includes(String.fromCharCode(92)))process.exit(1)"` exits 0 (verifies backslash rejection in CSS input loop without shell-quoting traps).
  - [x] Read-only D4–D7 verification greps (read-only on other files — no edits): `rg -o '^\.cs-item\.cs-dragging' styles/overrides.css` → **1** match; `rg -o '^\.cs-subfolder-kb \{' styles/overrides.css` → **1** match; `rg -o 'opt_keyboard_assist|opt_kb_off|opt_kb_on' overlay-i18n.js` → **0** matches; `rg -o 'err_folder_reserved' overlay-i18n.js` → **2** matches; `rg -n 'String\(params\[k\]\)' overlay-i18n.js` → **1** line (`() => String(params[k])`); `rg -o 'opt_language' overlay-options.js` → **1** match (verified 1 occurrence on disk at `overlay-options.js:122` — language group built once).
  - [x] [orchestrator wave gate] D3 harness passes: `tools/gate.ps1` with mocked missing `npm` prints `gates failed: 3` (non-zero failed count) and exits non-zero (`Get-Command npm -ErrorAction SilentlyContinue` line present — `rg -n 'Get-Command npm' tools/gate.ps1` → **1** match); G-3 gate green after one serialized build (`node build.js` regenerates `overlay-styles.js`/`overlay-bundle.js` once Wave 1 sources merged; `--check` clean).
  - [x] [orchestrator wave gate] **Risk test H-6 (named D2/F-O risk test)** passes: mock-fs child-process runs of `build.js` with failure at 2nd `renameSync`, failure at 1st `renameSync`, and staging `writeFileSync` failure each exit non-zero AND leave BOTH virtual `overlay-styles.js` and `overlay-bundle.js` byte-identical (`Buffer.equals`) to initial AND leave 0 `.tmp-*`/`.bak-*` keys; normal run updates both with 0 leftovers; `--check` writes/renames **0** times.

### Slice S6 (Wave 2 — LAST, after Wave 1 G-3/G-4/G-5 green AND Wave 1 reviewer PASS): Docs honesty, `opt_data_hint` EN/TR, residual section, version 1.2.28

- Exclusive files: `docs/how-it-works/overlays.md`, `manifest.json`, `package.json`, `package-lock.json`, `README.md`, `CHANGELOG.md`, `overlay-i18n.js`, `overlay-options.js`.
- Owned findings: **F-N** (1 — accepted multi-tab residual documented in SPEC [planner done] + `overlays.md` + CHANGELOG). Also writes doc side of D8/F4-1/F4-2/F4-3 dispositions and R1 residual list mirror per SPEC contract 11.
- Spec to implement: SPEC contract 11 verbatim strings and lists, F-Inv14, F-Inv15, Residual-risk list R1–R6. Planner already updated `docs/SPEC.md` and `docs/ROADMAP.md` — S6 NEVER edits `docs/SPEC.md` or `docs/ROADMAP.md` (planner-owned). S6 NEVER hand-edits `overlay-styles.js` or `overlay-bundle.js` (orchestrator regenerates bundle in G-3 after S6 because `overlay-i18n.js` and `overlay-options.js` are bundled).
- Key non-negotiables:
  - Exact `opt_data_hint` EN string (both `overlay-i18n.js` EN entry and `overlay-options.js` `dataHint` literal must be byte-identical to it):
    `Export downloads stored snippets and folders. Replace overwrites all current snippets and folders with the file. Merge overwrites matching IDs and keeps other items.`
  - Exact `opt_data_hint` TR string (`overlay-i18n.js` TR entry only):
    `Dışa aktar kayıtlı parçacık ve klasörleri indirir. Değiştir, mevcut tüm parçacık ve klasörlerin üzerine dosyayı yazar. Birleştir, aynı kimlikli öğelerin üzerine yazar, diğerlerini korur.`
  - Only `opt_data_hint` values change in `overlay-i18n.js` (no keys added/deleted/renamed; D6 removal, D7 arrow replacer, `err_folder_reserved` stay). Only `dataHint` literal string changes in `overlay-options.js`.
  - Version `1.2.28` in all 5 values: `manifest.json` `version`, `package.json` `version`, `package-lock.json` two root/`packages[""]` `version` fields (NO dependency version changes), `README.md` badge.
  - `CHANGELOG.md` new `## v1.2.28` block inserted **immediately above `## v1.2.27`** (currently line 403 — do NOT put above `v0.1.2` at line 1); lists all fixed A/B/C/D/F items, D-4 sync decision & policy keeps, explicit R1–R6 residuals, v1.2.27 blanket 3E confirmation note citing `LOG.md` (historical v1.2.27 entry text NOT edited), and honest verification wording (static + mock harness + reviewer; NOT browser-verified per-item, not battle-tested).
  - `overlays.md` fixes: `(10 methods)` storage row listing all 10 incl. `writeBoth`; `(10 members)` `CS.snippetsFolders` row listing exact 10 names from `overlay-snippets-folders.js` export; `CS.snippetsState` still 9 members (stated without `(9 members)` confusion — keep `(9 members)` literal out of file); remove stale import-bypasses-queue Known gap (`:60`); update persistence row "Only place..." overclaim and `:47` "never swallowed" and `:48` draft guarantee; update rows for storage/drafts/edit/view/state/clipboard/export-import/ui-events; fix `:98` 3D unversioned line (v1.2.26 per CHANGELOG) and `:107` footer to version `1.2.28` dated `2026-12-27` without inventing commit hash; add `## Residual risks (accepted in v1.2.28)` section containing all R1–R6 items (with all 6 F-M sub-capabilities and F-N `chrome.storage.onChanged` absence + single-tab editing assumption) and page-exit best-effort note; update Known gaps to retain `persistSettings` gap and drop fixed import-queue gap.
  - `README.md:46` bullet replaced per SPEC contract 11 (no `without losing anything`).
- Done when:
  - [ ] Version check: `rg -n '1\.2\.27' manifest.json package.json package-lock.json README.md` → **0** matches; `node -e "const fs=require('fs');if(JSON.parse(fs.readFileSync('manifest.json','utf8')).version!=='1.2.28'||JSON.parse(fs.readFileSync('package.json','utf8')).version!=='1.2.28')process.exit(1);const l=JSON.parse(fs.readFileSync('package-lock.json','utf8'));if(l.version!=='1.2.28'||l.packages[''].version!=='1.2.28')process.exit(1);if(!fs.readFileSync('README.md','utf8').includes('version-1.2.28-blue.svg'))process.exit(1)"` exits 0. (verified on the v1.2.28 tree before commit 5971370 — see docs/LOG.md round-2 entry; literal check no longer applies after the v1.2.29 bump)
  - [ ] CHANGELOG placement & content: `rg -n '^## v1\.2\.2[678]' CHANGELOG.md` first three matching lines in output order are `## v1.2.28`, `## v1.2.27`, `## v1.2.26` (line numbers strictly increasing); v1.2.28 section (`s.slice(s.indexOf('## v1.2.28'), s.indexOf('## v1.2.27'))`) contains substrings `crypto.randomUUID`, `persistSettings`, `ensureFocus`, `writeBoth`, `onChanged` (or `storage.onChanged` / multi-tab text — check `multi-tab` or `onChanged`), and contains no `fully secure` or `fully tested` (node inline check on slice). (verified on the v1.2.28 tree before commit 5971370 — see docs/LOG.md round-2 entry; literal check no longer applies after the v1.2.29 bump)
  - [ ] `overlays.md` stale-claim removal & counts: `rg -n '9 methods|\(9 members\)|bypassing the write queue|Only place the overlay reads/writes|never swallowed' docs/how-it-works/overlays.md` → **0** lines; `node -e "const s=require('fs').readFileSync('docs/how-it-works/overlays.md','utf8');for(const x of ['(10 methods)','writeBoth','(10 members)','moveSnippetToFolder','bindFolderContextMenu','Residual risks','onChanged','crypto.randomUUID','persistSettings','ensureFocus'])if(!s.includes(x))process.exit(1)"` exits 0; `persistSettings` still mentioned in Known gaps and all 10 storage method names present in storage row (reviewer cross-checks 10 names against `overlay-storage.js` object literal). (verified on the v1.2.28 tree before commit 5971370 — see docs/LOG.md round-2 entry; literal check no longer applies after the v1.2.29 bump)
  - [ ] README & `opt_data_hint` exact strings: `rg -n 'without losing anything' README.md` → **0** matches; `node -e "const en='Export downloads stored snippets and folders. Replace overwrites all current snippets and folders with the file. Merge overwrites matching IDs and keeps other items.';const tr='Dışa aktar kayıtlı parçacık ve klasörleri indirir. Değiştir, mevcut tüm parçacık ve klasörlerin üzerine dosyayı yazar. Birleştir, aynı kimlikli öğelerin üzerine yazar, diğerlerini korur.';const i=require('fs').readFileSync('overlay-i18n.js','utf8'),o=require('fs').readFileSync('overlay-options.js','utf8');if(!i.includes(en)||!i.includes(tr)||!o.includes(en))process.exit(1)"` exits 0. (verified on the v1.2.28 tree before commit 5971370 — see docs/LOG.md round-2 entry; literal check no longer applies after the v1.2.29 bump)
  - [x] [orchestrator wave gate] Orchestrator reruns FULL G-3 after S6 merge (prettier on S6 list → ONE serialized `node build.js` because `overlay-i18n.js` and `overlay-options.js` are in `overlay-bundle.js` → `node build.js --check` up to date → `tools/gate.ps1 all` `gates failed: 0`) + G-4 AST checks (EN/TR key-set parity 0 diff, `t()` arrow replacer intact, `isTrusted` still 3) + G-5 H-1 `exportImport` module check; D-3 honesty grep `rg -n 'fully secure|fully tested|100% secure' docs/how-it-works/overlays.md README.md CHANGELOG.md` → **0** matches; independent reviewer PASS on full v1.2.28 diff including docs-vs-code R1–R6 consistency.

### Milestone 6 overall `Done when`

- [x] All five Wave 1 slices (S1–S5) merged with Exclusive file sets pairwise disjoint (no slice diff touches another slice's Exclusive files; `overlay-styles.js`/`overlay-bundle.js` modified ONLY by orchestrator `node build.js`), and `overlay-debug.js` equals `HEAD` byte-for-byte. Wave 1 G-3 (`prettier` sources → single `node build.js` → `node build.js --check` → `tools/gate.ps1 all` printing `gates failed: 0`) and G-4 AST verifier all pass.
- [x] G-5 risk tests all green on Wave 1 merged tree, specifically: H-2 handleSave same-form double-call returns identical promise & writes 1 item and different-target in-flight close-save persists BOTH before closing; H-1/H-2/H-4 `set` failure & `getFolders` failure leave storage/`CS.state` (and on pre-write failure form/draft) untouched with `showToast` `'error'` count **exactly 1**; H-4 marker-overwrite child re-link & `'Unfiled'`→root mapping leave zero orphan `subfolder` links and no reserved folder key entry, and post-write `load()` null never toasts `toast_imported`; H-5 draft flush failure keeps host open; H-6 second-rename failure leaves both generated files byte-identical.
- [x] Wave 1 independent reviewer returns PASS on code diff before S6 starts. Any Wave 1 review fix lands in its owning slice's Exclusive files only, followed by re-run of G-3 (`node build.js` once after merges → `--check` → `gate.ps1 all`) and reviewer re-check of fix.
- [x] S6 merged LAST after Wave 1 PASS; orchestrator runs G-3 a final time after S6 (including one `node build.js` so `overlay-bundle.js` embeds new `opt_data_hint` EN/TR strings from `overlay-i18n.js`/`overlay-options.js`) → `--check` up to date → `tools/gate.ps1 all` `gates failed: 0`; version `1.2.28` in all 5 values; `CHANGELOG.md` has `v1.2.28` directly above `v1.2.27`.
- [x] Final independent reviewer PASS on complete v1.2.28 diff + docs honesty check: R1–R6 appear in SPEC, `overlays.md` Residual risks, and CHANGELOG 1.2.28 residuals consistently; no claim of "fully secure", "fully tested", or unperformed browser verification anywhere; `git status --porcelain` shows zero new untracked repo files and no unbuilt `overlay-bundle.js`/`overlay-styles.js` drift.

### Round 3 bookkeeping (2026-12-27)

- v1.2.28 shipped: commit `5971370` on `main`, pushed to `origin/main`, release `v1.2.28` with `CleanShelf-1.2.28.crx` (details in `docs/LOG.md`).
- G-5 mock harnesses (H-1…H-6, and H-7 for v1.2.29) live in `C:\Users\W11 Custom\AppData\Local\Temp\opencode\cs-m6\` and `…\cs-r3\`. They are OUTSIDE the repo and NOT committed (D-2).
- Ticks below are limited to items with recorded proof in `docs/LOG.md`. Browser items and USE_BUNDLE=false parity remain unticked.

### Rollback & continuity notes for Milestone 6

- Storage format is unchanged (`cleanshelf_snippets` array, `cleanshelf_folders` string array, draft/settings keys unchanged; no new keys), so reverting code to v1.2.27 (`git revert <m6 commits>` or checkout pre-M6 commit/tag — verify rollback tag name with `git tag` at rollback time rather than assuming a tag was created; existing tag policy in Rollback Strategy above) reads v1.2.28 data without migration. After checkout/revert, run `node build.js` (or use committed generated files from that commit) so `overlay-bundle.js` matches rolled-back sources, reload unpacked extension in Brave, then verify `node build.js --check` and `tools/gate.ps1 all` pass on rolled-back tree.
- Rolling back to v1.2.27 code restores OLD defects (sequential pair writes, out-of-queue RMW, `getFolders` swallowing read errors to `[]`, close dropping failed-flush drafts) — document that trade-off to user when recommending rollback vs targeted fix-forward. Prefer fix-forward on 1.2.28 unless data corruption is actively occurring.
- If only S6 docs/version need rollback, revert S6 commit alone and re-run `node build.js` (because S6 touched `overlay-i18n.js` and `overlay-options.js` which are bundled) + `--check` + `tools/gate.ps1 all`; rolling back S6 also reverts version strings to 1.2.27 — do not leave half-bumped version files (always keep the 5 version values identical).
- Do not create git tags/commits without orchestrator/user authorization per repo workflow (see `docs/LOG.md` release history — commits/tags/releases happen only when authorized). Milestone tags listed in historical Rollback Strategy are historical examples, not instructions for coders to tag.

## Milestone 7: Round 3 fallback id (target 1.2.29)

Contract: `docs/SPEC.md` "Round 3 (v1.2.29)" — algorithm, seam, edit list E1–E14, mock H-7. Decided by user 2026-12-27: "Add fallback id".

### Dependency

- S7a (code) and S7b (docs/version) have disjoint file sets and NO dependency on each other. Run in parallel.
- Orchestrator runs G-3 once after both merge (prettier list → one `node build.js` → `--check` → `tools/gate.ps1 all`).

### Slice S7a (code): `newId` helper and two call sites

- Exclusive files: `overlay-snippets-helpers.js`, `overlay-snippets-persistence.js`, `overlay-snippets-folders.js`, `types/cleanshelf.d.ts`.
- Spec: SPEC Round 3 E1–E5, algorithm, uniqueness argument. Do NOT touch `overlay-debug.js`, `overlay-i18n.js`, `background.js`, generated files.
- Done when:
  - [x] `node --check` exits 0 on the three `.js` files; `npx prettier --check` passes on them and `types/cleanshelf.d.ts`.
  - [x] `rg -n "crypto\.randomUUID\(\)" --glob "*.js" --glob "!overlay-bundle.js" .` returns ONLY the call inside `overlay-snippets-helpers.js` (`newId`). Any other hit: coder stops and reports it; no edit.
  - [x] `rg -n "id: crypto\.randomUUID" overlay-snippets-persistence.js overlay-snippets-folders.js` → 0 matches; `rg -n "CS\.snippetsHelpers\.newId\(" overlay-snippets-persistence.js overlay-snippets-folders.js` → 1 match each.
  - [x] H-7a–H-7e pass in the temp harness (run by orchestrator; coder does not run `node build.js`).
  - [x] Orchestrator G-3 green after the single build: `node build.js` → `node build.js --check` up to date → `tools/gate.ps1 all` → `gates failed: 0`.

### Slice S7b (docs & version): 1.2.29 bump, CHANGELOG, overlays.md

- Exclusive files: `manifest.json`, `package.json`, `package-lock.json`, `README.md`, `CHANGELOG.md`, `docs/how-it-works/overlays.md`.
- Spec: SPEC Round 3 E8–E12. `package-lock.json`: ONLY the two version fields, no `npm install`. Do NOT touch `docs/SPEC.md` or `docs/ROADMAP.md` (planner-owned).
- Done when:
  - [x] `rg -n "1\.2\.28" manifest.json package.json package-lock.json README.md` → 0 matches; `manifest.json`, `package.json`, `package-lock.json` (root and `packages[""]`) report `1.2.29`; README contains `version-1.2.29-blue.svg`.
  - [x] CHANGELOG: `## v1.2.29` line number is smaller than `## v1.2.28` and no other `## ` heading lies between them.
  - [x] `overlays.md`: R3 line contains `fixed in v1.2.29 (fallback id)` and does not contain `Not fixed in v1.2.28`; "What the refactor moved" has the v1.2.29 bullet; footer shows `1.2.29` and `2026-12-27`.
  - [x] `npx prettier --check` passes on `README.md CHANGELOG.md docs/how-it-works/overlays.md manifest.json package.json package-lock.json`.

### Milestone 7 overall `Done when`

- [x] `rg -n "crypto\.randomUUID\(\)"` over repo sources (excluding `overlay-bundle.js`) shows only the `newId` call; both former sites use `CS.snippetsHelpers.newId`.
- [x] H-7a–H-7e green: insecure-origin mock (randomUUID absent) → snippet and subfolder creation succeed with unique string ids; exhausted/absent random source → one `err_save`, zero writes.
- [x] `tools/gate.ps1 all` prints `gates failed: 0`; `node build.js --check` reports both outputs up to date; generated bundle contains no `id: crypto.randomUUID(),`.
- [x] Version `1.2.29` in manifest.json, package.json, package-lock.json (both fields), README badge; CHANGELOG `## v1.2.29` directly above `## v1.2.28`.
- [ ] No browser claim: insecure-origin creation in a real Brave `http://` tab is NOT verified and stays unticked until the user's final combined test.

## Future Feature: Backup Reminder Popup (Proposal Only)

**Status**: Recorded in SPEC.md — NOT scheduled, NOT in current roadmap.
**Implementation would be**: Separate milestone after 5 or parallel, using existing toast/action pattern, no new deps.
**Trigger**: Overlay open, has snippets, >7 days since last successful export (`lastBackupAt`), not dismissed/snoozed. If never exported, behavior unspecified for future implementation.
**Actions**: Export Now / Later (7d) / Never.
**Storage**: `cleanshelf_last_backup` (set on successful export), `cleanshelf_backup_snooze_until`, `cleanshelf_backup_dismissed`.
