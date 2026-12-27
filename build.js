import { existsSync, readFileSync, writeFileSync, renameSync, rmSync } from 'node:fs';
import path from 'node:path';

const HEADER = '// GENERATED from styles/*.css by build.js — do not edit.\n';
const INPUTS = [
  'styles/themes.css',
  'styles/layout.css',
  'styles/components.css',
  'styles/overrides.css',
];
const PREFIX_LINES = [
  '(() => {',
  "  'use strict';",
  '  const CS = globalThis.CleanShelf;',
  '  if (!CS || CS.aborted) return;',
  '',
  '  /**',
  '   * @typedef {Object} CleanShelfStylesModule',
  '   * @property {string} STYLES',
  '   * @property {(shadowRoot: ShadowRoot) => void} applyStyles',
  '   */',
  '',
  '  /** @type {string} */',
  '  const STYLES = `',
];
const SUFFIX_LINES = [
  '`;',
  '',
  '  function applyStyles(shadowRoot) {',
  '    try {',
  '      const sheet = new CSSStyleSheet();',
  '      sheet.replaceSync(STYLES);',
  '      shadowRoot.adoptedStyleSheets = [sheet];',
  '    } catch (_) {',
  "      const s = document.createElement('style');",
  '      s.textContent = STYLES;',
  '      shadowRoot.appendChild(s);',
  '    }',
  '  }',
  '',
  '  /** @type {CleanShelfStylesModule} */',
  '  const styles = { STYLES, applyStyles };',
  '  CS.styles = styles;',
  '})();',
];
const PREFIX = PREFIX_LINES.join('\n') + '\n';
const SUFFIX = SUFFIX_LINES.join('\n') + '\n';

const BUNDLE_HEADER = '// GENERATED from background.js OVERLAY_FILES by build.js — do not edit.\n';
const BUNDLE_PATH_NAME = 'overlay-bundle.js';
const EXPECTED_OVERLAY_FILES = [
  'overlay-constants.js',
  'overlay-dom.js',
  'overlay-styles.js',
  'overlay-i18n.js',
  'overlay-state.js',
  'overlay-storage.js',
  'overlay-toast.js',
  'overlay-clipboard.js',
  'overlay-drafts.js',
  'overlay-snippets-helpers.js',
  'overlay-snippets-state.js',
  'overlay-snippets-persistence.js',
  'overlay-snippets-folders.js',
  'overlay-snippets-edit.js',
  'overlay-snippets-view.js',
  'overlay-snippets-index.js',
  'overlay-options.js',
  'overlay-debug.js',
  'overlay-export-import.js',
  'overlay-ui-build.js',
  'overlay-ui-context.js',
  'overlay-ui-events.js',
  'overlay-index.js',
];

function fail(message) {
  console.error('build.js: ' + message);
  process.exit(1);
}

const args = process.argv.slice(2);
if (args.length > 1 || (args.length === 1 && args[0] !== '--check')) {
  fail('unknown argument(s): ' + args.join(' ') + ' — usage: node build.js [--check]');
}
const checkMode = args[0] === '--check';

const root = path.resolve(path.dirname(process.argv[1]));
const outputPath = path.join(root, 'overlay-styles.js');

let css = '';
for (const rel of INPUTS) {
  let content;
  try {
    content = readFileSync(path.join(root, rel), 'utf8');
  } catch (err) {
    fail('cannot read ' + rel + ': ' + err.message);
  }
  if (content.includes('\\')) {
    fail(rel + ' contains a backslash; backslashes not allowed in generated CSS');
  }
  if (content.includes('`') || content.includes('${')) {
    fail(
      rel + ' contains a template-delimiter sequence; refusing to emit a changed template literal'
    );
  }
  css += content;
}

function parseOverlayFiles(source) {
  const declarations = source.match(/const\s+OVERLAY_FILES\b/g) || [];
  if (declarations.length !== 1) {
    fail('expected exactly one OVERLAY_FILES declaration in background.js');
  }
  const match = source.match(/const OVERLAY_FILES\s*=\s*\[([\s\S]*?)\];/);
  if (!match) {
    fail('cannot parse OVERLAY_FILES from background.js');
  }
  const body = match[1];
  const names = [...body.matchAll(/'([^']+)'/g)].map(m => m[1]);
  const residue = body.replace(/'[^']*'/g, '').replace(/[\s,]/g, '');
  if (residue !== '') {
    fail('OVERLAY_FILES contains entries other than simple string literals');
  }
  if (names.some(n => !/^overlay-[a-z0-9-]+\.js$/.test(n))) {
    fail('OVERLAY_FILES contains a name that is not a simple overlay-*.js filename');
  }
  if (new Set(names).size !== names.length) {
    fail('OVERLAY_FILES contains duplicate entries');
  }
  if (
    names.length !== EXPECTED_OVERLAY_FILES.length ||
    names.some((n, i) => n !== EXPECTED_OVERLAY_FILES[i])
  ) {
    fail('OVERLAY_FILES in background.js does not match expected 23-file order');
  }
  return names;
}

function readOverlaySource(name) {
  try {
    return readFileSync(path.join(root, name), 'utf8');
  } catch (err) {
    fail('cannot read ' + name + ': ' + err.message);
  }
}

function validateBundleSource(name, content) {
  if (!content.endsWith('\n') || !content.trimEnd().endsWith('})();')) {
    fail(name + ' is not a semicolon-closed IIFE and LF-terminated source');
  }
}

let backgroundSource;
try {
  backgroundSource = readFileSync(path.join(root, 'background.js'), 'utf8');
} catch (err) {
  fail('cannot read background.js: ' + err.message);
}

const overlayFiles = parseOverlayFiles(backgroundSource);

let current;
try {
  current = readFileSync(outputPath, 'utf8');
} catch (err) {
  fail('cannot read overlay-styles.js: ' + err.message);
}

if (!current.startsWith(HEADER)) {
  const open = current.indexOf('`');
  const close = open === -1 ? -1 : current.indexOf('`', open + 1);
  if (open === -1 || close === -1) {
    fail('legacy overlay-styles.js has no STYLES template literal; refusing to overwrite');
  }
  const literal = current.slice(open + 1, close);
  if (literal !== '\n' + css) {
    fail('legacy STYLES literal does not match styles/*.css concatenation; refusing to overwrite');
  }
}

const expected = HEADER + PREFIX + css + SUFFIX;

const stylesIndex = overlayFiles.indexOf('overlay-styles.js');
const overlaySources = overlayFiles.map((name, i) =>
  i === stylesIndex ? expected : readOverlaySource(name)
);
overlaySources.forEach((content, i) => validateBundleSource(overlayFiles[i], content));
const expectedBundle = BUNDLE_HEADER + overlaySources.join('\n');
const bundlePath = path.join(root, BUNDLE_PATH_NAME);
let currentBundle = null;
try {
  currentBundle = readFileSync(bundlePath, 'utf8');
} catch (err) {
  if (checkMode) {
    fail('cannot read ' + BUNDLE_PATH_NAME + ': ' + err.message);
  }
}

const tryRemove = p => {
  try {
    if (existsSync(p)) rmSync(p);
  } catch (err) {
    console.error('build.js: could not remove ' + p + ': ' + err.message);
  }
};

// F-O: read an existing build output as raw bytes for backup purposes. An
// unreadable output aborts via fail(...) BEFORE any staging or rename happens.
const readOriginal = p => {
  try {
    return readFileSync(p);
  } catch (err) {
    fail('cannot read existing ' + p + ': ' + err.message);
  }
};

// F-O restore: put one target back from its `.bak-<pid>` sibling. If that rename
// itself fails, fall back to writing the original Buffer; if even that fails, log
// loudly via console.error (never silently pretend the file was restored).
const restoreFromBackup = (bakPath, targetPath, originalBuf, label) => {
  if (!existsSync(bakPath)) return;
  try {
    renameSync(bakPath, targetPath);
  } catch (renameErr) {
    try {
      writeFileSync(targetPath, originalBuf);
      console.error(
        'build.js: backup rename failed for ' +
          label +
          ' (' +
          renameErr.message +
          '); restored original bytes via write instead'
      );
    } catch (writeErr) {
      console.error(
        'build.js: RESTORE FAILED for ' +
          label +
          ' — backup rename: ' +
          renameErr.message +
          '; write fallback: ' +
          writeErr.message
      );
    }
  }
};

if (checkMode) {
  if (current !== expected) {
    fail('overlay-styles.js is out of date — run: node build.js');
  }
  if (currentBundle !== expectedBundle) {
    fail('overlay-bundle.js is out of date — run: node build.js');
  }
  console.log('build.js: overlay-styles.js is up to date');
  console.log('build.js: overlay-bundle.js is up to date');
} else {
  // F-O both-or-neither rebuild. Stage FOUR pid-stamped siblings first: two
  // `.tmp-<pid>` files holding the new expected bytes and two `.bak-<pid>` files
  // holding the originals read as Buffers. Phase 1 (staging) touches no target, so
  // any failure there just removes all four siblings and leaves both outputs
  // byte-identical. Phase 2 commits the pair with both renames inside ONE try: if
  // the second rename throws, BOTH targets are restored from their `.bak-<pid>`
  // siblings (a `writeFileSync` of the original Buffer only when that restore
  // rename itself fails, logged via `console.error` — never silently), all four
  // leftovers are removed, and `fail(...)` exits non-zero. Every sibling name is
  // stamped with `process.pid`, so two concurrent builds can never collide on a
  // temp or backup path.
  const tmpStyles = outputPath + '.tmp-' + process.pid;
  const tmpBundle = bundlePath + '.tmp-' + process.pid;
  const bakStyles = outputPath + '.bak-' + process.pid;
  const bakBundle = bundlePath + '.bak-' + process.pid;

  const oldStylesBuf = readOriginal(outputPath);
  const oldBundleBuf = readOriginal(bundlePath);

  const removeFour = () => {
    tryRemove(tmpStyles);
    tryRemove(tmpBundle);
    tryRemove(bakStyles);
    tryRemove(bakBundle);
  };

  // Phase 1: stage everything before touching either target.
  try {
    writeFileSync(tmpStyles, expected, 'utf8');
    writeFileSync(tmpBundle, expectedBundle, 'utf8');
    writeFileSync(bakStyles, oldStylesBuf);
    writeFileSync(bakBundle, oldBundleBuf);
  } catch (err) {
    // Staging failed: originals were never renamed, so both are still intact.
    removeFour();
    fail('cannot stage generated files: ' + err.message);
  }

  // Phase 2: commit the pair atomically-enough — both renames in one try.
  try {
    renameSync(tmpStyles, outputPath);
    renameSync(tmpBundle, bundlePath);
  } catch (err) {
    // A rename failed: put BOTH targets back from their backups so the pair is
    // never half-updated, then remove every leftover and exit non-zero.
    restoreFromBackup(bakStyles, outputPath, oldStylesBuf, 'overlay-styles.js');
    restoreFromBackup(bakBundle, bundlePath, oldBundleBuf, 'overlay-bundle.js');
    removeFour();
    fail('cannot replace generated files: ' + err.message);
  }

  // Success: drop the backups (the `.tmp-*` siblings were already renamed away).
  tryRemove(bakStyles);
  tryRemove(bakBundle);
  tryRemove(tmpStyles);
  tryRemove(tmpBundle);
  console.log('build.js: wrote overlay-styles.js');
  console.log('build.js: wrote overlay-bundle.js');
}
