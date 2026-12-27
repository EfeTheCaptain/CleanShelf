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
