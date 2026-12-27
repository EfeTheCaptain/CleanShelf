## v0.1.2

- Dark theme UI (indigo accent, dark background)
- Folder grouping: snippets stored with flat folder string, empty → "Unfiled"
- Collapse state per folder held in memory per popup session
- Click or Enter/Space on a snippet copies content to clipboard with toast feedback
- Added `clipboardWrite` permission
- Debug panel redesigned: removed Extension ID, Popup URL, Chrome Version, Snippet Count, Background rows; kept Last Error and Checkup
- Embedded 7-step checkup (storage API, round-trip, snippets readable, clipboard, crypto.randomUUID, DOM refs, render function) with PASS/FAIL inline
- Popup reads/writes `chrome.storage.local` directly; no service-worker messages
- Service worker handles keyboard shortcut only (`Ctrl/Cmd+Shift+K`)
- `clipboardWrite` added to manifest permissions

## v0.1.3

- Removed `default_popup` from manifest; toolbar icon now opens a centered 960×720 chromeless window via `chrome.action.onClicked`
- Keyboard shortcut (`Ctrl/Cmd+Shift+K`) calls the same `openWindow()` handler
- Reopening from toolbar focuses existing window instead of spawning duplicates
- Snippets / Folders tab bar in popup (Snippets tab = add form + grouped list; Folders tab = sidebar + snippet cards)
- Card fills window height (max-height: calc(100vh - 48px), max-width: 1100px)
- Debug panel: removed Extension ID, Popup URL, Chrome Version, Snippet Count, Background rows; kept Last Error and Checkup
- Checkup expanded to 8 steps (added "tabs wired" and "render functions")
- Dark theme only

## v0.1.4

- Replaced popup window with in-page overlay (shadow DOM, closed mode)
- Overlay injected on demand via `chrome.scripting.executeScript` on user gesture
- Backdrop `rgba(5,5,10,0.55)` + `backdrop-filter: blur(10px)` over live page
- Card centered in tab viewport, max-width 1000px
- Toggle: re-invoking toolbar/shortcut closes existing overlay
- ESC (capture + stopPropagation) and backdrop-click close the overlay
- `AbortController` cleans up keydown listener — no leak
- Clipboard: `navigator.clipboard.writeText` with `execCommand` fallback
- CSS injected via `CSSStyleSheet` + `adoptedStyleSheets` with `<style>` fallback
- `activeTab` + `scripting` permissions replace host permissions (no `<all_urls>`)
- Injection fails on chrome://, chrome-extension://, Web Store, PDFs (logged warning)
- Deleted popup.html, popup.css, popup.js (no longer referenced)
- 8-step checkup inside overlay debug panel

## v0.1.5

- Two layout modes: grid (default, 3-column folder-tile grid with drill-in) and list (grouped-collapsible, unchanged)
- Folder grid: click tile → drill into folder's snippets; Back returns to grid
- Gear icon in footer opens Options view (layout radio, Export/Import JSON, hint)
- Options replaces main view; Back returns; gear/debug footer hidden in Options
- Export: anchor + Blob → downloads `cleanshelf-<ts>.json` with `{ version: 1, exportedAt, snippets }`
- Import: file picker, validates snippets array, normalizes items, confirm() gate before replacing
- Card max-width: 1280px (was 1000), backdrop padding 16px, max-height: calc(100vh - 32px)
- Settings persisted under `cleanshelf_settings` in chrome.storage.local, loaded on init
- Debug checks: 9 steps (added "settings readable"; "tabs wired" → "view functions"; DOM refs updated)
- `drilledFolder` reset on layout change, import, and when folder no longer exists after save
- No manifest changes (no new permissions)

## v0.1.6

- CSS variables: all theme-visible colors and font-size tokens are `--cs-*` custom properties on `:host`
- Theme toggle: Dark / Light (light overrides card, panel, surface, elevated, border, text tokens; backdrop lightens to rgba(15,23,42,0.35))
- Contrast toggle: Normal / High (strengthens text, borders, accent; combined light+high rule)
- Font size toggle: Small / Medium / Large (adjusts --cs-fs-base, --cs-fs-sm, --cs-fs-xs, --cs-fs-2xs, --cs-fs-title, --cs-fs-card-title)
- Draft system: debounced 400ms write to `cleanshelf_draft` in chrome.storage.local; restored on init; cleared on save; flushed synchronously on close via `flushDraft()`
- Draft indicator: icon + "Draft" text next to "New snippet" label (idle/dirty/saved/error states via data-state)
- Options extended: three new radio groups (Color scheme, Contrast, Font size) below Layout, above Data
- Settings persisted under `cleanshelf_settings` with four fields (layout, theme, contrast, fontSize); getSettings normalizes all fields
- Debug checks: settings readable validates all four fields; draft round-trip added; DOM refs includes draftIndicator
- `all: initial` preserved on host (does not reset custom properties)

## v0.1.7

- CSS variables: all theme-visible colors and font-size tokens are `--cs-*` custom properties on `:host`
- Theme toggle: Dark / Light (light overrides card, panel, surface, elevated, border, text tokens; backdrop lightens to rgba(15,23,42,0.35))
- Contrast toggle: Normal / High (strengthens text, borders, accent; combined light+high rule)
- Font size toggle: Small / Medium / Large (adjusts --cs-fs-base, --cs-fs-sm, --cs-fs-xs, --cs-fs-2xs, --cs-fs-title, --cs-fs-card-title)
- Draft system: debounced 400ms write to `cleanshelf_draft` in chrome.storage.local; restored on init; cleared on save; flushed synchronously on close via `flushDraft()`
- Draft indicator: icon + "Draft" text next to "New snippet" label (idle/dirty/saved/error states via data-state)
- Options extended: three new radio groups (Color scheme, Contrast, Font size) below Layout, above Data
- Settings persisted under `cleanshelf_settings` with four fields (layout, theme, contrast, fontSize); getSettings normalizes all fields
- Debug checks: settings readable validates all four fields; draft round-trip added; DOM refs includes draftIndicator
- `all: initial` preserved on host (does not reset custom properties)

## v0.1.8

- `.cs-folder-items` and `.cs-drill-items` changed from flex column to CSS grid (`repeat(auto-fill, minmax(320px, 1fr))`) for multi-column card layout
- `align-content: start` packs cards at top of container

## v0.1.9

- Right panel becomes the editor (New or Edit mode); left panel holds "Your snippets"
- Textarea stretches to fill available vertical space
- Main view changed to 2-column grid layout (35% left / 65% right)
- `.cs-list` min-height removed (stretches to fill)
- `.cs-folder-grid` narrowed for left column (auto-fill, minmax 120px)

## v0.1.10

- Right panel becomes editor (New or Edit mode); left panel holds "Your snippets"
- Textarea fills available vertical height
- Right-click → Edit changes panel title to "Edit snippet", button to "Update", shows "Cancel" button, focuses textarea
- Cancel or successful Update resets right panel to "New snippet" mode
- startEdit/cancelEdit/handleSave updated in overlay-snippets.js

## v0.1.11

- `originalEditData` added to state (tracks original snippet data during edit)
- Drafts prevented while editing (persistDraft, scheduleDraft, flushDraft, loadDraft all guard on editingSnippetId)
- Draft indicator hidden during edit mode

## v0.1.12

- Context menu: right-click snippet → Edit/Delete; right-click folder → Rename/Delete
- In-place folder renaming (inline input, Enter saves, Esc cancels)
- Folder collision merging: renaming Folder A to existing Folder B merges snippets
- Folder deletion with confirmation (only asks if folder has snippets)
- Unsaved changes guard on close: confirm dialog "Update or Discard"
- Auto-cancel edit when navigating to Options
- `hasEditChanges()` detects unsaved edits in form
- `originalEditData` tracked during edit for change detection

## v0.1.13

- Updated footnote: three-line hint with tip, privacy notice, and backup warning
- Backup warning bolded and colored brighter (--cs-text-dim)
- Margin increased to 16px for breathing room

## v0.1.14

- Back button in drill view auto-cancels edit mode
- Deleting a snippet that is currently being edited auto-cancels edit mode
- Prevents form from staying stuck in "Edit snippet" mode

## v0.1.15

- Backdrop and card now fill the screen (max-width: calc(100vw - 48px), max-height: calc(100vh - 48px), padding 24px)
- Draft system respects drilled folder: currentDraft() uses drilledFolder when drilled in
- loadDraft() only restores folder input when not drilled into a folder
- Draft persists the drilled folder name automatically

## v0.1.16

- Reverted card max-width to fixed 1280px (prevents absurd stretching on ultrawide monitors)
- Card height changed from max-height to fixed height: calc(100vh - 48px) (forces full vertical fill)
- Inside panels use flex: 1 1 auto to stretch to fill

## v0.1.17

- Card height changed to calc(100vh - 100px) for 50px top/bottom margin
- Backdrop uses align-items: center for perfect vertical centering

## v0.1.18

- Added 3 new themes: Dracula, Nord, Sepia (alongside Dark and Light)
- Theme variables for each with distinct color palettes
- Updated getSettings to validate all 5 themes
- Updated options UI with radio buttons for all 5 themes
- Updated debug check to validate new theme values
- Updated font size scale (sm: 11px, lg: 18px)

## v0.1.19

- Fixed setTheme guard in overlay-options.js (was hardcoded to only accept dark/light, now accepts all 5 themes)
- Debug check already validated all 5 themes

## v0.1.20

- Fixed Dracula theme: --cs-bg-chip and --cs-text-muted were both #6272a4 (invisible text), now #44475a and #f8f8f2
- Added Dark Sepia theme (warm dark browns with orange accents)
- Updated storage validation, options UI, syncOptionRadios, setTheme, and debug check for new theme

## v0.1.21

- Added Dracula, Nord, Sepia themes to CleanShelf (alongside Dark and Light)
- Updated storage validation, options UI, syncOptionRadios, setTheme, and debug check for new theme
- Updated font size scale (sm: 11px, lg: 18px)

## v0.1.22

- Updated default font sizes (Medium: 18px base) and Large size scale (24px base) in overlay-styles.js

## v0.1.23

- Updated toolbar icon to Bookshelf icon (icons/16.png, icons/48.png, icons/128.png)

## v0.1.24

- Added Drag & Drop snippets onto folder tiles/headers to move between folders
- Added Undo Delete (3.5s toast with Undo button) for snippets and folders
- Added "time ago" timestamp label on snippet cards
- Added draggable visual feedback on snippets and drag-over highlight on folders

## v0.1.25

- Added persistent folders tracked independently of snippets (empty folders remain visible)
- Added "+ Folder" button to left panel to create empty folders explicitly
- Folders persist across sessions via chrome.storage.local (cleanshelf_folders)

## v0.1.26

- Removed unnecessary recordError call on empty save (keeps Debug panel clean)

## v0.1.27

- Added "..." context menu button on drill header (opens folder context menu)
- Added right-click support on drill header to open folder menu directly
- Fixed drill header button alignment CSS

## v0.1.28

- Added compactView state toggle (Compact / Expand button on drill header)
- Compact view hides content and timestamp, reduces item padding
- Compact CSS class applied to drill-items when active

## v0.1.29

- Fixed folder rename: added .cs-drill-title selector so rename works in drill view
- Fixed folder rename: drilledFolder updated when renaming current folder

## v0.1.30

- Added "+ Snippet" button in drill view (when inside a folder)
- Clicking it opens an inline title input; pressing Enter populates the Title field and focuses Content

## v0.1.31

- Added duplicate title detection on save: replace existing or auto-append (2), (3), etc.

## v0.1.32

- Added Draft Save Rate option (Fast: 400ms debounce, Relaxed: 2000ms debounce)

## v0.1.33

- Fixed folder input clearing when exiting drill mode (Back button / clicking tiles)
- Removed unnecessary list attribute manipulation on disabled input

## v0.1.34

- Fixed folder input sync: renderSnippets() now calls updateFolderInputState() every render to lock/unlock input correctly

## v0.1.35

- Added manual sort order via drag-and-drop reordering within folders
- Added Sort Newest / Sort A-Z options in folder context menu
- Added Insert Spacer (section header) option in folder context menu
- Added spacer double-click to rename; dbl-clicking opens prompt
- CSS for .cs-spacer and .cs-drop-target

## v0.1.36

- Export now includes folders array and preserves type/spacer/sortOrder/updatedAt fields
- Import normalizes spacers and sortOrder; merge mode merges folders; replace mode replaces folders

## v0.1.37

- Replaced static hint text with interactive ? Tips panel
- Tips panel opens upward from footer, lists all features (right-click menus, drag-drop, spacers, sort modes, etc.)
- Tips panel closes on outside click and Escape key

## v0.1.38

- Replaced Spacers with Subfolders (visual dividers + containers inside folders)
- Drag snippets onto a Subfolder to group them; drop on main area to ungroup
- Double-click Subfolder to rename; Insert Subfolder from folder context menu
- CSS: .cs-subfolder, .cs-subfolder-items styling

## v0.1.39

- Import now preserves subfolder type and subfolder assignment (snippets grouped under subfolders survive import/export)

## v0.1.40

- Functional subfolders: collapsible headers, rename propagates to child snippets
- Smart drag & drop: top 50% drop before card, bottom 50% drop after card
- Right-click subfolder header to delete; snippets inside move to main folder

## v0.1.41

- Added + Subfolder button next to + Snippet button when inside a folder
- insertSubfolder shared function used by both button and context menu

## v0.1.42

- Fixed drag & drop: added draggingSnippetId state fallback for bulletproof dataTransfer
- Added dragenter to subfolder headers for proper drop zone registration
- Folder counts now show subfolder breakdown (e.g., "14 · 2sf")
- ItemsContainer drop handler removes subfolder assignment when dropped into main area

## v0.1.43

- Subfolder header now uses cs-bg-surface, cs-text-strong, bold weight, left accent border, and box-shadow for stronger visual hierarchy

## v0.1.44

- Fixed drag & drop out of subfolder: itemsContainer has min-height for empty root drop zone, dragover registers on background only

## v0.1.46

- Refactored subfolder rendering: extracted buildSubfolderHeader() shared builder; buildSnippetCard() only renders snippet cards; renderGridView() builds .cs-subfolder-box per subfolder with root drop-zone (drag OUT to ungroup) and per-box drop zone (drag IN to move into subfolder, cascading sort order)

## v0.1.47

- Fixed missing dark-sepia theme in overlay-storage.js validThemes, overlay-debug.js settings check, overlay-options.js UI/validation (6 themes total)
- Added 2-column Options layout (settings left, Data/Import-Export right) with Import (Replace) + Import (Merge) buttons
- Fixed renderListView: separates subfolders from snippets, renders buildSubfolderHeader + children (prevents buildSnippetCard crash on subfolders)
- Fixed Tips panel first tip: "Spacers" → "Subfolders"

## v0.1.48

- Fixed drag-and-drop: added dragover/dragleave/drop listeners back to subfolder header (buildSubfolderHeader); removed `if (e.target !== ...) return` guards from both root (itemsContainer/items) and box drop handlers so drops work on empty space; added dragged.folder = sub.folder on move-into-subfolder; List View now has root drop zone (drag OUT to ungroup) + renders subfolder headers + children

## v0.2.0

- Fixed fatal JS initialization error in overlay-index.js: backdrop click listener referenced contextMenu before const declaration (moved listener after contextMenu definition)
- Fixed Tips panel: Subfolder rename tip updated to "Double-click a Subfolder header to rename it. Right-click deletes it (with undo)."
- Expanded Debug system: added "folders readable" check to verify folders storage integrity

## v1.0.0

- Stable release: Debug panel crash fixed (contextMenu reference order), folders readable check added, drag-and-drop drop zones fixed on subfolder header/root/box, dark-sepia theme, 2-column Options with Import Merge, List view subfolder rendering

## v1.1.0

## v1.1.1

- Added document.documentElement.lang for browser spellchecker/CSS and to prevent aggressive Chrome translation
- Escape key robustness: onKey now handles both "Escape" and "Esc", listener attached to window capture phase as fallback

## v1.1.2

- Defensive i18n: all CS.i18n.t() / applyTranslations() calls guarded with typeof checks so overlay-index.js initialization never crashes if overlay-i18n.js fails to load

## v1.1.3

- Fixed applyTranslations: uses CS.ui.shadow instead of host.shadowRoot (closed shadow mode returns null for host.shadowRoot, which previously crashed translation on bootstrap)

## v1.1.4

- Fixed fatal crash: CS.debug.buildDebugPanel() now guarded — if overlay-debug.js fails, initialization continues and gear/ESC/backdrop click handlers wire up correctly
- Restored full overlay-debug.js with renderCheckRow, buildDebugPanel, runChecks, and CS.debug export (was truncated)
- Defensive CS.i18n.applyTranslations() in overlay-options.js setLanguage()

## v1.1.5

- Fixed Options UI not translating: radio group titles and option labels now use data-i18n attributes so applyTranslations() updates them when language changes; setLanguage() re-renders the options view with new language labels

## v1.1.6

- Removed unnecessary options view re-render in setLanguage(): applyTranslations() updates all [data-i18n] labels in place, no DOM replacement needed — avoids orphaned radio inputs and stale view references

## v1.1.7

- Verified drag-and-drop subfolder drop zones: buildSubfolderHeader has dragover/dragleave/drop listeners; itemsContainer and box drop guards removed so drops work on empty space; root drop removes subfolder assignment; renderListView splits subfolders/unassigned with root drop zone

## v1.1.8

- Fixed search bar focus: changed keydown listener from window capture phase back to document capture phase so typing goes into the overlay's search input, not the page behind
- Fixed drag-and-drop: added e.dataTransfer.dropEffect = "move" to all dragover handlers (itemsContainer root, box subfolder, header) so Chrome accepts the drops

## v1.1.9

- Fixed Turkish search: search input handler now uses toLocaleLowerCase(lang) instead of toLowerCase() so İ/ı and I/i are detected correctly
- Fixed reopen focus: searchInput.focus() called after load() so typing goes into overlay, not page behind

## v1.2.0

- Fixed search focus on reopen: onKey typing keys now preventDefault/stopPropagation and inject the character directly into searchInput, plus a short focus retry loop so typing never goes to the page behind the overlay
- Fixed Turkish search: search input stores raw value and filter uses toLocaleLowerCase(lang) so İ/ı and I/i match correctly
- Fixed drag-and-drop into/out of subfolders: dropEffect="move" on all dragover handlers, shadow-aware queries via CS.ui.shadow, folder-scoped move/reorder/off-by-one fix, subfolder cleared on folder move
- Fixed folder rename/delete: storage-based, folder-scoped with confirm keys and Undo restoring markers + assignments
- i18n: added EN/TR keys for all dynamic controls (buttons, prompts, toasts, empty states, debug rows, tips); applyTranslations() updates debug btn text, tips, left action btn, folder input state, and snippets
- Toolbar/shortcut toggle now calls existing.__csClose() when available, preserving unsaved-edit/draft logic
- UI: search box shortened and right-aligned to match the New snippet field width

## v1.2.1

- UI: search box moved into the right panel form column so it shares the same tile/rectangle as the New snippet fields and Save button; left panel folder tiles start flush under the header

## v1.2.2

- UI: left panel ("Your snippets" + Folder/Subfolder buttons + folder tiles) now wrapped in the same bordered rectangle as the right panel form column, matching the search-box alignment fix

## v1.2.3

- Options: Language and Draft Save Rate moved to the right column under the Data section; each category is its own bordered island rectangle (no shared rectangle)

## v1.2.4

- UI: added backup hint ("Click Gear icon to backup and export your data.") next to the Tips button in the footer, with EN/TR i18n

## v1.2.5

- UI: fixed backup hint vertical alignment next to Tips button (inline-flex, align-items center)

## v1.2.6

- Fixed drag-and-drop scrolling: .cs-list now auto-scrolls when dragging near top/bottom edges since preventDefault disables native auto-scroll
- Fixed typing/paste going to page behind: onKey redirects focus and prevents default; paste events are intercepted and inserted into searchInput manually
- Fixed click-through: keydown events are stopPropagation()'d when overlay has focus, blocking page-level keyboard shortcuts

## v1.2.7

- Fixed click-through: backdrop pointerdown stopPropagation() blocks clicks from leaking to the webpage when overlay is open

## v1.2.29

Fallback id on insecure origins (fixes R3 from v1.2.28). No other behavior change.

- New helper `CS.snippetsHelpers.newId(isTaken?)` in `overlay-snippets-helpers.js` (7th member of the helpers object): returns `crypto.randomUUID()` when available; otherwise builds an RFC 4122 v4 UUID string from `crypto.getRandomValues` (same shape: lowercase hex, 8-4-4-4-12). Retries up to 5 times if the caller's `isTaken(id)` says the id already exists; throws `no secure random source` when neither random source exists and `id collision` after 5 collisions.
- New snippet (`overlay-snippets-persistence.js`) and new subfolder (`overlay-snippets-folders.js`) now get their id from `CS.snippetsHelpers.newId` inside the existing write queue, passing `id => list.some(s => s.id === id)` / `id => snippets.some(s => s.id === id)`. Creating a snippet or subfolder on a plain `http://` page works instead of failing with an error toast; a failed id still shows one error toast and writes nothing.
- `types/cleanshelf.d.ts` declares `newId`.
- Debug panel row `check_crypto` is unchanged: it still reports native `crypto.randomUUID` absence on `http://` pages (informational only; creation works).

Testing status: Node mock harness (randomUUID absent -> unique v4 ids, both creation paths succeed; no random source or forced collision -> one error toast, zero writes; randomUUID present -> id returned unchanged), prettier, `node build.js --check`, `tools/gate.ps1 all`. NOT verified in a real browser on an `http://` page.

## v1.2.28

Round 2 data-safety hardening (no new features) and honest documentation. All changes are internal; public `CS.snippets` 19-forwarder surface unchanged.

- Atomic two-key writes: `writeBoth` is the only two-key write (one `chrome.storage.local.set` so both snippet and folder keys land or neither — no partial state). Used by folder rename/delete/Undo, handleSave, and import.
- `csStorageToastShown` single-error-toast protocol: `writeWithError` tags rethrown errors so callers skip a duplicate toast (one Save-failed toast max per failure).
- `handleSave`: captured edit target, missing-target abort, and re-entrancy coalescing (`saveInFlight`/`saveFollowUp`) so rapid Save calls cannot create duplicate snippets.
- `load()` failure behaviour: storage read/queue failure renders `load_failed` once, returns `null`, leaves `CS.state` caches untouched; no auto-retry loop; next explicit `load()` retries.
- Folder rename/delete/Undo hardening: rename collision and reserved-name check (case-insensitive), delete snapshots actual-removed items for Undo, Undo id-dedupe and restores folder entry.
- Import hardening: Stage 1 validation (non-string/empty folders, missing/empty/non-string/duplicate ids rejected before any confirm or write), `'Unfiled'` folders mapped to root, marker-overwrite re-link pass keeps children visible, orphan sweep, merge preserves `createdAt`/`sortOrder` when absent, Replace resets edit/drill state, cache committed at write resolve, no false success toast when post-write `load()` fails, 10MB guard, version mismatch warning-only.
- Clipboard fallback: `<textarea>` appended inside closed shadow root (never light DOM).
- Drafts: `flushDraft`/`clearDraft` return booleans; `close()` keeps host open with inputs intact on flush failure; page-exit flush (`beforeunload`/`pagehide`) remains best-effort.
- Close/cleanup hardening: `isTrusted` guards on keydown/paste/beforeunload/pagehide, F-M shadow bubble stoppers, idempotent cleanup + MutationObserver host-disconnect liveness check, edge-rAF stop.
- Build hardening: `build.js` writes both generated files or neither (`.tmp-*` + `.bak-*` staging with restore on rename failure); build gate verifies both outputs.
- Sync `startEdit`/`cancelEdit` decision (D-4) kept: non-async, synchronous `.focus()`, `clearDraft` still cancels the draft timer synchronously. Import overwrite-by-id and warning-only version policy kept (F-D/F-I decisions unchanged).

Residual risks (all accepted, documented in docs/SPEC.md and overlays.md):

- R1 — Page observation/capture-listener visibility and DOM host control (F-M): overlay is in an ISOLATED world with a closed ShadowRoot, but a malicious page can still observe open/close timing, focus/pointer timing, read pre-registered capture events, hold clipboard permission, and hide/move/remove/spoof the host DOM. Not preventable from content-script DOM.
- R2 — Multi-tab concurrent editing (F-N): no `chrome.storage.onChanged` listener; last writer wins across tabs. Editing assumed in one tab at a time.
- R3 — `crypto.randomUUID` unavailable on insecure (non-HTTPS) origins: new snippet/subfolder creation can throw `TypeError` → one error toast, zero write; editing/renaming/deleting existing items unaffected (documented in SPEC; Debug `check_crypto` reports missing availability).
- R4 — `persistSettings` records errors silently (no toast, no rethrow) — deliberate policy; change persists in-memory for the session and reverts to last persisted value on next load.
- R5 — `ensureFocus` initial refocus window (~300ms after open): a click into the page or another shadow field within that window can be pulled back to the search input.
- R6 — Unknown-version backup import is warning-only: no conversion attempted; malformed content is still rejected with an error toast. Back up before importing unknown-version backups.

The v1.2.27 3E affected-area items received blanket user browser confirmation on 2026-12-15 per docs/LOG.md; the v1.2.27 entry below is unchanged for that history.

Verification: static checks (eslint/tsc/prettier), `node build.js --check`, mock harnesses and an independent reviewer pass. NOT browser-verified per item in this slice — not battle-tested. v1.2.26 bundle/individual browser parity and missing/corrupt bundle behavior remain unverified.

## v1.2.27

Post-final-test fixes (slice 3E, Feature F3), from the user's combined browser test of v1.2.26:

- Tips popups: each tip now renders as one flowing paragraph (the bullet is out-of-flow) and the panel can no longer exceed the window width — tip text was previously shattered into side-by-side fragments by a flex layout.
- Clicking outside an open tips popup now closes it. ESC behaviour is unchanged; clicks inside the panel and on the `? Tips` trigger are unaffected.
- Snippet right-click menu gains **Move to folder…**, listing Back, Unfiled and every folder inside the same menu box. It shares one move implementation with folder drag-drop (`CS.snippetsFolders.moveSnippetToFolder`), so both paths persist identically. A teaching tip was added to the main tips list.
- The subfolder delete prompt now adds "Tip: double-click a subfolder header to rename it." (EN and TR).

Verification: static only — `node build.js --check`, `node --check` on touched scripts, all gates (`gates failed: 0`), and an independent reviewer PASS on F3A–F3D. `overlay-styles.js` / `overlay-bundle.js` regenerated. No browser retest recorded yet: tips layout, outside-click dismissal, the move menu, the delete prompt and folder drag-drop still need user confirmation in the browser before this is called tested.

## v1.2.26

- Internal build change (milestone 3D): `build.js` now also generates checked-in deterministic `overlay-bundle.js` (23 overlay files concatenated in `background.js` injection order; `node build.js --check` verifies both generated files). `background.js` gained source-time `USE_BUNDLE` switch (default `true`) selecting bundle or individual files; no automatic fallback on injection error. Verified statically only (byte reconstruction, determinism, mocked-Chrome selection tests, gates, independent review); bundle/individual browser parity unproven until final combined browser test.

## v1.2.25

- Internal refactor (milestone 3C): extracted static stylesheet into `styles/themes.css`, `layout.css`, `components.css`, and `overrides.css` (verbatim, cascade order preserved). New `build.js` (Node built-ins only) concatenates in fixed order and generates checked-in `overlay-styles.js` (`node build.js`, `node build.js --check`); first-write guard refuses overwrite legacy file unless literal matches CSS sources. Generated output verified byte-identical previous file plus GENERATED header. No intended change; visual/theme parity unproven until final combined browser test.

## v1.2.24

- Internal refactor (slice 3B.4): shrunk `overlay-index.js` 71 → 42 lines now only bootstrap shim: state/UI init, `CS.uiBuild.build(...)` late-bound showMain dispatcher, `CS.uiContext.init()`, `CS.uiEvents.init()`, and async settings/drafts/snippets bootstrap. Removed now-unused destructures and alias block. No intended change. Verified full gate run and independent review; browser smoke deferred final combined test.

## v1.2.23

- Internal refactor (slice 3B.3): extracted main-view listeners, helpers, debug panel, view transitions, lifecycle (close/keyboard/paste/page-exit/backdrop) and Settings tips-button wiring `overlay-index.js` into new inert `overlay-ui-events.js` (`CS.uiEvents.init()`); index passes late-bound showMain dispatcher `CS.uiBuild.build(...)` and calls `CS.uiEvents.init()` once. Public `CS.ui` seams unchanged. No intended change. Verified full gate run and independent review; browser smoke deferred final combined test.

## v1.2.22

- Internal refactor (slice 3B.2): extracted context menu + tips panel `overlay-index.js` into new inert `overlay-ui-context.js` (`CS.uiContext.init()`); index invokes init and restores `tipsPanel`/`contextMenu`/`ctx` via aliases. Public `CS.ui.tips` and `CS.ui.contextMenu` seams unchanged. No intended change. Verified full gate run and independent review; browser smoke deferred final combined test.

## v1.2.21

- Internal refactor (slice 3B.1): extracted overlay construction (host/shadow/DOM/panels/footer/options) from `overlay-index.js` into new inert `overlay-ui-build.js` (`CS.uiBuild.build(showMain)`); index invokes it state/UI init and restores locals via aliases from `CS.ui`/`CS.uiState`. No intended change. Verified full gate run and independent review (incl. stranded-helper sweep); browser smoke deferred final combined test.

## v1.2.20

- Internal refactor (slice 3A.7): replaced `overlay-snippets.js` with `overlay-snippets-index.js` as the public `CS.snippets` API index (same 19 keys, now all invocation-time forwarders; `groupByFolder`/`getUniqueTitle` converted from direct references). Load order unchanged in effect. No intended behavior change. Verified by type check, lint/format checks, exact two-line diff against the deleted file, and independent review; browser smoke deferred to the final combined test.

## v1.2.19

- Internal refactor (slice 3A.6): moved the ten view/render functions from `overlay-snippets.js` into new `overlay-snippets-view.js` (`CS.snippetsView`); `overlay-snippets.js` now holds only typedefs and the public export forwarding table. No intended behavior change. Verified by type check, full gate run, and independent review; browser smoke deferred to the final combined test.

## v1.2.18

- Refactor 3A.5: moved edit operations (load into boxes, cancel, unsaved-change check, delete with Undo) into `overlay-snippets-edit.js` as `CS.snippetsEdit`; behavior unchanged, F1 highlight intact. Static checks + review passed; browser test deferred to the final batch test.

## v1.2.17

- Feature F2: tips now follow the page (main incl. search / inside folder) via the same bottom ? Tips button, first line pointing to Settings; Settings gained its own small Tips section with a single "All tips" button. Removed the redundant "+ Snippet" quick-add button inside folders (right panel is the way; Subfolder button stays). Static checks + review passed; browser test pending.

## v1.2.16

- Refactor 3A.4: moved ten folder operations (normalize order, folder input state, rename/delete/insert folders + subfolders, left action button, folder context menu) into `overlay-snippets-folders.js` as `CS.snippetsFolders`; behavior unchanged. Static checks + review passed; browser test pending.

## v1.2.15

- Feature F1: left-clicking a snippet now copies it AND loads it into the edit boxes (like Edit, replacing unsaved box text), with an accent highlight on the loaded card while editing. Static checks + review passed; browser test pending.

## v1.2.14

- Refactor 3A.3: moved `load`/`handleSave` into `overlay-snippets-persistence.js` as `CS.snippetsPersistence`; behavior unchanged. Static checks + review passed; browser test pending.

## v1.2.13

- Refactor 3A.2: moved shared runtime state (write queue, edge auto-scroll, moved-item markers, densities) into `overlay-snippets-state.js` as `CS.snippetsState`; behavior unchanged.

## v1.2.12

- Refactor 3A.1: moved six pure helpers into `overlay-snippets-helpers.js` under `CS.snippetsHelpers`; public snippet API and behavior unchanged.

## v1.2.11

- Data safety: save failures now show an error and are logged; drafts flush before the overlay closes; imports over 10MB are refused and mismatched backup versions only warn.

## v1.2.10

- Fixed: right-click menu items did nothing (Edit, Delete, Rename, Sort, Insert Subfolder). The click-to-close behaviour added in 1.2.9 dismissed the menu the instant the mouse button went down, before the click could register
- The folder button (...) menu and the right-click menu now both respond to their items again

## v1.2.9

- Details view now opens Compact by default
- Back button pinned at the top of the panel in details view (no longer scrolls away)
- Drag-scroll now works while holding an item near the list edge
- Dropping an item into a subfolder box no longer moves the box
- Back-button `...` menu now closes on left-click outside (was right-click only)
- View density is now a three-state cycle: Expanded, Compact, Minimum. Minimum shows subfolder headers only, with a `+N loose snippets` line so hidden notes are still counted
- Subfolder move up/down buttons are always visible and pinned to the right of the header; long folder names now shorten with an ellipsis instead of pushing the buttons out of view
- Chosen density and manual subfolder order are saved and restored when the overlay is reopened
- Removed the Keyboard assist option (its arrows are now always shown) and the unused subfolder drag-by-gap-lines code
- Page behind the overlay no longer scrolls while the overlay is open, and scrolling is restored when it closes
- Fixed: extension failed to start after the density changes (startup read a saved preference before the settings existed)

## v1.2.8

- Fixed AI-site event interception: moved keydown/paste listeners from document to window with capture:true; replaced stopPropagation() with stopImmediatePropagation() so ChatGPT/Claude/Gemini can't steal keystrokes before CleanShelf sees them
- Fixed paste cursor position: onPaste now inserts text at selectionStart/selectionEnd instead of appending to end
- Fixed mouse click-through: card pointerdown/mousedown/click all stopPropagation() so webpage click handlers don't fire inside CleanShelf
