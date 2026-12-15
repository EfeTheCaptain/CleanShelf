# CleanShelf Improvement Specification

## Project Overview

CleanShelf is a Chrome/Brave/Edge extension (Manifest V3) that provides an in-page overlay for saving, organizing, and copying code snippets. It uses a closed Shadow DOM for style isolation, chrome.storage.local for persistence, and injects its overlay via `chrome.scripting.executeScript` on user gesture.

## Current Architecture

- **Background**: Service worker (`background.js`) handles toolbar click and keyboard shortcut (`Ctrl/Cmd+Shift+K`), injects 14 overlay scripts in order.
- **Overlay Modules** (loaded in dependency order):
  1. `overlay-constants.js` - Constants, singleton guard
  2. `overlay-dom.js` - DOM helpers, SVG icons
  3. `overlay-styles.js` - All CSS as string, applied via adoptedStyleSheets (1257 lines)
  4. `overlay-i18n.js` - EN/TR translations, locale-aware search
  5. `overlay-state.js` - Global state factory, error recording
  6. `overlay-storage.js` - chrome.storage.local wrapper (no internal try/catch; failures propagate)
  7. `overlay-toast.js` - Toast notifications with undo actions
  8. `overlay-clipboard.js` - Clipboard write with fallback
  9. `overlay-drafts.js` - Debounced draft auto-save (flushDraft fire-and-forget on close; no beforeunload handler)
  10. `overlay-snippets.js` - Core logic (folders, subfolders, drag-drop, render) (1661 lines)
  11. `overlay-options.js` - Settings UI (layout, theme, contrast, font, language, draft rate, export/import)
  12. `overlay-debug.js` - Debug panel with 10 health checks
  13. `overlay-export-import.js` - JSON export/import (replace/merge; no quota pre-check; version field ignored on import)
  14. `overlay-index.js` - Entry point: builds UI, wires events, bootstraps (700 lines)

## Identified Issues

### Security

1. **Content Security Policy present** - manifest.json:27-29 has `script-src 'self' 'wasm-unsafe-eval'; object-src 'none';` [decided]
2. **Potential XSS in i18n mitigated** - `overlay-i18n.js` uses `sanitizeHtml()` allowlist (strong, b, em, i, br, span) for `data-i18n-html` elements. Translations are hardcoded. Reviewer verified no unsanitized user/imported data reaches innerHTML sinks. [decided]
3. **Singleton guard side-effect** - `overlay-constants.js` sets `globalThis.CleanShelf = { aborted: true }` on collision; restored for toggle-close behavior. [decided]

### Data Safety (New Priority - User Directed)

4. **Storage write failures propagate silently** - `overlay-storage.js` saveSnippets, setDraft, removeDraft, saveFolders have NO try/catch; failures propagate to callers. Callers in `overlay-drafts.js` catch/recordError but flushDraft uses fire-and-forget `.catch(()=>{})`. [decided]
5. **Draft flush fire-and-forget on close** - `overlay-drafts.js:78-90` flushDraft called from `overlay-index.js` close paths (lines 532, 543) with `.catch(()=>{})`; not called from clearDraft; no beforeunload/pagehide handler. [decided]
6. **Large import lacks quota pre-check** - `overlay-export-import.js:48-126` validates JSON/array/fields but NO quota/size pre-check; version field (export v3) ignored on import; partial writes possible on quota exceeded. [decided]
   6b. **Import version migration absent** - Export includes `"version": 3`; import ignores it; no forward/backward compatibility logic. [assumed]

### Code Quality & Maintainability

7. **Duplicate dark-sepia theme removed** - Was defined twice in `overlay-styles.js`; fixed in Milestone 1. [decided]
8. **Large monolithic files** - `overlay-snippets.js` (1661 lines), `overlay-index.js` (700 lines), `overlay-styles.js` (1257 lines) [decided]
9. **No TypeScript / type definitions** - All vanilla JS, JSDoc types for module interfaces added in Milestone 2. [decided]
10. **No linting/formatting config** - ESLint + Prettier added in Milestone 2. [decided]
11. **No build step** - 14 separate script files injected at runtime; concatenation would reduce injection overhead. [decided]
12. **No automated tests** - Zero test coverage. [decided]

### Bugs / Edge Cases

13. **Missing optional chaining fixed** - `overlay-i18n.js:276` accesses `CS.state?.settings?.language` with guards. [decided]
14. **Inconsistent error handling** - Some storage calls lack try/catch, others use `CS.recordError` [decided]
15. **Drag-drop scroll bug fixed but fragile** - Manual scroll in `overlay-index.js:120-129` only works for list panel. [decided]

### Performance

16. **Full re-render on every change** - `renderSnippets()` rebuilds entire DOM [decided]
17. **No virtualization** - Large snippet lists (1000+) will degrade [decided]
18. **CSS as single string** - Parsed on every injection [decided]

### UX / Accessibility

19. **No keyboard navigation** - Arrow keys, Home/End not supported in snippet lists [decided]
20. **No search highlighting** - Matching text not highlighted in results [decided]
21. **Focus management gaps** - Focus not always restored correctly after actions [decided]

## Improvement Goals (Non-Breaking)

All changes must preserve existing user-facing behavior: UI, workflows, outputs, compatibility, shortcuts, storage format, and observable behavior — **except** where data-safety fixes intentionally surface errors previously swallowed or thrown (Items 4-6 above).

### Phase 0: Data Safety Fixes (New - Before Modularization)

- Fix storage write failure visibility: wrap storage wrapper calls or callers to surface errors via toast/recordError instead of silent propagation
- Fix draft flush: add beforeunload/pagehide handler, ensure flushDraft errors are recorded, remove fire-and-forget on close paths (debounce timing unchanged — 400ms fast / 2000ms relaxed preserved; only flush triggers and error surfacing change)
- Fix import quota: pre-check estimated size against chrome.storage.local QUOTA_BYTES (approx 10MB) before parse/transform; refuse oversized imports with clear error
- Add import version field handling: read version, log/warn on mismatch, future-proof for migration
- **Out of scope for Phase 0**: changing storage schema, migration, new UI screens, drag-drop logic, sanitizeHtml, draft debounce timing values

### Phase 1: Security & Critical Fixes (Completed - Milestone 1)

- Add CSP to manifest ✅
- Fix i18n innerHTML XSS vector (sanitize or use textContent) ✅
- Fix optional chaining in i18n ✅
- Clean up singleton guard logic ✅

### Phase 2: Code Quality & Tooling (Completed - Milestone 2)

- Remove duplicate dark-sepia theme ✅
- Add ESLint + Prettier config ✅
- Add TypeScript declaration files (.d.ts) for module interfaces ✅
- Add JSDoc types to existing JS ✅
- Add build script to concatenate overlay files (optional, for development) ✅ (build script removed per reviewer; to be re-added in Phase 3D)

### Phase 3: Maintainability (Milestones 3A-3D)

- Milestone 3A splits `overlay-snippets.js` in behavior-preserving order: pure helpers (3A.1, complete and browser-confirmed), shared runtime state (3A.2), persistence (3A.3), folder operations (3A.4), edit operations (3A.5), view plus inline drag/drop interactions (3A.6), then the 19-key public API index (3A.7).
- New files use the `overlay-snippets-<name>.js` convention and `CS.snippets*` IIFE namespaces. Cross-module calls are late-bound at invocation time; shared mutable state has one owner (`CS.snippetsState`) from 3A.2 onward; the public `CS.snippets` API remains intact after every slice.
- After each completed 3A code slice, bump patch version +0.0.1 and add a brief CHANGELOG entry. Current version is 1.2.14; Feature F1 is the next code slice and ships as 1.2.15. Doc-only edits do not bump.
- Split `overlay-index.js` into UI build/refs (`overlay-ui-build.js`), context+tips (`overlay-ui-context.js`), events+lifecycle (`overlay-ui-events.js`) and bootstrap shim (3B.1–3B.4).
- Extract CSS into separate .css files with build-time concatenation (3C).
- Add build script (`build.js`) concatenating overlay files in correct dependency order; update `background.js` to inject the built bundle or individual files via flag (3D).

### Phase 4: Test Coverage (Milestone 4)

- Vitest configured for JSDOM environment
- Unit tests for: storage, i18n, drafts, clipboard, export-import, constants
- Integration tests for: snippet CRUD, folder operations, drag-drop logic (mocked DOM)
- `npm test` runs all tests and passes
- Coverage threshold: 70% for tested modules

### Phase 5: Performance & UX (Optional - Milestone 5)

- Add virtualization for snippet lists
- Add keyboard navigation (arrow keys)
- Add search result highlighting
- Optimize re-renders with targeted DOM updates

## Feature F1: Left-Click Snippet Copies and Loads Into Edit Boxes (Approved 2026-12-15)

Purpose: a user who wants to read a long snippet can click it once and see the full stored text in the form, instead of opening the context menu or the expanded view for each snippet.

### F1 Assumptions (Disputable, listed first)

1. [assumed] Start the copy without awaiting it, then load synchronously; this keeps rapid-click form state ordered. Existing clipboard writes remain unsequenced, so rapid-click clipboard/toast completion order is not guaranteed.
2. [assumed] Load runs regardless of copy success or empty content; copy and load are independent outcomes.
3. [assumed] No textarea auto-grow, preview, or expand control; long content is readable by scrolling inside the textarea.
4. [assumed] No extra scroll behavior beyond `contentInput.focus()`; no scroll-to-top guarantee and no panel scrolling.
5. [decided] Card content loaded by left-click or right-click **Edit** gets a visible `cs-editing` highlight using `var(--cs-accent)`; it moves to the newly clicked card, persists across card rebuilds while `editingSnippetId` is set, and clears on cancel and save (user decision, 2026-12-15).
6. [assumed] Context-menu **Edit** remains load-only, and no Copy item is added.
7. [assumed] Middle-click and keyboard activation remain unchanged; cards have no Enter/Space activation handler today.
8. [assumed] No drag-click suppression is pre-added; if R1 reproduces, F1 is re-planned first.
9. [assumed] If 3A.4 is completed next, it ships as 1.2.16 under the existing patch rule.

### Behavior Contract

1. [decided] In every place `buildSnippetCard` renders a snippet (list, grid, drilled folder, search results), a primary (left) click invokes `CS.clipboard.copySnippet(snippet)` first, then `CS.snippets.startEdit(snippet)` — the same public entry the right-click **Edit** action uses.
2. [decided] The form load uses that existing code path unchanged: it overwrites title, folder, and content with the clicked snippet's stored values, sets `editingSnippetId` and `originalEditData`, sets the label to `edit_snippet`, the save button to `btn_update`, shows Cancel, runs `updateFolderInputState()`, and calls `CS.drafts.clearDraft()`.
3. [decided] Replace semantics, no guard: any text currently in the boxes is discarded immediately, with no confirmation, no dirty-check, and no undo.
4. [decided] Clicking a snippet while any snippet is being edited, including the same snippet, re-loads the clicked snippet's stored values over unsaved box edits. The previous unsaved text and its saved draft are unrecoverable. This is the accepted consequence of "Replace with clicked"; the UI does not warn.
5. [assumed] Copy outcome does not gate the load; even an empty-content snippet loads its empty box and edit state after `toast_nothing`. Existing copy toasts (`toast_copied`, `err_copy`, `toast_nothing`) are unchanged.
6. [assumed] Resulting focus is exactly what `startEdit` produces: `contentInput.focus()` is called synchronously during the click. No `scrollIntoView`, panel scroll, or textarea scroll-position change is added. On a clipboard-write failure, the existing hidden-textarea fallback may take focus afterward; that pre-existing behavior is not changed by F1.
7. [decided] The loaded card shows the `cs-editing` accent highlight per assumption 5; the existing label/Cancel/Update UI remains the other edit-mode feedback (user decision, 2026-12-15).

### Execution Order And Conflict Rules

1. The click handler is synchronous. It calls `CS.clipboard.copySnippet(snippet)` first but does not await it; `navigator.clipboard.writeText` has already begun before the next line.
2. It then calls `CS.snippets.startEdit(snippet)` synchronously. Form contents and edit state are always the clicked snippet's stored values, never a draft or a stale box edit.
3. The copy promise settles later and may show a toast. It must never mutate the form or editing state.
4. Rapid clicks A then B: both listeners run in order, final form state is B, and Save targets B. Clipboard writes/toasts may complete out of order (pre-existing behavior; no serialization is added), but form state must not. If the coder awaits `copySnippet` before `startEdit`, an older click can load A after B, so awaiting is forbidden.
5. `copySnippet`'s own empty-content early return and clipboard failure handling win over any load-related UX; the load still runs after either.
6. Simulation: with unsaved text in New Snippet, click long snippet A → its copy starts, its stored values immediately replace the boxes, edit state targets A, the saved draft is cleared, and content focus is requested. Click B before A's copy settles → B immediately replaces A in the form and becomes the Save target. A later copy success/failure toast cannot restore A or undo B. This is deterministic for form state; clipboard completion order remains the existing unsequenced behavior stated above.

### Scope Boundaries

- No read-only peek mode, preview pane, modal, or extended view; no change to expanded/compact/minimum density.
- No confirmation dialog, overwrite toast, dirty-check, or undo for replaced text.
- No change to the snippet context menu (verified: only **Edit** and **Delete** exist): **Edit** still loads without copying; **Delete** is unchanged; no Copy item is added.
- No change to folder tiles, grid folder drill (`overlay-snippets.js` folder tile handler), middle-click, keyboard activation, drag-and-drop, search, layout, storage schema, or i18n.
- No i18n string, style, or type declaration change is expected. The only production edit is the click handler in `buildSnippetCard` plus its traceability comment.
- F1 is separate from 3A.4 and must not be folded into it. [decided] F1 ships as 1.2.15; 3A.4 then ships as 1.2.16 per assumption 9.
- [decided] Verification is a brief browser smoke only, not exhaustive verification. The 3A.3 smoke checkbox remains unticked because draft-clear and storage-failure UI were not separately confirmed.

### Interaction Risks To Verify

- **R1 drag reorder**: a drag that ends in a drop must not also fire the card click (no clipboard write, no form load, no editing-state change). Chromium usually suppresses click after a drag, but this is unverified here. If it does fire, stop and re-plan; do not fold a suppression change into 3A.4.
- **R2 click while editing**: unsaved text and its draft are destroyed silently. Verify and record as accepted, not as a bug.
- **R3 context-menu Edit**: it must load without copying and without F1's primary-click handler running.
- **R4 search/drill**: clicking a result in a drilled folder or active search loads stored `folder` values, not the current view; folder input locks per `updateFolderInputState`.
- **R5 save target**: after a click, Save/Update must update the clicked snippet, not create a new one.
- **R6 empty content**: `toast_nothing` appears and the form still loads with an empty content box and edit mode active.
- **R7 clipboard fallback focus**: on `err_copy`, the hidden-textarea fallback may steal focus after `startEdit`; boxes must still show the clicked values and edit mode must persist.

### Future-Refactor Obligation

- The handler lives in `buildSnippetCard` today (`overlay-snippets.js`); 3A.5 moves `startEdit`, 3A.6 moves the card builder into `overlay-snippets-view.js`, and 3A.7 rebuilds the public forwarders.
- The handler must call a public late-bound entry at click time: `CS.snippets.startEdit(snippet)` (or `CS.snippetsEdit.startEdit` after 3A.7). Never capture `startEdit` by value, import a local symbol across modules, or keep a view-local copy.
- Add a traceability comment at the handler naming Feature F1 and this obligation, so a later move does not silently turn the click back into copy-only.
- The 3A.6 and 3A.7 smoke lists must include this F1 click behavior, not just "card click/copy".

### F1 Acceptance Checks

- A1 Long snippet in list, grid, drilled folder, and search results: clipboard has full content, `toast_copied` appears, all three boxes show full stored values, content textarea is focused on the successful clipboard path, label = Edit, save = Update, Cancel visible.
- A2 Unsaved new text in the boxes, then click a card: boxes replaced immediately, no dialog, old text gone (expected).
- A3 Editing A, click B: B loaded, `editingSnippetId` = B, no warning; Save updates B only.
- A4 Right-click Edit loads without copying.
- A5 Drag-reorder a card: no copy, no form change, no edit-state change.
- A6 Empty-content snippet: `toast_nothing`, empty content box, edit mode active.
- A7 Simulated clipboard failure: existing `err_copy` toast appears; clicked stored values still load and edit state targets that snippet.
- A8 `powershell -NoProfile -File "tools/gate.ps1" all` passes; no console errors.

## Feature F2: Page-Specific Tips + Remove Drilled Snippet Button (Approved decisions 2026-12-15)

Purpose: make Tips short and relevant to the current page, provide one combined list in Settings, and remove the drilled-folder quick-add prompt that only seeded a title. The right panel remains the way to create a snippet inside a folder.

### F2 Assumptions (Disputable, listed first)

1. [decided] There are exactly two contextual tip lists: **main** (including search) and **folder**. Settings has no separate contextual list; its safety guidance appears only in All tips (user directive, 2026-12-15).
2. [decided] Keep the bottom **? Tips** button. Opening it shows only the current context's 3–4 tips, with a pointer to Settings → All tips as the first item (user decision, 2026-12-15).
3. [decided] Settings gets its own small Tips section; its **All tips** button opens the full combined main + folder + safety list using the same tips panel (user decision, 2026-12-15; single-button shape confirmed by user directive, 2026-12-15).
4. [decided] In drilled-folder mode the left action area shows **only Subfolder**. Remove the quick-add Snippet button and `startInlineSnippetPrompt`; outside a folder the Folder button and `createNewFolder` behavior remain unchanged (user decision, 2026-12-15).
5. [decided] “3–4 tips” includes the first-line Settings pointer. Exact contextual lists are: main = `tip_all_settings`, `tip_rc`, `tip_copy`, `tip_search`; folder = `tip_all_settings`, `tip_folder_form`, `tip_subfolder`, `tip_rename`. The former settings-only `tip_backup` and `tip_local` items survive only inside All tips (user directive, 2026-12-15).
6. [decided] Settings has one small Tips section with exactly one **All tips** button and no second ? Tips button. The bottom footer ? Tips button stays hidden while Settings is open and remains unchanged elsewhere. `all` is a display mode, not a page context (user directive, 2026-12-15).
7. [decided] All tips concatenates main, folder, then the Settings-only safety items `tip_backup` and `tip_local`, de-duplicating repeated keys so the Settings pointer and backup warning appear only once (user directive, 2026-12-15).
8. [assumed] Add EN+TR keys `tip_all_settings` (pointer to Settings → All tips), `tip_search` (search matches title/content/folder/subfolder), and `tip_folder_form` (enter title/content in the right panel and Save to create in the drilled folder). Replace `tip_plus` with `tip_folder_form`; delete `tip_plus` from both dictionaries. No other copy is rewritten.
9. [assumed] Tips remain ephemeral: resolve context on every opening, close the panel on main/settings transitions, and keep existing outside-click/Escape behavior. Add no persisted state, storage key, search state, module, or background injection entry.
10. [assumed] Reuse existing panel classes, option-group classes, and `CS.i18n.sanitizeHtml`; no stylesheet change is needed. Dynamic items retain `data-i18n-html` so a language change translates the currently rendered list.

### Behavior Contract

#### F2A: Contextual Tips

1. Context resolution is synchronous and uses existing state: `CS.state.drilledFolder !== null` → **folder**; otherwise → **main**. `CS.state.view === 'options'` does not create a settings context. A non-empty `searchQuery` never changes the resolved main/folder result; search guidance is in main.
2. `overlay-index.js` owns one renderer and the existing single `tipsPanel`. It replaces the hardcoded ten-item `tipsData` list with the two contextual lists plus the combined All tips mode above, rebuilds list content on open, sanitizes translated HTML, and positions the panel from the invoking anchor. The bottom button retains its toggle behavior outside Settings.
3. Every contextual list starts with `tip_all_settings`. The pointer is explanatory text, not a second navigation button; the Settings section supplies the actual All tips control.
4. `overlay-options.js` adds a small `cs-options-group` Tips section with exactly one **All tips** button. Its handler runs only after UI construction and late-binds through `CS.ui.tips.showAll`; `buildOptionsView(onBack)` and its existing return shape stay unchanged. No Settings ? Tips button is added.
5. Shared UI seam: `CS.ui.tips = { toggle(anchor: HTMLElement): void, showAll(anchor: HTMLElement): void, hide(): void }`. `toggle` resolves the current main/folder context; `showAll` renders the de-duplicated combined list including `tip_backup` and `tip_local`; `hide` closes the panel. `types/cleanshelf.d.ts` declares this seam. All triggers stop propagation so the backdrop handler cannot immediately close the panel they open.
6. EN and TR must provide every new label/key, including the Settings section label and **All tips** button. Existing `btn_tips`, `tip_title`, warning styling, sanitization, and translation application remain in use.

#### F2B: Remove Drilled Quick-Add

1. `CS.snippetsFolders.updateLeftActionBtn(): void` keeps its signature. When drilled, set `CS.ui.leftActionBtn.hidden = true`, clear its quick-add handler, show `leftSubfolderBtn`, and leave its existing `insertSubfolder(CS.state.drilledFolder)` action intact. When not drilled, show the primary button as `btn_folder` wired to `createNewFolder()` and hide `leftSubfolderBtn`.
2. Delete `startInlineSnippetPrompt` from `overlay-snippets-folders.js`, remove it from the `CS.snippetsFolders` export, and remove its `CleanShelfSnippetsFolders` type entry. It is not currently a public `CS.snippets` key; therefore `overlay-snippets.js` and the 19-key public API stay unchanged.
3. Do not alter `CS.snippetsPersistence.handleSave`: its existing drilled-folder override continues to save right-panel title/content into `CS.state.drilledFolder`. Do not add a replacement prompt, inline input, Enter handler, or auto-save.
4. Remove the obsolete `tip_plus` advertisement while adding `tip_folder_form`; no tip may mention a + Snippet button after F2.

### Execution Order And Conflict Rules

1. F2 lands after completed 3A.4 and before 3A.5. It ships as **1.2.17** only after gates, independent review, and browser smoke; 3A.5 becomes **1.2.18**. All F2 assumptions and decisions are approved by the user directive of 2026-12-15 ("act more autonomously"); no further approval gate blocks coder dispatch.
2. F2 supersedes the current single ten-key tips list and the `tip_plus`/`updateLeftActionBtn` quick-add behavior. It does not supersede unrelated existing tips behavior, F1 click/edit behavior, folder CRUD, persistence, or the public `CS.snippets` API.
3. On each tips trigger: stop propagation → resolve explicit `all` or current context → select and de-duplicate keys → translate and sanitize → replace list items → position from that trigger → show. A view transition hides the panel; the next open resolves afresh. Search input requires no transition or re-render because it does not change context.
4. On left-action refresh: drilled state hides the old primary action before exposing Subfolder; non-drilled state restores Folder and hides Subfolder. No branch calls `startInlineSnippetPrompt`, which no longer exists.
5. Simulation: with search text on main, **? Tips** opens the four main items with the Settings pointer first. Drill into a folder → only Subfolder remains on the left, folder tips explain right-panel Save, and entering title/content there still saves into that folder. Open Settings → the footer ? Tips button stays hidden and the section's single **All tips** button opens the combined de-duplicated list (main + folder + `tip_backup` + `tip_local`). Switching to TR translates the same rendered keys; no reload or persisted tips state is involved.

### Scope Boundaries

- No fourth/search tips context, tips history, dismissal, preference, storage migration, or new persisted state.
- No change to right-panel fields, Save/Update/Cancel, drafts, search filtering, folder drill state, subfolder creation, or snippet/folder context menus.
- No change to `buildOptionsView(onBack)`, its existing return object, `CS.snippets` 19-key API, script injection order, or stylesheets.
- No retention of a hidden quick-add input path or dead `startInlineSnippetPrompt` export; no unrelated cleanup of other legacy tip keys.

## Feature F3: Post-Final-Test Fixes — Tips Layout, Tips Dismissal, Move-to-Folder Menu, Delete-Prompt Hint (user-reported 2026-12-15; ships 1.2.27)

Purpose: close the four defects the user reported after the one final combined 3D test (everything else reported OK): (a) tips popup text layout not clean in **any** tips popup; (b) clicking outside an open tips popup does not dismiss it (only ESC works); (c) add **Move to another folder** to the snippet right-click menu, plus a teaching tip; (d) add a "double-click to rename" hint line to the subfolder delete prompt.

### F3 Assumptions (Disputable, listed first)

1. [assumed] The user's screenshot could not be opened by orchestrator tooling; the tips layout defect is pinned from code. Adjudicated root cause: `.cs-tip` is `display:flex`, so every inline segment of a tip (the `•` pseudo-element, each `<strong>`, and each run of text) becomes a separate flex item separated by `gap:8px`. Sentences are shattered into side-by-side fragments instead of one flowing line, and long tips overflow the fixed 340px panel — which is why the defect appears in every tips popup (every tip contains a `<strong>`). This must be re-confirmed by the user's retest; if the retest still shows a layout problem the CSS fix is wrong and F3 is re-planned before 1.2.27 ships.
2. [assumed] "Clicking outside should dismiss" means: any primary pointer-down that lands outside the tips panel (and not on the tips trigger) closes it; clicks inside the panel and on the trigger keep it open (the trigger still toggles).
3. [assumed] "Move to another folder" means top-level folders only, plus the root bucket the app already calls **Unfiled** (`CS.constants.UNFILED`, stored as `folder:''`). Subfolders are NOT offered as destinations; subfolder moves already exist through drag-drop. Moving to a folder clears the snippet's subfolder (identical to drag-to-folder); the two-attribute folder+subfolder move is out of scope.
4. [assumed] The folder picker is a second-level list swapped inside the single existing context-menu element (no new menu element, no new module, no native prompt, no nested flyout). Because no submenu mechanism exists today, the picker shows destination buttons in the same menu box; Back / ESC / outside-click hides the menu.
5. [assumed] The menu move reuses the exact mutation→persist→render sequence the folder drag-drop performs (`overlay-snippets-view.js` `bindFolderDragDrop` drop handler: set `folder`, `delete subfolder`, `updatedAt=now`, `sortOrder=-1`, `CS.snippetsState.enqueueWrite(saveSnippets)`, `CS.snippetsPersistence.load()`, toast). That sequence is extracted into one shared function so the menu and folder drag-drop cannot drift.
6. [assumed] The teaching tip is one new `tip_move` key added to the MAIN contextual tips list (and therefore into All tips via the existing union); this supersedes F2's four-item main list with five.
7. [assumed] The delete-prompt hint is appended to the existing `confirm_delete_subfolder` string (EN+TR) as a new line, so the native confirm shows a second line "Tip: double-click a subfolder header to rename it." It appears only in the subfolder header context-menu confirm, which is the only caller.
8. [assumed] Destination labels: root shows as **Unfiled** (EN) / natural Turkish (TR) via `menu_move_root`; the action label is `menu_move_folder`; the Back control reuses the existing `btn_back` key.
9. [assumed] All new text ships EN+TR; no other key renamed; version 1.2.27; CSS is edited in `styles/components.css` and the generated `overlay-styles.js` + `overlay-bundle.js` are regenerated with `node build.js` (runtime uses the bundle because `USE_BUNDLE=true`).

### Behavior Contract

#### F3A Tips layout (CSS)

1. `.cs-tip` must render each tip as ONE flowing block of inline content: convert from `display:flex` to `display:block` with `position:relative; padding-left:14px`, and make `.cs-tip::before` out-of-flow (`position:absolute; left:0;`) so `<strong>` runs and text wrap as a normal paragraph, never as gap-separated flex items.
2. `.cs-tip.cs-tip-warning` keeps its padded/colored box and its `⚠` bullet; its left padding must still clear the bullet.
3. `.cs-tips-panel` width must never exceed the viewport: `width: min(340px, calc(100vw - 32px))` (or equivalent).

#### F3B Tips outside-click dismissal (JS, overlay-ui-context.js)

1. While the tips panel is open, a primary-button `pointerdown` anywhere in the shadow root whose target is neither inside `tipsPanel` nor inside the tips trigger (`CS.uiState.btnTips`) closes the panel — a shadow-root capture listener mirroring the context-menu dismiss (current lines 211-218).
2. Clicks inside the panel never close it; the trigger still toggles (its click handler stops propagation; the dismiss listener must exclude the trigger so no open→instant-close race occurs).
3. ESC behaviour is unchanged (onKey closes tips first, then menu, then overlay).
4. The existing backdrop `click` tips-close branch may remain (harmless, idempotent).

#### F3C Move-to-folder menu (JS: folders.js + view.js + ui-context.js)

1. Snippet context menu gains one item `menu_move_folder` ("Move to folder…"), visible only when `targetType==='snippet'`.
2. Activating it replaces the menu contents with a destination list: first **Unfiled** (root → `folder:''`), then every folder in `CS.state.folders` (sorted like the folder datalist), plus a **Back** (`btn_back`) control. Selecting a destination calls `CS.snippetsFolders.moveSnippetToFolder(snippet.id, dest)` (root passes `CS.constants.UNFILED`) then hides the menu.
3. `CS.snippetsFolders.moveSnippetToFolder(snippetId, targetFolderName)` is the single mutation path: load snippets, find by id, skip non-snippets/subfolder markers, `targetFolder = targetFolderName===UNFILED ? '' : targetFolderName`; if `item.folder!==targetFolder || item.subfolder` then set `folder`, `delete subfolder`, `updatedAt=Date.now()`, `sortOrder=-1`, `await enqueueWrite(saveSnippets)`, `await snippetsPersistence.load()`, toast (`toast_moved_main` for root, else `toast_moved {folder}`); on error record `move` + `err_save` toast.
4. `bindFolderDragDrop`'s drop handler is refactored to call the same function (keeping its `UNFILED` early return and its dragover/dragleave highlight), so menu and folder drag-drop share one implementation.
5. Choosing the snippet's current folder when it has no subfolder is a no-op (no write, no toast).

#### F3D Subfolder delete-prompt hint (i18n)

1. `confirm_delete_subfolder` gains a trailing line: EN "Tip: double-click a subfolder header to rename it." / TR natural equivalent; the delete sentence itself is unchanged.
2. Only the subfolder header context-menu calls this key, so the hint appears exactly in the prompt the user referenced.

### Execution Order And Conflict Rules

1. Fixed seams first: `moveSnippetToFolder(snippetId: string, targetFolderName: string): Promise<void>` on `CS.snippetsFolders`; new label keys `menu_move_folder`, `menu_move_root`, `tip_move`; extended `confirm_delete_subfolder`.
2. `overlay-snippets-folders.js` (function) must land before `overlay-ui-context.js` (calls it) and before `overlay-snippets-view.js` (drag refactor calls it).
3. `overlay-ui-context.js` is touched by BOTH F3B dismissal and F3C menu, delivered in ONE task; its `tip_move` addition depends on the `tip_move` key in `overlay-i18n.js` for correct text (else the raw key shows).
4. CSS (`styles/components.css`) is independent; but `overlay-styles.js` and `overlay-bundle.js` must be regenerated after CSS and after every JS edit, because the shipped overlay is the bundle (`USE_BUNDLE=true`).
5. Conflict precedence: the tips-dismiss pointerdown must exclude the trigger and panel or it fights the toggle; while the picker is open, `ctx.targetType` stays `'snippet'` so the existing outside-click/ESC dismissal still closes it.
6. Simulation: right-click snippet S in folder A → menu shows Edit/Delete/Move…; click Move… → list shows Unfiled, B, C…, Back; click C → S.folder='C', subfolder deleted, list reloads, toast "Moved to C", menu hidden. If S was already in C with no subfolder, choosing C does nothing. Open tips (`?` or All tips) → clicking any card/backdrop closes tips, clicking `?` again toggles, ESC still closes. This is deterministic; the only claim not provable from code is that the CSS fix visibly cleans wrapping — that is the retest gate.

### Scope Boundaries

- No new module, storage key, schema/migration, or extra menu element (picker reuses the one element); no injection-order change beyond adding the folders.js function.
- No subfolder destinations, no multi-select move; no drag behaviour change except routing the folder-drop mutation through the shared function.
- No change to Edit/Delete/Rename/Sort/Insert-Subfolder, tip lists other than adding `tip_move`, panel position formula other than the width clamp (plus optional defensive right/top clamp), or the delete-snippet/folder prompts.
- No i18n rewrites beyond the added keys and the subfolder-hint line.

### F3 Acceptance Checks

- A1 (CSS, retest) Every tips popup (main, folder, All tips) shows each tip as normal wrapped bullet text with `<strong>` inline — no gap-fragmented words, no horizontal scroll; long tips wrap within the panel.
- A2 Open tips, click anywhere in the overlay outside the panel → tips close; click inside panel → stays; click the `?` trigger → toggles; ESC still closes.
- A3 Right-click snippet → "Move to folder…" appears; picker lists Unfiled + all folders + Back; choosing a folder moves the snippet (folder set, subfolder cleared), persists across reopen/reload, correct toast; folder drag-drop still moves identically.
- A4 Right-click a subfolder → delete confirm shows the extra "double-click to rename" line in EN and TR.
- A5 `node build.js` regenerates `overlay-styles.js` and `overlay-bundle.js`; `node build.js --check` passes; `powershell -NoProfile -File "tools/gate.ps1" all` passes; reviewer PASS.

## Future Feature Proposal: Backup Reminder Popup (Separate Follow-Up)

**Not in current refactor scope.** Recorded here for future implementation.

### Trigger Design

- On overlay open (`overlay-index.js` bootstrap), check:
  - `chrome.storage.local.get('cleanshelf_last_backup')` → timestamp (ms) or null (`lastBackupAt`)
  - `CS.state.snippets.length > 0` (user has data worth backing up)
  - Not dismissed permanently, not snoozed
  - `Date.now() - lastBackupAt > 7 * 24 * 60 * 60 * 1000` (7 days since last successful export)
  - If `lastBackupAt === null` (never exported), behavior unspecified for future implementation — not a current assumption

### Dismiss / Snooze Design

- Toast via existing `CS.toast.showToast()` with actions: "Export Now", "Later (7 days)", "Never"
- "Export Now" → opens Options view, focuses Export button
- "Later" → sets `cleanshelf_backup_snooze_until = Date.now() + 7d`
- "Never" → sets `cleanshelf_backup_dismissed = true`
- Both stored in `chrome.storage.local`

### Storage Keys (New)

- `cleanshelf_last_backup` (number, ms) — set on successful export (replace or merge)
- `cleanshelf_backup_snooze_until` (number, ms) — optional
- `cleanshelf_backup_dismissed` (boolean) — optional

### Acceptance Criteria (Future)

- Reminder appears only when conditions met (has snippets, >7 days since last export, not dismissed/snoozed)
- "Export Now" navigates to Options > Export
- "Later" suppresses for 7 days
- "Never" suppresses permanently
- Successful export (replace or merge) updates `cleanshelf_last_backup = Date.now()`
- No new UI screens, no new dependencies, uses existing toast/action pattern
- Does not fire on first run if no snippets exist (grace period)

## Acceptance Criteria (Refactor)

- Extension loads and functions identically to v1.2.10 (except data-safety error surfacing)
- All existing features work: folders, subfolders, drag-drop, undo, export/import, drafts, themes, search, debug panel
- No console errors in normal operation
- CSP does not break any functionality
- Build step (if added) produces identical concatenated output
- Tests pass for covered modules (Milestone 4)
- Data-safety fixes: storage write failures visible via toast/error panel; draft flush errors recorded; oversized imports refused with clear message

## Out of Scope (Refactor)

- Changing storage schema or migration
- Adding new user-facing features (backup reminder is separate proposal)
- Changing UI/UX beyond bug fixes and data-safety error surfacing
- Rewriting in TypeScript (declarations only)
- Framework adoption (React, Vue, etc.)

## [Assumed] Items (Require User Confirmation if Disputed)

1. Import version migration logic: export includes `"version": 3`; import ignores it; no forward/backward compatibility logic exists. Future migration strategy [assumed] not designed.
   **Reason for warning-only version mismatch**: Imported files are already normalized field-by-field with safe defaults (missing id → crypto.randomUUID, missing title/folder/content → '', invalid type/subfolder/sortOrder → undefined, missing createdAt → Date.now()). Converting formats would be untested and could damage user data; warning preserves safety without risking migration bugs.
2. chrome.storage.local quota ~10MB is the effective limit for import pre-check; exact QUOTA_BYTES may vary by browser. [assumed]
3. Draft flush on beforeunload/pagehide: adding handlers may not fire reliably in service worker context; overlay is content-script injected, so window handlers work. [assumed]
4. Data-safety error surfacing via existing toast/recordError is sufficient; no new error UI needed. [assumed]
5. Milestone 2.6 (Data Safety) completes before 3A; reviewer warning on drag-drop/storage schema/sanitizeHtml/draft timing respected — those not touched in 2.6. [assumed]
6. Backup reminder clock: 7 days since last successful export (`lastBackupAt`), not 7 days since snippets first existed. If never exported, future feature specifies behavior — not a current assumption. [assumed]
