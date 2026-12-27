(() => {
  'use strict';
  const CS = globalThis.CleanShelf;
  if (!CS || CS.aborted) return;

  function getFilteredSnippets() {
    const q = (CS.state.searchQuery || '').trim();
    const lang = CS.state.settings.language === 'tr' ? 'tr' : 'en';
    const qLower = q.toLocaleLowerCase(lang);

    const all = CS.state.snippets || [];
    if (!qLower) return all;

    return all.filter(
      s =>
        s.type !== 'subfolder' &&
        ((s.title || '').toLocaleLowerCase(lang).includes(qLower) ||
          (s.content || '').toLocaleLowerCase(lang).includes(qLower) ||
          (s.folder || '').toLocaleLowerCase(lang).includes(qLower) ||
          (s.subfolder || '').toLocaleLowerCase(lang).includes(qLower))
    );
  }

  function queryOverlay(selector) {
    const root = CS.ui && CS.ui.shadow;
    return (root || document).querySelectorAll(selector);
  }

  function isSearchActive() {
    return !!(CS.state.searchQuery || '').trim();
  }

  // Single source of truth for subfolder order. A folder's subfolders are either
  // normalized (every entry has a distinct integer sortOrder >= 0; order =
  // sortOrder ascending) or not yet (any missing/negative; order = storage-array
  // order). Never a mix of the two scales. Render AND every reorder writer use
  // this helper so a dropped box lands exactly where the highlight showed it.
  function orderedSubfolders(snippets, folder) {
    const same = snippets.filter(
      s => s.type === 'subfolder' && (s.folder || '') === (folder || '')
    );
    if (same.every(s => Number.isInteger(s.sortOrder) && s.sortOrder >= 0)) {
      return same.slice().sort((a, b) => a.sortOrder - b.sortOrder);
    }
    return same;
  }

  function groupByFolder(snippets) {
    const map = new Map();
    if (CS.state.folders) {
      for (const f of CS.state.folders) {
        if (f && f !== CS.constants.UNFILED) map.set(f, []);
      }
    }
    for (const s of snippets) {
      const key = s && s.folder ? s.folder : CS.constants.UNFILED;
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(s);
    }

    const lang = CS.state.settings.language === 'tr' ? 'tr' : 'en';
    for (const [key, items] of map.entries()) {
      if (CS.state.sortMode === 'title') {
        items.sort((a, b) => (a.title || '').localeCompare(b.title || '', lang));
      } else if (CS.state.sortMode === 'manual') {
        // Subfolders use orderedSubfolders order ONLY (never mixed with the
        // snippet sortOrder scale); snippet sort is untouched.
        const subIdx = new Map(orderedSubfolders(items, key).map((s, i) => [s.id, i]));
        items.sort((a, b) => {
          if (a.type === 'subfolder' && b.type === 'subfolder')
            return subIdx.get(a.id) - subIdx.get(b.id);
          return (a.sortOrder || 0) - (b.sortOrder || 0);
        });
      } else {
        items.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
      }
    }

    const isSearching = isSearchActive();
    let names = [...map.keys()]
      .filter(k => k !== CS.constants.UNFILED)
      .sort((a, b) => a.localeCompare(b, lang));
    if (isSearching) names = names.filter(name => (map.get(name) || []).length > 0);
    if (
      map.has(CS.constants.UNFILED) &&
      (!isSearching || (map.get(CS.constants.UNFILED) || []).length > 0)
    ) {
      names.push(CS.constants.UNFILED);
    }

    return names.map(name => {
      const items = map.get(name);
      const subfolders = items.filter(s => s.type === 'subfolder').length;
      const snippetCount = items.length - subfolders;
      return { name, items, subfolders, snippetCount };
    });
  }

  function getUniqueTitle(baseTitle, folder, snippets) {
    const lang = CS.state.settings.language === 'tr' ? 'tr' : 'en';
    const cleanBase = baseTitle.replace(/\s*\(\d+\)$/, '').trim() || CS.i18n.t('untitled');
    let candidate = cleanBase;
    let counter = 2;

    while (
      snippets.some(
        s =>
          (s.title || '').toLocaleLowerCase(lang) === candidate.toLocaleLowerCase(lang) &&
          (s.folder || '') === folder
      )
    ) {
      candidate = `${cleanBase} (${counter})`;
      counter++;
    }
    return candidate;
  }

  /**
   * Generate an id for a new snippet or subfolder marker. Uses crypto.randomUUID
   * when available (secure contexts); otherwise builds an RFC 4122 v4 UUID from
   * crypto.getRandomValues (works on plain http:// pages). Retries while
   * isTaken(id) is true.
   * @param {(id: string) => boolean} [isTaken]
   * @returns {string}
   */
  function newId(isTaken) {
    for (let attempt = 0; attempt < 5; attempt++) {
      let id;
      if (typeof globalThis.crypto?.randomUUID === 'function') {
        id = globalThis.crypto.randomUUID();
      } else if (typeof globalThis.crypto?.getRandomValues === 'function') {
        const b = globalThis.crypto.getRandomValues(new Uint8Array(16));
        b[6] = (b[6] & 0x0f) | 0x40;
        b[8] = (b[8] & 0x3f) | 0x80;
        const hex = Array.from(b, x => x.toString(16).padStart(2, '0')).join('');
        id = `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
      } else {
        throw new Error('no secure random source');
      }
      if (typeof isTaken !== 'function' || !isTaken(id)) return id;
    }
    throw new Error('id collision');
  }

  CS.snippetsHelpers = {
    getFilteredSnippets,
    isSearchActive,
    queryOverlay,
    orderedSubfolders,
    groupByFolder,
    getUniqueTitle,
    newId,
  };
})();
