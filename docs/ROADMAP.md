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

## Future Feature: Backup Reminder Popup (Proposal Only)

**Status**: Recorded in SPEC.md — NOT scheduled, NOT in current roadmap.
**Implementation would be**: Separate milestone after 5 or parallel, using existing toast/action pattern, no new deps.
**Trigger**: Overlay open, has snippets, >7 days since last successful export (`lastBackupAt`), not dismissed/snoozed. If never exported, behavior unspecified for future implementation.
**Actions**: Export Now / Later (7d) / Never.
**Storage**: `cleanshelf_last_backup` (set on successful export), `cleanshelf_backup_snooze_until`, `cleanshelf_backup_dismissed`.
