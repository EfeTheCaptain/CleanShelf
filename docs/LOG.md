# CleanShelf Improvement Log

## 2026-11-25 - Project Audit & Planning

- Audited full codebase (15 overlay modules, background, manifest, styles)
- Created SPEC.md with 18 identified issues across security, code quality, bugs, performance, UX
- Created ROADMAP.md with 5 milestones
- Git baseline: commit 21268a2 (v1.2.8)

## 2026-11-25 - Milestone 1: Security & Critical Fixes (COMPLETED)

- Added CSP to manifest.json: `script-src 'self' 'wasm-unsafe-eval'; object-src 'none';`
- Fixed i18n innerHTML XSS vector: added `sanitizeHtml()` allowlist (strong, b, em, i, br, span)
- Fixed optional chaining in i18n: `CS.state?.settings?.language` in `t()` and `applyTranslations()`
- Cleaned up singleton guard in overlay-constants.js: removed `globalThis.CleanShelf = { aborted: true }` side effect
- Removed duplicate dark-sepia theme definition from overlay-styles.js (was defined twice)
- All changes verified by reading modified files

## 2026-11-25 - Milestone 2: Code Quality Tooling (COMPLETED)

- Added ESLint config (eslint.config.js) with flat config, browser globals, recommended rules
- Added Prettier config (.prettierrc) with consistent formatting
- Added TypeScript declaration file (types/cleanshelf.d.ts) with full module interfaces
- Added JSDoc `@typedef` and `@type` annotations to all 15 overlay modules
- Added @types/chrome for Chrome API types
- Added tsconfig.json for type checking
- Added package.json with npm scripts: lint, lint:fix, format, format:check, typecheck
- Fixed all ESLint errors (empty catch blocks)
- Formatted all files with Prettier
- TypeScript check passes (no errors)

## 2026-11-26 - Reviewer Fixes (COMPLETED)

- Fixed HIGH: Restored `globalThis.CleanShelf = { aborted: true }` in overlay-constants.js to preserve toggle-close behavior
- Fixed MEDIUM: Rewrote `sanitizeHtml()` in overlay-i18n.js to use querySelectorAll instead of TreeWalker (fixes incomplete sanitization)
- Fixed MEDIUM: Exported `sanitizeHtml` from i18n module and used it in overlay-index.js:328 for tips first-paint
- Fixed MEDIUM: Updated package.json lint scripts for ESLint 9 (removed deprecated `--ext` flag)
- Fixed MEDIUM: Updated eslint.config.js - removed dead globals (CS, NodeFilter), added `caughtErrorsIgnorePattern`
- Fixed LOW: Removed non-existent `build` script from package.json

## 2026-11-26 - UI/UX Fixes (COMPLETED, pending commit)

- Fix 1: Details-view drill header (`.cs-back-btn`) now pinned above the scrollable list via `listEl.parentElement.insertBefore`, with `flex-shrink:0`; stale header cleared on non-drill renders
- Fix 2: Drag-scroll now works while dragging over a `.cs-item` (edge auto-scroll replicated at card `dragover`; card `stopPropagation` was blocking the list listener)
- Fix 3: Dropping an item into a subfolder box no longer moves the box (subfolders keyed by stable insertion order in manual sort, grid + list)
- Fix 4a: Details view defaults to Compact (`compactView: true`)
- Fix 4b: Back-button context menu now dismisses on left-click outside (capture `pointerdown` + `e.composedPath()` for Shadow DOM)
- Reviewer caught 2 HIGH blockers (Shadow DOM retargeting broke menu-item selection; orphan drill header leaked into non-drill views) - both fixed
- Verified: lint 0 errors, typecheck 0 errors. Runtime behavior not browser-tested.

## 2026-11-27 - v1.2.10 Context-menu regression (COMPLETED, pending browser test)

- Symptom: right-click -> Edit did nothing; every context-menu item (Edit, Delete, Rename, Sort, Insert Subfolder) was dead
- Root cause: the Fix 4b left-click dismiss listened on `document` and tested `e.composedPath()`. The overlay's shadow root is `mode: 'closed'`, so composedPath() is empty there, the check always read "outside the menu", and `ctx.hide()` ran on pointerdown - before the item's click event - nulling `ctx.targetData` before `startEdit` was called
- This was the same defect class the reviewer flagged HIGH during the 1.2.9 fixes; the previous repair patched the check instead of its location
- Fix: removed the document-level listener; the dismiss now observes `pointerdown` on the shadow root in the CAPTURE phase, where `e.target` is the real node and the card's bubble-phase `stopPropagation` (index.js:40) cannot hide card/folder clicks. Capture is required, not optional
- Hardening: `startEdit` gained `if (!snippet) return;` - it is an exported API and previously threw on a non-snippet target
- Version 1.2.9 -> 1.2.10 (package.json, manifest.json, README badge, CHANGELOG)
- Verified: lint 0 errors, typecheck 0 errors, manifest parses. Runtime behavior NOT yet browser-tested.

## 2026-12-14 08:45:46 +03:00 - Milestone 2.6 data safety (IMPLEMENTED, reviewer PASS, pending browser test)

- Storage writes (snippets, folders, draft set/remove) now record the error, show the existing "Save failed" toast when available, and still propagate failure to callers (`overlay-storage.js`).
- Draft flush is async and awaited on both overlay close paths (`overlay-index.js`); page-exit (`beforeunload`/`pagehide`) flush is best-effort; debounce values unchanged (400ms fast / 2000ms relaxed).
- Import refuses files over 10MB before reading/writing and warns (debug panel only) when the export `version` is not 3; imports otherwise continue with existing field normalization (`overlay-export-import.js`, `overlay-i18n.js`).
- Safety audit confirmed current security posture: CSP present, no unsanitized user/imported data reaches HTML sinks, no eval/message surface; main remaining gaps before this slice were silent storage failures, draft-flush loss, and no import size guard.
- Verified: full gate wrapper passed (`gates failed: 0`; lint 0 errors/212 pre-existing warnings, typecheck pass, format check pass); reviewer round 2 PASS after close-race fix. Runtime behavior NOT yet browser-tested.
- Backup-reminder popup remains a separate future-feature proposal (7 days since last successful export); not implemented in this milestone.
- User browser confirmation 2026-12-14 08:51:08 +03:00: "yeah ait works just fine" — runtime smoke test passed for the data-safety slice.

## 2026-12-14 09:39:40 +03:00 - Milestone 3A.1 helper extraction (IMPLEMENTED, reviewer PASS, pending browser test)

- Six pure helpers moved verbatim from `overlay-snippets.js` into new `overlay-snippets-helpers.js` as `CS.snippetsHelpers`: getFilteredSnippets, isSearchActive, queryOverlay, orderedSubfolders, groupByFolder, getUniqueTitle. Internal call sites switched to the namespace; the public `CS.snippets` API remains the same 19 keys.
- `background.js` loads the helper file immediately before `overlay-snippets.js` (classic injected scripts, no ES module imports). `types/cleanshelf.d.ts` gained `CleanShelfSnippetsHelpers`.
- Formatting drift after the coder run was repaired mechanically by the orchestrator because the coder's shell was denied on the follow-up (one-line stop, no retries).
- Verified: full gate wrapper `gates failed: 0` (lint 0 errors/213 warnings, typecheck pass, format pass); reviewer PASS with all six helper bodies verbatim and all 19 exported names unchanged. Runtime behavior NOT yet browser-observed for this slice.
- User green for 3A.1: "start 3a I gave the green" (2026-12-14).
- User brief test of 3A.2: "Tested. not battle tested but tested briefly." (2026-12-14 22:31:07 +03:00)
- User verification stance: "Don't close it as fully securely tested. There is always possibility for bugs. And I accept that. Instead, with documentation and comments explain the job that was done(or instruct your agents to do so). So that future bugs can be detected and pin pointed easier."
- DECIDED: verification recorded as "briefly tested by user; not battle tested; not fully/securely tested". Documentation/comments are the defect-tracing record.

## 2026-12-14 10:30:00 +03:00 - Milestone 3A.2 shared runtime state (IMPLEMENTED, reviewer PASS, pending browser test)

- New `overlay-snippets-state.js` is now the sole owner of the shared runtime state that used to live at module scope in `overlay-snippets.js`: the serialized write queue (`writeChain`/`enqueueWrite`), edge auto-scroll (`EDGE_THRESHOLD`, `EDGE_SCROLL_SPEED`, `scrollDrag`, start/stop/tick), the moved-item flash markers, and the density list/`currentDensity`. Exposed as `CS.snippetsState` with 9 members; `tickEdgeScroll` and the raw variables stay private.
- `overlay-snippets.js` keeps all logic but reaches that state only through `CS.snippetsState.*` at call time; `background.js` loads helpers, then state, then `overlay-snippets.js`. `types/cleanshelf.d.ts` gained `CleanShelfSnippetsState`.
- Why this slice came first: the renderers call folder/edit helpers and those call the renderers back, and both sides touch this mutable state, so state needed one owner before any group moves (docs/ROADMAP.md:111).
- Verified: full gate wrapper `gates failed: 0` (lint 0 errors/214 warnings, typecheck pass, format pass); reviewer PASS — moved code byte-identical to HEAD (constants 60/13, rAF re-arm, `writeChain.then(fn, fn)` + `run.catch(() => {})` semantics), zero bare references left, 19-key `CS.snippets` export unchanged. Runtime behavior NOT yet browser-observed for this slice.
- Versioning rule now active per user: each completed slice gets a +0.0.1 patch bump and a brief CHANGELOG entry. v1.2.11 = data safety, v1.2.12 = 3A.1 helpers, v1.2.13 = 3A.2 state.
- User brief test 2026-12-14 22:31:07 +03:00: "Tested. not battle tested but tested briefly." Recorded exactly that way — NOT battle tested, NOT fully/securely tested. User accepts residual bug possibility and directed that work be explained in documentation and comments so future defects can be found and pinpointed. Traceability docs: `overlay-snippets-state.js` ownership header (3A.2 slice) and `docs/how-it-works/overlays.md`.

## 2026-12-14 23:33:59 +03:00 - Milestone 3A.3 persistence (IMPLEMENTED, gates pass, review code PASS re-scoped, browser test pending)

- New `overlay-snippets-persistence.js` now owns `load` and `handleSave`, moved verbatim out of `overlay-snippets.js`; it exposes `CS.snippetsPersistence = { load, handleSave }`. Inside, calls back into the view layer through late-bound `CS.snippets.render*` / `updateFolderInputState` at call time; `overlay-snippets.js` keeps invocation-time forwarders so public `CS.snippets` stays 19 keys and `overlay-index.js` / `overlay-export-import.js` needed no edits. Injection order: helpers, then state, then persistence, then `overlay-snippets.js`.
- Reviewer verdict was FAIL on literal "untouched files" wording only: this working tree still carries the earlier reviewed v1.2.11 data-safety edits (`overlay-index.js`, `overlay-export-import.js`, `overlay-storage.js`, `overlay-drafts.js`, `overlay-i18n.js`), so those criteria read literally against `git status` fail. Every 3A.3 code criterion was confirmed met (verbatim move, permitted substitutions only, no load-time capture, no injection-time cycle; first real `load()` is the `overlay-index.js` bootstrap). Orchestrator re-scoped that wording criterion to the prior accepted slice; nothing was reverted. Recorded at docs/ROADMAP.md:128 and :143.
- Verified: orchestrator full gate `gates failed: 0` before and after the version bump (lint 0 errors, typecheck pass, format pass); reviewer reproduced a green gate independently. Browser behavior NOT yet observed for 3A.3; the smoke checkbox stays unticked at docs/ROADMAP.md:144. NOT battle tested, per user stance.
- Traceability (user-directed): plain-language header comment on `overlay-snippets-persistence.js`; new maintainer map `docs/how-it-works/overlays.md` (69 lines), indexed in `docs/README.md`.
- Version 1.2.14: `manifest.json`, `package.json`, `package-lock.json`, README badge, CHANGELOG entry. v1.2.14 = 3A.3 persistence.
- User brief test of 3A.3, 2026-12-15: reload, create + edit a snippet, duplicate-title prompt — "working nicely". Recorded as a brief test only; same stance as before: NOT battle tested, NOT fully/securely tested.
- New feature request 2026-12-15 (understanding pending user approval): left-clicking a snippet should copy it AND load it into the edit boxes like Edit does, so long content can be read in full before leaving the page; reading truncated cards / expanded density one by one wastes time when a group holds many snippets. Open choices put to the user: copy+fill vs fill-only, and the safeguard for unsaved new text sitting in the boxes. Separate feature slice, not part of 3A.4 folders.

## 2026-12-15 03:03:09 +03:00 - Feature F1 click copies + loads + highlight (IMPLEMENTED, gates pass, reviewer PASS, browser test pending)

- Approved behavior (docs/INTERVIEW.md 2026-12-15): Q1 "Copy + show in boxes", Q2 "Replace with clicked" (no confirm; unsaved box text is lost by design), plus addendum: the loaded card gets a visible highlight ("Let them have highlight when selected").
- Implementation (overlay-snippets.js + overlay-styles.js only): card click starts `CS.clipboard.copySnippet(snippet)` (not awaited, so the boxes always follow the LAST click) then calls late-bound `CS.snippets.startEdit(snippet)` — the exact path right-click Edit uses. Highlight `cs-editing` (theme `--cs-accent` border+outline) is applied by startEdit, re-applied when cards rebuild while `editingSnippetId` is set, cleared by cancelEdit; after save the rebuild sees null edit state so nothing re-highlights. Traceability comment at the handler names the F1 slice and the late-binding obligation for the future view/edit slices.
- Verified: full gate `gates failed: 0` (lint 0 errors, typecheck 0, format clean) run by orchestrator before and after version bump; reviewer PASS on all acceptance criteria (AC7 gate not reproduced — reviewer sandbox denied shell; cited here instead). Reviewer caught a stale SPEC line 143 contradicting the highlight decision; planner rewrote it to [decided] and orchestrator verified the new text at docs/SPEC.md:143. Reviewer notes two browser-test-only checks: drag must not trigger the copy+load (Chromium normally fires no click after a drag; assumption 8 accepted no pre-suppression), and clicking a snippet not present in the filtered view leaves the form in edit mode with no highlighted card until the next render.
- NOT battle tested, NOT fully/securely tested (user stance). Browser smoke pending: click copies+fills, unsaved text replaced, highlight moves/clears, drag reorder unaffected, right-click Edit unchanged.
- Version 1.2.15: manifest, package.json, package-lock (local), README badge, CHANGELOG; maintainer map docs/how-it-works/overlays.md updated (F1 triage rows + slice list). Next planned slice: 3A.4 folders -> would ship as 1.2.16.
- User brief test of F1, 2026-12-15 03:12:00 +03:00: "correct, green to move" (after being asked to click-test copy/load/highlight/drag at the 1.2.15 reply). Recorded as brief test only, same stance: NOT battle tested, never fully/securely tested. Proceeding to 3A.4 folder operations extraction.

## 2026-12-15 - Milestone 3A.4 folder operations (IMPLEMENTED, gates pass, reviewer PASS round 2, browser test pending)

- New `overlay-snippets-folders.js` owns the ten folder operations that used to sit in `overlay-snippets.js`: `normalizeSubfolderOrder`, `updateFolderInputState`, `bindFolderContextMenu`, `startRenameFolder`, `renameFolder`, `deleteFolder`, `updateLeftActionBtn`, `startInlineSnippetPrompt`, `insertSubfolder`, `createNewFolder` -> `CS.snippetsFolders`. Bodies verbatim (reviewer diff); calls back into the view/edit layer are late-bound `CS.snippets.*` and reloads go `CS.snippetsPersistence.load()`. `overlay-snippets.js` keeps the 19-key `CS.snippets` API via six invocation-time forwarders, so `overlay-index.js` menus and `overlay-i18n.js` needed no edits. Injection order: helpers, state, persistence, folders, snippets.
- Reviewer round 1 FAIL was real and narrow: `types/cleanshelf.d.ts` referenced `CleanShelfSnippetsFolders` without declaring it — `tsc --skipLibCheck` does not check inside `.d.ts` files, so the green typecheck masked it. Fixed by declaring the interface (now types/cleanshelf.d.ts:149-160, 10 members); round 2 PASS. Lesson folded into orchestrator lessons (grep that every referenced type name has a declaration, because skipLibCheck masks missing types in declaration files).
- The implementing coder hit its step limit before running its check, so the orchestrator verified residuals by grep (zero bare references, forwarders correct, order correct) and ran `tools/gate.ps1 all` green twice (lint 0 errors/218 warnings, typecheck 0, format clean).
- NOT battle tested. Folder flows (rename commit, delete + Undo, insert subfolder, left-button modes, folder input enablement, drag-to-folder, context menus) have NO browser observation yet; ROADMAP smoke box stays unticked until the user tests.
- Version 1.2.16: manifest, package.json, package-lock (local), README badge, CHANGELOG. Maintainer map docs/how-it-works/overlays.md refreshed to 18 injected files + new ownership/symptom rows. Next planned slice: 3A.5 -> 1.2.17.

## 2026-12-15 05:37:50 +03:00 - Feature F2 page tips + drilled button removal (IMPLEMENTED, gates pass, reviewer PASS, browser test pending)

- Trigger: user brief test of 3A.4 — folder CRUD/rename/drag/delete+Undo OK ("rest OK"), but the bottom "? Tips" button (same 10 tips everywhere) was "horrendous. Not very helpful", and the drilled-view "+ Snippet" quick-add button "doesn't do anything" because title/content entry already lives on the right panel. User decisions (question tool): inside a folder show ONLY Subfolder; exactly 3 pages main/folder/settings — later revised by user directive to two contextual lists (main incl. search, folder) because Settings has no reachable footer button; keep bottom ? Tips button with page-following content; Settings gets ONE "All tips" button in its own small section. User then ordered autonomous operation: "You decide what goes where. As long as it is appropriate I'm fine... Only ask for critical decisions." (recorded in docs/INTERVIEW.md + memory/user-language.md).
- F2A tips: hardcoded 10-item list replaced by a dynamic renderer in overlay-index.js — TIPS_MAIN [tip_all_settings, tip_rc, tip_copy, tip_search], TIPS_FOLDER [tip_all_settings, tip_folder_form, tip_subfolder, tip_rename], All = de-duplicated union incl tip_backup/tip_local/tip_drag/tip_reorder/tip_drag_sub (overlay-index.js:325-337, verified). Context = drilledFolder!==null ? folder : main; search never switches. Late-bound seam CS.ui.tips {toggle, showAll, hide} (:716-720); panel positioned from invoking anchor, rebuilt each open, sanitized via existing sanitizeHtml, warning style only on tip_backup, closes on showMain/showOptions transitions. Settings (overlay-options.js) gained one Tips group with a single All tips button. New EN+TR keys tip_all_settings/tip_search/tip_folder_form/btn_all_tips; tip_plus deleted both languages.
- F2B button: drilled branch of updateLeftActionBtn now hides primary button (only + Subfolder remains); startInlineSnippetPrompt deleted from code, CS.snippetsFolders export (now 9 members), and types. Right-panel creation inside a folder still saves into drilledFolder (persistence untouched).
- Process notes: implementing coder hit step limit with two residual edits undone (export line + types interface); finisher coder applied them literally; orchestrator grepped residuals to zero and confirmed Turkish text intact after prettier. Reviewer PASS on all criteria (gate cited, sandbox-denied shell noted). Orchestrator full gate after final edits: `gates failed: 0` (lint 0 errors / 215 pre-existing warnings, tsc 0, format clean).
- NOT battle tested. Browser smoke pending: main-with-search vs drilled tips lists (pointer first), Settings single All tips opens full list, TR without raw keys, drilled left side Subfolder-only, outside Folder works, right-panel create inside folder persists there. ROADMAP browser boxes stay unticked.
- Version 1.2.17: manifest, package.json, package-lock (local), README badge, CHANGELOG. Maintainer map + ROADMAP updated. Next planned slice: 3A.5 edit operations -> 1.2.18, after user browser check.

## 2026-12-15 06:45:14 +03:00 - Slice 3A.5 edit operations moved (IMPLEMENTED, gates pass, reviewer PASS static-only, browser test deferred)

- Moved `hasEditChanges`/`startEdit`/`cancelEdit`/`deleteSnippet` verbatim from `overlay-snippets.js` to new `overlay-snippets-edit.js` as `CS.snippetsEdit` (4 members, traceability header; F1 highlight byte-identical inside). Staying `cancelEdit()` sites converted to `CS.snippetsEdit.cancelEdit()`; four public forwarders keep the 19-key `CS.snippets`. Injection order: helpers, state, persistence, folders, edit, snippets. `CleanShelfSnippetsEdit` + `snippetsEdit?` declared in `types/cleanshelf.d.ts`.
- Reviewer PASS on all criteria it could read; byte-compare of moved bodies was NOT verified by the reviewer (sandbox shell denied, git diff unavailable) and gates were not re-run by it. Orchestrator read the pre-move bodies, grep-verified residuals and converted call sites after the move, and ran `tools/gate.ps1 all` twice: `gates failed: 0` (lint 0 errors / 216 pre-existing warnings).
- NOT battle tested. Browser smoke (form/folder lock, cancel +-changes, save edit, delete+undo, switch while editing) deferred to the final combined test after 3D per user waiver 2026-12-15; ROADMAP box stays unticked.
- Version 1.2.18: manifest, package.json, package-lock, README badge, CHANGELOG. Next planned slice: 3A.6 view/renderers -> 1.2.19.

## 2026-12-15 06:45:14 +03:00 - Slice 3A.6 view/render functions moved (IMPLEMENTED, gates pass, reviewer PASS static-only, browser test deferred)

- Moved all ten remaining functions verbatim from `overlay-snippets.js` to new `overlay-snippets-view.js` as `CS.snippetsView` (10 members): `timeAgo`, `renameSubfolder`, `deleteSubfolder`, `buildSubfolderHeader`, `buildSnippetCard`, `bindFolderDragDrop`, `renderFolderList`, `renderListView`, `renderGridView`, `renderSnippets`. `overlay-snippets.js` (~100 lines) now holds only typedefs, moved-marker comments, and the 19-key export forwarders. Load order: view loads between edit and snippets. `CleanShelfSnippetsView` (10 members) declared in types. Conversions only where ownership forced them: staying renderer calls -> `CS.snippetsView.*` (part 6a), one `renderSnippets()` -> `CS.snippets.renderSnippets()` inside `buildSubfolderHeader` (6a, re-localized to bare in 6b), one `renderGridView()` -> `CS.snippets.renderGridView()` inside inserted `renderSnippets` (6b-1, re-localized in 6b-2). F1 click order in moved `buildSnippetCard` verified verbatim (copySnippet then startEdit, no await).
- Process: the ~840-line move was split 6a (leaf/builders) + 6b (renderers; b-1 small, b-2 grid) after repeated coder step-limit deaths left mid-move corruption twice; each repair was orchestrator-inventoried on disk and finished by narrow finisher passes (insert-first, chunked deletions). Prettier --write applied by orchestrator to the two snippets files at the checkpoint.
- Reviewer PASS on all 8 criteria it could read; sandbox shell denied so no git diff, gates, tsc, or byte-compare vs HEAD by the reviewer (seam reads clean; no duplication/truncation found). One nit: 8 same-file calls still `CS.snippetsView.`-prefixed — orchestrator verified exact lines, coder restored bare sibling calls (2/4/2 sites), tsc pass.
- Orchestrator gates: `tools/gate.ps1 all` -> `gates failed: 0` (lint 0 errors / 217 pre-existing warnings, typecheck pass, format clean).
- NOT battle tested. Full 3A.6 browser smoke deferred to the final combined test after 3D; ROADMAP box stays unticked.
- Version 1.2.19: manifest, package.json, package-lock (both cleanshelf entries; remaining lockfile 1.2.18 is `@types/har-format`), README badge, CHANGELOG. Next planned slice: 3A.7 public API index -> 1.2.20; maintainer map refresh after 3A.7.

## 2026-12-15 06:56:25 +03:00 - Slice 3A.7 public API index (IMPLEMENTED, gates pass, reviewer PASS criteria 1-4, browser test deferred)

- Replaced `overlay-snippets.js` with `overlay-snippets-index.js`: identical IIFE/typedefs/markers/export table except exactly two lines — `groupByFolder` and `getUniqueTitle` converted from direct `CS.snippetsHelpers.*` references to invocation-time forwarders, so all 19 `CS.snippets` keys are forwarders to the six internal namespaces. Orchestrator Compare-Object diff before deletion: 84 lines both sides, only those 2 lines differ. Old file then deleted by orchestrator (worker shell denied file deletion; recoverable via git). `background.js` slot renamed in place (last among snippets-family). Types untouched. Remaining `overlay-snippets.js` mentions in *.js are 13 comment-only historical split-out headers in sibling files — no functional reference.
- Reviewer PASS on criteria 1-4 with path:line evidence (19 keys/order/forwarders, file absent, typedefs intact, namespace targets verified). Criterion 5 (gate evidence recorded in repo) came back NEEDS-USER/UNVERIFIED: reviewer sandbox shell denied (no gates/tsc/git), and this LOG entry intentionally follows review. Orchestrator holds the gate evidence directly: typecheck `gates failed: 0`, prettier clean on index+background, eslint 0 errors (3 pre-existing curly warnings), full `gate.ps1 all` clean at checkpoint after touch-ups. Byte-compare vs HEAD NOT verified by reviewer.
- Maintainer map `docs/how-it-works/overlays.md` refreshed by reader (20-file load order, edit/view/index ownership rows, retargeted symptom rows, v1.2.18-1.2.20 history lines; F2 rows and both honest-gap rows re-verified and kept). Reader hit step limit on first pass (no edits), completed on re-dispatch with inlined facts.
- NOT battle tested. Repeat smoke (3A.2-3A.6 lists) deferred to the final combined test after 3D per waiver; ROADMAP box unticked.
- Version 1.2.20: manifest, package.json, package-lock (both cleanshelf entries), README badge, CHANGELOG. Next planned slice: 3B split `overlay-index.js` -> 1.2.21.

## 2026-12-15 07:58:31 +03:00 - Slice 3B.1 UI build extracted (IMPLEMENTED, gates pass, reviewer PASS round 2, browser test deferred)

- Planner decomposed 3B into 3B.1 build (1.2.21) -> 3B.2 context+tips (1.2.22) -> 3B.3 events+lifecycle (1.2.23) -> 3B.4 bootstrap shim (1.2.24); 3C/3D shifted to 1.2.25/1.2.26. Pattern: new files inert at load, index invokes them after CS.state/CS.ui init preserving side-effect order; shared refs on one internal holder CS.uiState (searchInput/btnTips/savedOverflow now; tipsPanel/contextMenuEl optional types for 3B.2); public CS.ui keys unchanged (27).
- Moved construction verbatim from overlay-index.js (757->548 lines) into new overlay-ui-build.js (255 lines) as CS.uiBuild.build(showMain): host/shadow/backdrop/card/toast, header/main/left/right panels, form, options construction, footer. Index calls build once after init; 21-line alias block restores locals from CS.ui/CS.uiState/document; staying listeners (search/save/cancel/scroll/drafts) preserved. Types CleanShelfUIState/CleanShelfUIBuild + uiState?/uiBuild? added; background loads build immediately before index (last). Orchestrator range-compare caught two planned-range seam misses before deletion (L128 mainLayout.appendChild(leftPanel), L144 dragover close) — inserted into build.
- Reviewer round 1 caught a real defect gates cannot see: makeGearIcon stayed destructured only in index scope, so build() footer would throw ReferenceError (overflow already locked). Fixed both destructures; round 2 PASS with stranded-identifier sweep clean in both files. Accepted nit: index makeDraftIcons destructure now unused (0 calls), harmless.
- Orchestrator gates twice: tools/gate.ps1 all -> gates failed: 0 (lint 0 errors / 218 warnings, typecheck pass, prettier clean). Reviewer shell denied: no byte-diff vs HEAD, no gate re-run by reviewer.
- NOT battle tested; build() runtime unproven by execution. Browser smoke deferred to final combined test after 3D; ROADMAP box unticked.
- Version 1.2.21: manifest, package.json, package-lock (both cleanshelf entries), README badge, CHANGELOG. Next: 3B.2 context menu + tips -> overlay-ui-context.js (1.2.22).

## 2026-12-15 08:37:27 +03:00 - Slice 3B.2 context menu + tips extracted (IMPLEMENTED, gates pass, reviewer PASS round 2, browser test deferred)

- Moved tips panel/constants/functions, ?-button listener, context menu + ctx + seven handlers, shadow pointerdown dismiss, and CS.ui.tips seam verbatim from overlay-index.js (544->335 lines) into new overlay-ui-context.js (229 lines) as inert CS.uiContext.init(); index calls init once after build init plus 3 aliases (tipsPanel/contextMenu/ctx from CS.uiState/CS.ui); originals deleted in 3 chunk passes. Conversions only: shadow/btnTips -> CS.ui.shadow/CS.uiState.btnTips (incl. click-handler anchor argument — stranded ref caught by orchestrator grep pre-review and fixed), emissions CS.uiState.tipsPanel/contextMenuEl. Types CleanShelfUIContext + uiContext? added; background loads build->context->index (last). Public CS.ui.tips {toggle,showAll,hide} and CS.ui.contextMenu seam unchanged.
- Plan conflict resolved: allTipsBtn wiring stays in index for 3B.3 (ROADMAP L364 correction over L342); planner correcting L342/L344 text + adding the optionsBuilt.view conversion to 3B.3 at marking. HEAD predates F2, so no HEAD byte-diff exists for tips blocks; orchestrator range-compared each insert against the live pre-move file before deletion (64/64, 167/167, 18/18 lines modulo conversions) — reviewer round 2 ACCEPTED that evidence chain plus its HEAD spot-checks.
- Reviewer round 1 INCOMPLETE (hit max steps; criteria 1/3/5/6/7 PASS, 2/4 partial, gate unverified; created+deleted two temp files, confirmed absent). Round 2 narrow PASS: all 6 CS.snippets members used by the new file resolve in types + public forwarders; baseline evidence accepted.
- Orchestrator gates twice: tools/gate.ps1 all -> gates failed: 0 (lint 0 errors / 219 warnings, typecheck + format clean). Reviewer shell denied throughout.
- NOT battle tested; init() runtime unproven by execution. Browser smoke deferred to final combined test after 3D; ROADMAP box unticked.
- Version 1.2.22: manifest, package.json, package-lock (both cleanshelf entries), README badge, CHANGELOG. Next: 3B.3 events + lifecycle -> overlay-ui-events.js (1.2.23).

## 2026-12-15 09:46:51 +03:00 - Slice 3B.3 events + lifecycle extracted (IMPLEMENTED, gates pass, reviewer PASS, browser test deferred)

- Moved MAIN VIEW listeners, focus block (incl CS.ui.focusPrimary), debug conditional, showMain/showOptions/btnGear, close + host.__csClose, onKey, onPaste, AbortController/onPageExit/window listeners/host.__csCleanup, backdrop events, and allTipsBtn wiring verbatim from overlay-index.js (330->71 lines) into new overlay-ui-events.js (290 lines) as inert CS.uiEvents.init() with top aliases from CS.ui/CS.uiState; originals deleted in D1-D6 chunks after D0 conversions (late-bound showMain dispatcher into CS.uiBuild.build, single CS.uiEvents.init(), bootstrap -> CS.ui.focusPrimary() x2). Conversions only: ctx. -> CS.ui.contextMenu. (4 sites), savedOverflow restores, CS.ui.options.view, emissions CS.uiState.showMain/CS.uiState.ac. Types uiEvents?/CleanShelfUIEvents/ac?/showMain? added; background loads build->context->events->index (last). Interim index alias block remains for 3B.4 shim (unused-var lint warnings incl docEl/bodyEl/had* leftovers, reviewer cosmetic note).
- Insert passes range-compared vs live pre-move index before deletions (cumulative 233/233 nonempty lines identical modulo conversions+emissions); one doubled-backslash corruption in copied onKey caught by compare, fixed pre-deletion (single '\n' verified).
- Reviewer PASS all 8 criteria (gate criterion unverified by reviewer, shell denied; HEAD-diff not baseline due F2-era content).
- Orchestrator gates twice: tools/gate.ps1 all -> gates failed: 0 (lint 0 errors / 247 warnings, typecheck pass, format clean after prettier on touched + docs files).
- NOT battle tested; init() runtime unproven by execution. Browser smoke deferred to final combined test after 3D; ROADMAP box unticked.
- Version 1.2.23: manifest, package.json, package-lock (both cleanshelf entries), README badge, CHANGELOG. Next: 3B.4 shrink overlay-index.js to bootstrap shim (1.2.24).

## 2026-12-15 10:33:28 +03:00 - Slice 3B.4 bootstrap shim (IMPLEMENTED, gates pass, reviewer code criteria PASS, browser test deferred)

- Rewrote overlay-index.js (70->42 lines) as pure bootstrap shim: guard, @type-preserved state/ui init, late-bound dispatcher build (L11), CS.uiContext.init(), CS.uiEvents.init(), BOOTSTRAP banner + async block verbatim (settings/i18n guarded, drafts+snippets awaited, CS.ui.focusPrimary() x2). Deleted HOST_ID/el/makeDraftIcons destructures + entire alias block; finisher greps zero. Deviations from plan snippet accepted by reviewer: @type comments + banner retained, 42 vs ~35 lines (expanded try formatting). Milestone 3B file split now complete: build/context/events inert inits + shim, load order ...ui-build -> ui-context -> ui-events -> index last.
- Reviewer verdict FAIL only because v1.2.24 bump absent pre-bump (expected order); code criteria C1-C6 PASS, deviations ACCEPT, gate UNVERIFIED by reviewer (shell denied). Bump completed after review, orchestrator-verified on disk.
- Orchestrator gates: tools/gate.ps1 all -> gates failed: 0 (lint 0 errors / 220 warnings baseline, typecheck pass, format clean after prettier on index+CHANGELOG).
- NOT battle tested; shim/init runtime unproven by execution. Browser smoke deferred to final combined test after 3D; ROADMAP box unticked.
- Version 1.2.24: manifest, package.json, package-lock (both cleanshelf entries), README badge, CHANGELOG. Next: 3C CSS extract (1.2.25).

## 2026-12-15 - Slice 3C.1 verbatim CSS files (IMPLEMENTED inert, gates pass, reviewer PASS, no bump)

- Created styles/themes.css (231 lines, orig L14-244), layout.css (247, L245-491), components.css (555, L492-1046), overrides.css (198, L1047-1244) byte-identical to source ranges, plus .prettierignore (/styles/*.css). overlay-styles.js untouched; CSS files unreferenced at runtime.
- Byte parity orchestrator+reviewer verified: fixed-order concatenation sha256 aa895fa52f466acdd2c67f8a8599c62ebbe84dadcf0d6a9587d045cb416791ae; LF+concat == raw STYLES literal exactly (64029dae...). ROADMAP baseline hashes acd747e8/4180d08c are lines-join variants dropping the final LF; annotation added by planner.
- Repairs during slice: layout.css stray leading space + missing trailing blank, one literal backslash-n at tail; overrides.css missing trailing blank. All repaired and hash-verified.
- Gates: node --check overlay-styles.js exit 0; gate.ps1 all -> gates failed: 0. Reviewer PASS round 1 (also ran gates).
- NOT battle tested; visual parity unproven. Browser checks deferred to final combined test after 3D; ROADMAP boxes unticked. No version bump (inert staging).

## 2026-12-15 13:51:37 +03:00 - Slice 3C.2 build.js generator (IMPLEMENTED, gates pass, reviewer PASS, browser test deferred)

- Added build.js (110 lines): ESM, node:fs/node:path only, fixed-order themes->layout->components->overrides concat, rejects backtick/${, embedded verbatim prefix/suffix, GENERATED header, first-write legacy guard (literal == LF+concat or refuse, no write), --check byte-compare no-write mode.
- Orchestrator runtime proof: pre-gen --check exit 1 unchanged; generate -> overlay-styles.js == header + exact previous bytes; rebuild byte-identical (sha256 77e60885...); post-gen --check exit 0; --bogus exit 1; scratch tamper simulation refused with legacy untouched. Gates failed: 0.
- Reviewer PASS (static; runtime claims orchestrator-verified). Milestone 3C complete.
- NOT battle tested; six-theme visual parity unproven. Deferred to final combined test after 3D; ROADMAP boxes unticked.
- Version 1.2.25: manifest, package.json, package-lock (both cleanshelf entries), README badge, CHANGELOG. Next: 3D build/bundle (1.2.26), then stop for the one final combined browser test.

## 2026-12-15 17:34:51 +03:00 - Slice 3D.1 bundle generation (IMPLEMENTED, gates pass, reviewer PASS, browser test deferred)

- build.js extended (220 lines): parses OVERLAY_FILES from background.js without eval (exactly-one declaration, 23 files, simple names, no duplicates, exact order vs embedded list); bundle position 3 uses in-memory expected styles (no duplicate CSS); all 23 sources validated LF-terminated + semicolon-closed IIFE before any write; overlay-bundle.js = GENERATED header + sources joined by one LF; `--check` verifies both outputs read-only (missing bundle fails); all 3C behavior/guards intact.
- Generated overlay-bundle.js at root (5803 lines, sha256 8cf0b085...): node --check pass; independent disk reconstruction byte-exact; rebuild byte-identical; overlay-styles.js byte-unchanged by generation.
- Scratch simulations by orchestrator and independently by reviewer (broken IIFE tail, reordered OVERLAY_FILES, backtick CSS, legacy mismatch): all exit 1 with neither output written. Gates: tools/gate.ps1 all -> gates failed: 0 (lint 0 errors/438 warnings incl. generated bundle, adjudicated acceptable).
- NOT battle tested; bundle-mode browser execution unproven. Deferred to the one final combined test; ROADMAP browser boxes unticked.

## 2026-12-15 17:34:51 +03:00 - Slice 3D.2 USE_BUNDLE + Milestone 3D close (IMPLEMENTED, gates pass, reviewer PASS, browser test deferred)

- background.js only: OVERLAY_FILES literal (L1-25) unchanged; added L26 `const USE_BUNDLE = true;` and L27 `SELECTED_OVERLAY_FILES` ternary; single consumption at L38 `files: SELECTED_OVERLAY_FILES`; both listeners, active-tab fallback, and warning text unchanged; no automatic fallback/retry/probe on injection error.
- Orchestrator mocked-Chrome proof (ephemeral node:vm harness, deleted after): 7 scenarios pass — true/false × toolbar/command with exact files/targets, unknown command injects nothing, rejection = exactly one attempt + one warning, undefined tab falls back to active-tab query. Reviewer PASS and independently re-ran its own harness plus gates (gates failed: 0); `node build.js --check` seam intact.
- Maintainer map docs/how-it-works/overlays.md refreshed to post-3D architecture (107 lines); independent skim PASS (grammar + fact spot-checks).
- NOT battle tested; bundle/individual browser parity unproven until the one final combined test. ROADMAP final-test boxes unticked.
- Version 1.2.26: manifest, package.json, package-lock (both cleanshelf entries), README badge, CHANGELOG. Milestone 3 (3A file split, F1, F2, 3B UI split, 3C CSS sources, 3D bundle) complete. NEXT: user runs the one final combined browser test (bundle mode, then individual mode); after that, Milestone 4 test-coverage planning.

## 2026-12-15 - Final combined test result + 3E planned (DESIGN/SPEC ONLY, no code yet)

- User ran the one final combined browser test: "rest OK." Four defects reported: tips popup text layout not clean in any tips popup; outside click does not dismiss tips (only ESC); no move-to-another-folder command for snippets (right-click menu + tip requested); subfolder delete prompt lacks a "double-click to rename" hint. Screenshot could not be viewed by orchestrator tooling (image input unsupported).
- Planner wrote `docs/SPEC.md` Feature F3 (assumptions 1-9, contracts F3A layout / F3B dismissal / F3C move / F3D hint) and `docs/ROADMAP.md` slice 3E (v1.2.27) with per-file task ownership, serial order where `overlay-ui-context.js`/`overlay-i18n.js` recur, and an affected-area-only retest list. 3D final-test section now records the honest outcome (core flows OK, four defects, boxes unticked, mode-parity box unticked).
- Root-cause adjudication (code, not screenshot): `.cs-tip` is `display:flex`, so the bullet pseudo-element, each `<strong>`, and each text run become separate gap-8 flex items — sentences shatter and long tips overflow the 340px panel; this hits every tips popup because every tip contains a `<strong>`. Fix = block+relative li with an absolute bullet and a viewport-clamped panel width. Retest is the confirmation gate.
- Move design: single existing context-menu box swaps to a second-level destination list (Back + Unfiled + sorted `CS.state.folders`); new `CS.snippetsFolders.moveSnippetToFolder` is the one mutation path, and `bindFolderDragDrop`'s drop is refactored to call it so menu and drag cannot drift.
- NOT implemented: no code edited this round; all 3E boxes unticked. Next: orchestrator executes 3E.1→3E.7, independent review after 3E.6, then affected-area user retest.

## 2026-12-15 22:02 +03:00 - 3E shipped (v1.2.27): tips layout + tips dismissal + move-to-folder menu + delete-prompt hint

- Implemented by five disjoint CODER passes plus two serial follow-ups in `overlay-ui-context.js`: `styles/components.css` (F3A), `overlay-snippets-folders.js` (new `moveSnippetToFolder`, export now 10 members), `overlay-snippets-view.js` (folder drag-drop routes through that function), `overlay-i18n.js` (EN+TR `menu_move_folder`/`menu_move_root`/`tip_move`, both `confirm_delete_subfolder` strings gained the double-click-to-rename line), `types/cleanshelf.d.ts`, and `overlay-ui-context.js` (tips capture-phase outside-click dismissal, `tip_move` in the main tips list, `Move to folder…` item plus the in-menu destination picker with Back/Unfiled/sorted folders and full state reset in `ctx.show`/`ctx.hide`).
- Orchestrator checkpoint: `npx prettier --write` on touched files, `node --check` clean on all four touched scripts, `node build.js` regenerated `overlay-styles.js` + `overlay-bundle.js`, `node build.js --check` reports both up to date, `tools/gate.ps1 all` -> `gates failed: 0` (after also formatting the planner's two docs, which had failed `format:check`).
- Independent reviewer PASS on F3A-F3D plus the regression checks (ESC path in `overlay-ui-events.js` untouched; dismiss listener cannot fight the trigger or panel; picker state cleared on every show/hide so no stale destinations; same-folder move is a silent no-op; drag-drop toast parity because the UNFILED early-return makes the old UNFILED toast unreachable; en/tr key sets identical; sanitizeHtml still applied). Reviewer's own gate commands were permission-denied, so the gate evidence above is the orchestrator's own run, not the reviewer's.
- Correction recorded: `docs/ROADMAP.md` 3E.2a says the export goes "10->11 members"; the pre-3E export had 9 members and the shipped export has 10. Code is correct; roadmap wording is off by one and is left as historical text here rather than rewritten.
- Release metadata bumped once to 1.2.27 (`manifest.json:4`, `package.json:3`, `package-lock.json:3` and `:9`, README badge, CHANGELOG entry placed above v1.2.26); no stale 1.2.26 reference remains outside CHANGELOG history.
- Honest status: static + review only. NOT browser-observed. The tips-layout root cause was pinned from CSS because the user's screenshot could not be opened; whether the fix visibly cleans the text is exactly what the user retest must confirm. Roadmap retest boxes stay unticked until that retest, and 3D's mode-parity box stays unticked (user reported one mode).

## 2026-12-15 22:32:12 +03:00 - 3E affected-area retest: user confirmed working

- User verbatim: "Looks behaves as expected good. If I have missed anything, time will tell the rest."
- Blanket in-browser confirmation of all five 3E areas (tips layout in every popup, outside-click dismissal with ? toggle/panel clicks/ESC intact, Move-to-folder menu and persistence, folder drag-drop parity, subfolder delete-prompt hint). No per-item sign-off was given.
- Tips layout fix (root cause pinned from CSS, screenshot unviewable) is now user-confirmed in the browser.
- Still unverified and honestly open: USE_BUNDLE=false individual-mode parity and the missing/corrupt-bundle scenario (roadmap boxes remain unticked).
- User then authorized single-commit release: commit the whole working tree on main, pack CleanShelf-1.2.27.crx signed with a NEW .pem key (permanent signing identity; git-ignored via .gitignore _.pem/_.crx, never committed), pack a plain zip, push to origin main.

## 2026-12-15 22:47:51 +03:00 - v1.2.27 released on GitHub

- Code wave first: commit `0c2bab6` pushed to `origin/main` (40 files; verified via ls-remote; MCP has no binary-faithful push tool, so push used the user-authorized key file non-interactively with credential helper disabled — no GUI prompt).
- Release wave second, only after explicit user approval and scope narrowing: GitHub release `v1.2.27` created at that commit with exactly one asset, `CleanShelf-1.2.27.crx` (633,491 bytes; GitHub-reported sha256 equals local file hash). Two failed attempts before success (Brave pack key needed pre-generated PKCS#8 PEM; PowerShell upload URL mangling) — final upload via curl.exe.
- `.pem` and `.zip` were NOT uploaded: repo is public, so the signing key stays local-only in the project folder (git-ignored); user chose crx-only release. MCP has no release-create/upload tool, so release creation used the REST API with the same key file.
- Still honestly open: `USE_BUNDLE=false` parity and missing/corrupt-bundle browser scenarios remain unverified.

## 2026-12-26 - Full-repo review, 7 read-only reviewer pieces

- Request (user): "Check the whole repo with reviewers piece by piece" at committed state `57962f3` (`gates failed: 0`, `node build.js --check` up to date).
- 7 independent Reviewer-Combo-Standard passes: (1) manifest/background/constants/storage/toast/clipboard/drafts/export-import, (2) snippets helpers/state/persistence/folders/edit/index, (3) snippets-view + ui-build, (4) ui-context + ui-events + index, (5) options/debug/i18n, (6) styles + build.js + tooling + types, (7) docs vs code. Every cited line re-checked by the orchestrator before being accepted.
- Verdicts: PASS on pieces 2, 5, 6 (non-blocking findings only); FAIL on pieces 1, 4, 7. No source file was changed by the review.
- Confirmed real defects: (a) read-modify-write happens outside `CS.snippetsState.enqueueWrite` in `overlay-snippets-folders.js:136/148`, `:319/329`; `overlay-snippets-edit.js:107/116`, `:120/122`; `overlay-snippets-persistence.js:93/120`; `overlay-snippets-view.js:175,242,366,517,696,760`; `overlay-export-import.js:102/121` (import bypasses the queue entirely); `overlay-snippets-folders.js:355-356` unqueued folder write. (b) `overlay-ui-events.js` `onKey` (:165) and `onPaste` (:217) are window capture listeners with no `e.isTrusted` check, so page scripts can inject text into the overlay input or close the overlay. (c) `overlay-snippets-view.js:520-522` (and `:699-701`) root drop deletes `subfolder` without setting `dragged.folder`, so a cross-folder drop stays in the source folder. (d) `overlay-snippets-view.js:244` and `:762` subfolder drop compares the title only (folder-blind); same for the `maxOrder` filters at `:250`/`:768`.
- Confirmed minor defects: `overlay-snippets-folders.js:351` allows a folder named "Unfiled"; `:110` rename to an existing name silently merges folders; `overlay-export-import.js:117` saves folders before snippets; `overlay-storage.js:155` `getFolders` returns `[]` on error (merge could drop folders); README Merge claim is false (same id overwrites the local snippet); `overlay-options.js:122-129` duplicate language radio group; `overlay-i18n.js:89-91/248-250` dead `opt_keyboard_assist` keys; `:346` replacement honors `$` patterns; `overlay-snippets-view.js:724` loose-hint regex never matches; `:376-377` strict folder equality for reorder; `build.js:99` backslash not rejected; `build.js:208-216` styles written before bundle; `styles/overrides.css` duplicate `.cs-item.cs-dragging` (:3, :141) and `.cs-subfolder-kb` (:115, :146); `tools/gate.ps1:24` aborts without the summary line when npm is missing.
- Stale docs: `docs/how-it-works/overlays.md:23` "(9 members)", `:46` write-queue claim, `:47` "never swallowed", `:98`/`:107` unversioned / 1.2.25 / HEAD 885003c; `README.md:46` "without losing anything"; `docs/SPEC.md:9` "14 overlay scripts" and the deleted `overlay-snippets.js` in the list, `:19`/`:37` "no beforeunload"; `docs/ROADMAP.md:206` wrong owner for tips, `:620` malformed checkbox, `:655` retest quote mangled vs `docs/LOG.md:236`; `CHANGELOG.md:412` "No browser retest recorded yet".
- Status: review only, no fixes applied; awaits user decision on which findings to fix.

## 2026-12-27 - Round 2 fixes implemented and verified (uncommitted, v1.2.28)

- Scope: planner REVISION 2 in docs/SPEC.md (F-Inv1..F-Inv15, contracts 1-11, residual risks R1-R6) + docs/ROADMAP.md slices S1-S6, executed in six slices.
- Code changes: atomic two-key writeBoth; every snippet/folder mutation read-transform-write inside ONE enqueueWrite; csStorageToastShown single-error-toast protocol; handleSave coalescing with captured request; load() null-on-failure contract; sync startEdit/cancelEdit (D-4); folder rename/delete/Undo hardening; import Stage 1-5 validation, Unfiled mapping, marker re-link, orphan sweep; clipboard shadow fallback; draft flush/clear booleans; close/cleanup + isTrusted + bubble stoppers; build.js both-or-neither staging; gate.ps1 npm guard; i18n/options string + dead-key cleanups.
- Verification actually run: `npx prettier` on all edited sources; `node build.js`; `node build.js --check` up to date; `tools/gate.ps1 all` -> gates failed: 0 (eslint 0 errors, tsc clean, prettier clean); `node --check` on edited JS; G-4 AST verifier pass; G-5 mock harnesses H-1..H-6 pass (all in a temp dir outside the repo, not committed); independent Reviewer-Combo-Standard and Reviewer-Combo-Final passes.
- Review outcome: Wave 1 Standard review FAIL with one real MED data-loss finding (handleSave follow-up save could clear the title/edit target mid-flight and save an untitled duplicate, or skip the err_empty guard). Fixed: runFollowUp re-captures and re-checks the empty form; the post-save form/chrome reset is skipped while a follow-up is pending. Final reviewer confirmed the fix and the two new harness cases pass. Three other findings matched SPEC-mandated behaviour (cache prompt count SPEC:624, exact-string folder dedupe SPEC:566/574, handleSave returning false on clearDraft failure SPEC:457/964) and were not changed.
- Second real defect found by review: overlay-snippets-view.js had been double-encoded (UTF-8 read as cp1252) during a coder rewrite - folder/subfolder carets, move arrows and middle dots rendered as mojibake, and neither `node --check` nor `node build.js --check` caught it. Restored to HEAD's exact glyph set (verified by codepoint histogram); a memory lesson was added to compare non-ASCII histograms after any coder rewrite.
- Reviewer also confirmed: the i18n/options `opt_kb_*` removals and `t()` replacer were already on disk before slice work (D6/D7 "fixed on disk" per SPEC:821-822), so they are not S6 drift.
- Docs: version 1.2.28 in manifest/package/lock/README badge; CHANGELOG v1.2.28 block above v1.2.27 with R1-R6 residuals and honest verification wording; docs/how-it-works/overlays.md rewritten to current behaviour (10 storage methods incl. writeBoth, 10 folders members, 9 state exports, residual risks section, footer 2026-12-27 v1.2.28); README import/merge bullet corrected (no "without losing anything").
- Honest limits: no browser test was run for any item in this slice; USE_BUNDLE=false parity and missing/corrupt-bundle behaviour remain unverified; multi-tab concurrent editing, insecure-origin crypto.randomUUID, persistSettings silent failure, ensureFocus window and unknown-version import remain documented accepted risks (R1-R6).
- Still open: nothing committed or pushed; ROADMAP S1-S6 / M6 checkboxes left for the planner; release artifact not built.

## 2026-12-27 - v1.2.28 committed, pushed and released

- Commit `5971370` on `main` (27 files, +3282/-1224), pushed to `origin/main` (ls-remote confirms same commit).
- Release `v1.2.28` created at that commit with one asset, `CleanShelf-1.2.28.crx` (645,401 bytes, sha256 3C11786292CDE2260B9B8461E78312DA3F3449A6D257091FC979E9AE444C8537, GitHub-reported digest matches local). Packed with Brave from a staged folder containing only manifest.json, background.js, icons/ and overlay-*.js, using the same signing key as v1.2.27 (`CleanShelf-1.2.27.pem`, git-ignored). Unpacked-asset check: manifest version 1.2.28 and every shipped JS file sha256-identical to the working tree.
- User chose crx-only release (as v1.2.27); zip not published.
- User declined to keep the insecure-origin id risk as documented: a fallback id generator for plain http:// pages is the next change (v1.2.29), spec first.
- Still honestly open: no browser test for v1.2.28 items; USE_BUNDLE=false parity and missing/corrupt-bundle behavior unverified.

## 2026-12-27 - v1.2.29 fallback id implemented and verified (uncommitted)

- Scope: SPEC Round 3 (v1.2.29) E1-E12. Code: `CS.snippetsHelpers.newId(isTaken?)` in overlay-snippets-helpers.js (7th helper; crypto.randomUUID when present, else RFC 4122 v4 from crypto.getRandomValues, 5 collision retries, throws no secure random source / id collision); both id sites (persistence.js:203, folders.js:334) call it inside the write queue with a duplicate check against the array read in that queue callback; types/cleanshelf.d.ts declares newId.
- Docs/version: 1.2.29 in manifest.json, package.json, package-lock.json (both fields), README badge; CHANGELOG v1.2.29 above v1.2.28 (honest wording: Node mock + gate, NOT browser-verified on an http:// page); overlays.md R3 fixed note, v1.2.29 move bullet, 7 helpers row, footer 1.2.29.
- Verification actually run: prettier; `node --check` on all three JS files; `node build.js` then `node build.js --check` up to date (bundle has function newId, 2 newId call sites, no `id: crypto.randomUUID()`); `tools/gate.ps1 all` gates failed: 0; mock harness H-7 (temp dir, not committed) 6/6 pass: 2000 distinct v4 ids without randomUUID, insecure-origin snippet + subfolder creation with 0 error toasts, forced collision -> 1 error toast and 0 writes, no random source -> 1 error toast and 0 writes, native randomUUID returned unchanged, isTaken skips taken id; non-ASCII glyph histogram of edited JS files equals HEAD.
- Reviewers: Reviewer-Combo-Standard PASS (no findings); Reviewer-Combo-Final PASS (v4 bits, safe crypto?. access, failure asymmetry zero-write/one-toast, uniqueness incl. subfolder markers, secure-origin parity, docs honesty, diff scope). Two low nits handled: JSDoc `@returns {string}` added to newId (comment only, orchestrator repaired dropped tokens), ROADMAP unchecked free-text case note kept.
- ROADMAP: ticked only proven boxes (Milestone 6 overall 5, orchestrator wave-gate 11, coder grep boxes 15 with a note about the indented sync declarations, Milestone 7 13). Real Brave http:// tab box stays unticked; boxes 952-955 (v1.2.28 literal checks) kept unticked with a dated note.
- Honest limits: creating a snippet/subfolder on a plain http:// page in real Brave was NOT run yet; USE_BUNDLE=false parity and missing/corrupt bundle remain unverified from v1.2.28.
- Still open: not committed, pushed, or released.

## 2026-12-27 - v1.2.29 committed, pushed and released

- Commit `621ad10` on `main` (13 files, +243/-47), pushed to `origin/main`; annotated tag `v1.2.29` pushed.
- Release `v1.2.29` at that commit with two assets:
  - `CleanShelf-1.2.29.crx` (646,336 bytes, sha256 E08C857192621D78181D6E8CB6C63A120A197D292CBE877DB0CE03DFDD656860) packed with Brave from a staged folder (32 files: manifest.json, background.js, icons/, overlay-*.js) using the same key as v1.2.27/v1.2.28.
  - `CleanShelf-1.2.29.zip` (635,172 bytes) same staged folder as plain zip, added because the user reported Chrome refuses off-store .crx packages. GitHub asset digests match local sha256 for both.
- Unpacked-crx check: manifest version 1.2.29; shipped overlay-snippets-helpers.js, overlay-snippets-persistence.js, overlay-snippets-folders.js, overlay-bundle.js, manifest.json, background.js, overlay-i18n.js all sha256-identical to the working tree.
- Chrome note: Chrome blocks non-Web-Store .crx installs; the zip unzipped and loaded via chrome://extensions Developer mode -> Load unpacked is the working path. Brave uses the crx as before. Neither browser silently installs off-store packages.
- Still honestly open: creating a snippet/subfolder on a plain http:// page in real Brave was NOT run; USE_BUNDLE=false parity and missing/corrupt bundle remain unverified.
