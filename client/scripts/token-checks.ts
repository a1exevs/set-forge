// The design token checks that stylelint does not cover (see .claude/rules/design-tokens.md), as a function of the
// sources, so a test can feed it fixtures:
//   1. every global token of `src/shared/ui/styles/tokens/` is read somewhere (`var(--x)` in CSS, `'--x'` in TS);
//   2. the dark and the light theme define the same keys;
//   3. the palette is read only inside the token files;
//   4. a color literal (hex, a color function, `white` / `black`) is only the value of a custom property;
//   5. a custom property defined outside the token files either re-points a global token or keeps out of the
//      global namespaces, so a local never passes for a token;
//   6. every breakpoint (`@custom-media` of the token files) is read;
//   7. a breakpoint is read only by pages and app (and the dialog, bound to the window): a component below them
//      adapts to its container;
//   8. a `@container` threshold is a breakpoint value, so both kinds of query share one scale;
//   9. a height by the screen in `vh` is followed by the same height in `dvh`, `vh` staying its fallback;
//  10. a component's own properties (`--button-*` of `src/shared/ui/button/`) are read only by its folder, each in one
//      place unless the folder sets it itself (CSS or `cssVars`), and every property set outside the token files is
//      read somewhere.

/** A file of the client: its path relative to the client folder, with `/`, and its text. */
export type SourceFile = { path: string; source: string };

export type TokenReport = { problems: string[]; tokenCount: number; breakpointCount: number };

type Declaration = { property: string; value: string; line: number };

export const TOKENS_DIR = 'src/shared/ui/styles/tokens/';
const SHARED_UI_DIR = 'src/shared/ui/';
// Set by a library on its own elements: Headless UI gives an anchored panel the width of its trigger.
const VENDOR_PROPERTIES = new Set(['--button-width', '--input-width']);
const GLOBAL_PREFIXES = [
  '--palette-',
  '--color-',
  '--shadow-',
  '--space-',
  '--size-',
  '--width-',
  '--font-',
  '--line-height-',
  '--radius-',
  '--border-width-',
  '--focus-',
  '--duration-',
  '--ease-',
  '--z-',
];
// Where a viewport breakpoint may be read: the page layout, and the dialog that is bound to the window.
const VIEWPORT_MEDIA_PLACES = ['src/pages/', 'src/app/', 'src/shared/ui/dialog/'];
const COLOR_LITERAL = /#[0-9a-f]{3,8}\b|\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch)\(|(?<![\w-])(?:white|black)\b/i;

/** A stylesheet with its comments blanked out, the lines kept. */
const withoutComments = (source: string): string =>
  source.replace(/\/\*[\s\S]*?\*\//g, comment => comment.replace(/[^\n]/g, ' '));

/** The line of an offset of a source. */
const lineAt = (source: string, offset: number): number => source.slice(0, offset).split('\n').length;

/** The declarations of a stylesheet with their lines; selectors and at-rules never look like `--x:` or carry colors. */
function readDeclarations(source: string): Declaration[] {
  const declarations: Declaration[] = [];
  const pattern = /(?<=^|[;{}])\s*([a-z-][\w-]*)\s*:\s*([^;{}]*?)\s*(?=[;}])/gi;
  for (const match of source.matchAll(pattern)) {
    const [, property = '', value = ''] = match;
    const start = match.index + match[0].length - match[0].trimStart().length;
    declarations.push({ property, value, line: lineAt(source, start) });
  }
  return declarations;
}

export function checkTokens(css: SourceFile[], ts: SourceFile[]): TokenReport {
  const problems: string[] = [];
  const isTokenFile = (path: string): boolean => path.startsWith(TOKENS_DIR);
  const sheets = css.map(({ path, source }) => {
    const bare = withoutComments(source);
    return { path, raw: source, bare, declarations: readDeclarations(bare) };
  });

  const tokens = new Map<string, string>();
  for (const { path, declarations } of sheets.filter(({ path }) => isTokenFile(path))) {
    for (const { property } of declarations.filter(({ property }) => property.startsWith('--'))) {
      tokens.set(property, path);
    }
  }

  // 1. unused tokens
  const reads = new Set<string>();
  for (const { raw } of sheets) {
    for (const match of raw.matchAll(/var\(\s*(--[\w-]+)/g)) {
      reads.add(match[1] ?? '');
    }
  }
  for (const { source } of ts) {
    for (const match of source.matchAll(/['"`](--[\w-]+)['"`]/g)) {
      reads.add(match[1] ?? '');
    }
  }
  for (const [token, path] of tokens) {
    if (!reads.has(token)) {
      problems.push(`${path}: ${token} is read nowhere — remove it, the part that needs it brings it back`);
    }
  }

  // 2. theme parity
  const themeKeys = (name: string): Set<string> =>
    new Set(
      (sheets.find(({ path }) => path === `${TOKENS_DIR}${name}`)?.declarations ?? [])
        .map(({ property }) => property)
        .filter(property => property.startsWith('--')),
    );
  const dark = themeKeys('theme-dark.css');
  const light = themeKeys('theme-light.css');
  for (const [key, theme, other] of [
    ...[...dark].filter(key => !light.has(key)).map(key => [key, 'dark', 'light'] as const),
    ...[...light].filter(key => !dark.has(key)).map(key => [key, 'light', 'dark'] as const),
  ]) {
    problems.push(`${TOKENS_DIR.slice(0, -1)}: ${key} is set by the ${theme} theme but not by the ${other} one`);
  }

  for (const { path, declarations } of sheets) {
    for (const { property, value, line } of declarations) {
      const where = `${path}:${line}`;
      // 3. palette outside the token files
      if (!isTokenFile(path) && /var\(\s*--palette-/.test(value)) {
        problems.push(`${where}: ${property} reads the palette — use a semantic --color-* token`);
      }
      // 4. color literals outside custom property definitions
      if (!property.startsWith('--') && COLOR_LITERAL.test(value)) {
        problems.push(`${where}: ${property} holds a color literal — use a token or a named local property`);
      }
      // 5. locals in a global namespace
      const isGlobalName = GLOBAL_PREFIXES.some(prefix => property.startsWith(prefix));
      if (!isTokenFile(path) && isGlobalName && !tokens.has(property)) {
        problems.push(`${where}: ${property} is no token — a local property is named after its owner`);
      }
    }
  }

  // 6–8. breakpoints and container thresholds
  const breakpoints = new Map<string, { value: string; path: string }>();
  for (const { path, bare } of sheets.filter(({ path }) => isTokenFile(path))) {
    for (const match of bare.matchAll(/@custom-media\s+(--[\w-]+)\s+\(\s*min-width\s*:\s*([^)\s]+)\s*\)/g)) {
      breakpoints.set(match[1] ?? '', { value: match[2] ?? '', path });
    }
  }
  const readBreakpoints = new Set<string>();
  const thresholds = new Set([...breakpoints.values()].map(({ value }) => value));
  for (const { path, bare } of sheets.filter(({ path }) => !isTokenFile(path))) {
    for (const match of bare.matchAll(/@media[^{]*?\((--[\w-]+)\)/g)) {
      const name = match[1] ?? '';
      readBreakpoints.add(name);
      if (!VIEWPORT_MEDIA_PLACES.some(place => path.startsWith(place))) {
        problems.push(
          `${path}:${lineAt(bare, match.index)}: reads the viewport (${name}) — a component adapts to its container (@container)`,
        );
      }
    }
    for (const match of bare.matchAll(/@container[^{]*?\(\s*min-width\s*:\s*([^)\s]+)\s*\)/g)) {
      if (!thresholds.has(match[1] ?? '')) {
        problems.push(
          `${path}:${lineAt(bare, match.index)}: @container threshold ${match[1]} is no breakpoint value (${[...thresholds].join(', ')})`,
        );
      }
    }
  }

  // 9. screen heights: `vh` ignores a phone browser's toolbar, `dvh` follows it
  for (const { path, bare } of sheets) {
    for (const match of bare.matchAll(/\b((?:min-|max-)?height)\s*:\s*([\d.]+)vh\s*;(\s*\1\s*:\s*\2dvh\s*;)?/g)) {
      if (match[3] === undefined) {
        problems.push(
          `${path}:${lineAt(bare, match.index)}: ${match[1]}: ${match[2]}vh needs ${match[1]}: ${match[2]}dvh right after it`,
        );
      }
    }
  }

  for (const [name, { path }] of breakpoints) {
    if (!readBreakpoints.has(name)) {
      problems.push(`${path}: ${name} is read nowhere — remove it, the page that needs it brings it back`);
    }
  }

  // 10. component properties: a group is the API of its component, so only its folder reads it, once
  const ownerOf = (name: string): string | undefined =>
    sheets
      .map(({ path }) => path)
      .filter(path => path.startsWith(SHARED_UI_DIR) && !path.startsWith(`${SHARED_UI_DIR}styles/`))
      .map(path => path.slice(SHARED_UI_DIR.length).split('/')[0] ?? '')
      .find(folder => folder !== '' && name.startsWith(`--${folder}-`));
  const groupReads = new Map<string, { path: string; line: number }[]>();
  const setIn = new Map<string, Set<string>>();
  for (const { path, bare, declarations } of sheets) {
    for (const { property } of declarations.filter(({ property }) => property.startsWith('--'))) {
      setIn.set(property, (setIn.get(property) ?? new Set()).add(path));
    }
    for (const match of bare.matchAll(/var\(\s*(--[\w-]+)/g)) {
      const name = match[1] ?? '';
      const owner = VENDOR_PROPERTIES.has(name) ? undefined : ownerOf(name);
      if (owner === undefined) {
        continue;
      }
      const line = lineAt(bare, match.index);
      if (!path.startsWith(`${SHARED_UI_DIR}${owner}/`)) {
        problems.push(`${path}:${line}: reads ${name}, a property of ${owner} — set it, only ${owner} reads it`);
        continue;
      }
      groupReads.set(name, [...(groupReads.get(name) ?? []), { path, line }]);
    }
  }
  for (const [name, places] of groupReads) {
    const folder = places[0]?.path.split('/').slice(0, -1).join('/') ?? '';
    const ownSet =
      [...(setIn.get(name) ?? [])].some(path => path.startsWith(`${folder}/`)) ||
      ts.some(({ path, source }) => path.startsWith(`${folder}/`) && source.includes(`'${name}'`));
    if (places.length > 1 && !ownSet) {
      const where = places.map(({ path, line }) => `${path}:${line}`).join(', ');
      problems.push(`${where}: ${name} is read ${places.length} times — one read holds its default`);
    }
  }
  for (const [name, paths] of setIn) {
    if (!reads.has(name)) {
      for (const path of [...paths].filter(path => !isTokenFile(path))) {
        problems.push(`${path}: ${name} is set but read nowhere — a typo, or a property its reader dropped`);
      }
    }
  }

  return { problems, tokenCount: tokens.size, breakpointCount: breakpoints.size };
}
