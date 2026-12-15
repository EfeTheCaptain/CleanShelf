# CleanShelf Change Intake Log

## 2026-12-14 07:50:29 +03:00

USER SAID: "Get this repo refactored using safe-refactor skill by a reviewer. Consider cybersecurity and vulnerabilities, safety of data, and proposal for a feature popup to remind user to backup their data that it's been too long (1 week maybe). Feature suggestion might be separate"

CLASSIFICATION: scope/design change — a safe refactor focused on cybersecurity/vulnerabilities and data safety, plus a separate backup-reminder feature suggestion.

STATUS: intake logged; no source files changed; planner, reviewer, and explore are auditing/planning in parallel.

## 2026-12-15 04:23:54 +03:00

USER SAID: "right-click ZZ Test2 → Delete works but tips button bottom page horrendous. Not very helpful. Page specific tips would be better. Also every page specific tips top tip should visit settings for all tips. And in settings "all tips" button + snipper button inside main folder doesn't do anything. I mean title and snippet entry text is on right panel. SO should delete button. Can't "enter" without context anyway. rest OK."

CLASSIFICATION: bug/mistake report + design suggestion (from 3A.4 browser smoke; folder create/rename/drag/delete+Undo otherwise OK).

STATUS: logged verbatim; investigating what the bottom tips button shows and what the drilled-view Snippet button does today (explore dispatched read-only). No source changes yet; 3A.5 not started until the user decides on these two items.

## 2026-12-15 05:45:00 +03:00 - Batch mode: user skips per-slice browser tests until the end

USER SAID: "ok proceed till only 1 test is left for me to do. I won't test it this time. Just one final test."

CLASSIFICATION: scope change to the verification process (not the code). ROADMAP normally requires a per-slice brief browser smoke before the next slice starts. USER WAIVES that: orchestrator proceeds through 3A.5 (1.2.18), 3A.6 (1.2.19), 3A.7 (1.2.20), 3B (1.2.21), 3C (1.2.22), 3D (1.2.23) with full static gates + independent reviewer PASS per slice, but NO user browser tests in between; the user will run ONE final comprehensive browser test after 3D.

STATUS: consequence recorded honestly - slices ship untested-in-browser and may stack bugs; final test list will be assembled from all slices' Done-when items. If a slice's static gates or review FAIL, work still stops (that rule is unchanged).

## 2026-12-15 21:09:56 +03:00 - Final combined test findings (rest OK)

USER SAID: "Tips popup text layout NOT clean in any tips popup: @image.png\nClicking outside tips popup should dismiss it. Only ESC key closes it.\nWhen create snippet doesn't belong folder creates folder names Unfiled, that's ok but we're lacking an option move snippet another folder. Add right click menu for, move another folder, don't forget add tip well.\nRight clicking sub folder prompts delete, in delete prompt window add another line tip, if you want rename double click.\nrest OK."

CLASSIFICATION: (c) bug reports — tips popup text layout not clean; outside click does not dismiss tips popup (only ESC closes). (b) additions — move-to-another-folder in snippet right-click menu plus a tip for it; rename hint line ("if you want rename double click") in the subfolder delete prompt. Everything else in the final combined test reported OK by the user.

STATUS: route to planner for spec/roadmap update (post-3D fix slice, next version), then implement narrowly reusing existing context-menu/move code; screenshot could not be viewed by orchestrator tooling (image input unsupported) — layout defect to be pinned from CSS/DOM code plus user retest of the tips popups.
