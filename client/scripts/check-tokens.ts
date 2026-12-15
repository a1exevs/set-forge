// Design token checks that stylelint does not cover (see .claude/rules/design-tokens.md):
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
//   9. a height by the screen in `vh` is followed by the same height in `dvh`, `vh` staying its fallback.
// Exit code 1 lists every violation.

import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';

type Declaration = { property: string; value: string; line: number };

const clientDir = join(import.meta.dirname, '..');
const tokensDir = join(clientDir, 'src', 'shared', 'ui', 'styles', 'tokens');
const ROOTS = [join(clientDir, 'src'), join(clientDir, '.storybook')];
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

const problems: string[] = [];
const rel = (path: string): string => relative(clientDir, path).replaceAll('\\', '/');

function listFiles(dir: string, extensions: RegExp): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      return entry.name === 'node_modules' ? [] : listFiles(path, extensions);
    }
    return extensions.test(entry.name) ? [path] : [];
  });
}

/** A stylesheet with its comments blanked out, the lines kept. */
function readSource(path: string): string {
  return readFileSync(path, 'utf8').replace(/\/\*[\s\S]*?\*\//g, comment => comment.replace(/[^\n]/g, ' '));
}

/** The line of an offset of a source. */
const lineAt = (source: string, offset: number): number => source.slice(0, offset).split('\n').length;

/** The declarations of a stylesheet with their lines; selectors and at-rules never look like `--x:` or carry colors. */
function readDeclarations(path: string): Declaration[] {
  const source = readSource(path);
  const declarations: Declaration[] = [];
  const pattern = /(?<=^|[;{}])\s*([a-z-][\w-]*)\s*:\s*([^;{}]*?)\s*(?=[;}])/gi;
  for (const match of source.matchAll(pattern)) {
    const [, property = '', value = ''] = match;
    const start = match.index + match[0].length - match[0].trimStart().length;
    declarations.push({ property, value, line: lineAt(source, start) });
  }
  return declarations;
}

const cssFiles = ROOTS.flatMap(root => listFiles(root, /\.css$/));
const tsFiles = ROOTS.flatMap(root => listFiles(root, /\.tsx?$/));
const isTokenFile = (path: string): boolean => path.startsWith(tokensDir);
const declarationsOf = new Map(cssFiles.map(path => [path, readDeclarations(path)]));

const tokens = new Map<string, string>();
for (const [path, declarations] of declarationsOf) {
  if (isTokenFile(path)) {
    for (const { property } of declarations.filter(({ property }) => property.startsWith('--'))) {
      tokens.set(property, path);
    }
  }
}

// 1. unused tokens
const reads = new Set<string>();
for (const path of cssFiles) {
  for (const match of readFileSync(path, 'utf8').matchAll(/var\(\s*(--[\w-]+)/g)) {
    reads.add(match[1] ?? '');
  }
}
for (const path of tsFiles) {
  for (const match of readFileSync(path, 'utf8').matchAll(/['"`](--[\w-]+)['"`]/g)) {
    reads.add(match[1] ?? '');
  }
}
for (const [token, path] of tokens) {
  if (!reads.has(token)) {
    problems.push(`${rel(path)}: ${token} is read nowhere — remove it, the part that needs it brings it back`);
  }
}

// 2. theme parity
const themeKeys = (name: string): Set<string> =>
  new Set(
    (declarationsOf.get(join(tokensDir, name)) ?? [])
      .map(({ property }) => property)
      .filter(property => property.startsWith('--')),
  );
const dark = themeKeys('theme-dark.css');
const light = themeKeys('theme-light.css');
for (const [key, theme, other] of [
  ...[...dark].filter(key => !light.has(key)).map(key => [key, 'dark', 'light'] as const),
  ...[...light].filter(key => !dark.has(key)).map(key => [key, 'light', 'dark'] as const),
]) {
  problems.push(`${rel(tokensDir)}: ${key} is set by the ${theme} theme but not by the ${other} one`);
}

for (const [path, declarations] of declarationsOf) {
  for (const { property, value, line } of declarations) {
    const where = `${rel(path)}:${line}`;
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
for (const path of cssFiles.filter(isTokenFile)) {
  for (const match of readSource(path).matchAll(/@custom-media\s+(--[\w-]+)\s+\(\s*min-width\s*:\s*([^)\s]+)\s*\)/g)) {
    breakpoints.set(match[1] ?? '', { value: match[2] ?? '', path });
  }
}
const readBreakpoints = new Set<string>();
const thresholds = new Set([...breakpoints.values()].map(({ value }) => value));
for (const path of cssFiles.filter(path => !isTokenFile(path))) {
  const source = readSource(path);
  for (const match of source.matchAll(/@media[^{]*?\((--[\w-]+)\)/g)) {
    const name = match[1] ?? '';
    readBreakpoints.add(name);
    if (!VIEWPORT_MEDIA_PLACES.some(place => rel(path).startsWith(place))) {
      problems.push(
        `${rel(path)}:${lineAt(source, match.index)}: reads the viewport (${name}) — a component adapts to its container (@container)`,
      );
    }
  }
  for (const match of source.matchAll(/@container[^{]*?\(\s*min-width\s*:\s*([^)\s]+)\s*\)/g)) {
    if (!thresholds.has(match[1] ?? '')) {
      problems.push(
        `${rel(path)}:${lineAt(source, match.index)}: @container threshold ${match[1]} is no breakpoint value (${[...thresholds].join(', ')})`,
      );
    }
  }
}
// 9. screen heights: `vh` ignores a phone browser's toolbar, `dvh` follows it
for (const path of cssFiles) {
  const source = readSource(path);
  for (const match of source.matchAll(/\b((?:min-|max-)?height)\s*:\s*([\d.]+)vh\s*;(\s*\1\s*:\s*\2dvh\s*;)?/g)) {
    if (match[3] === undefined) {
      problems.push(
        `${rel(path)}:${lineAt(source, match.index)}: ${match[1]}: ${match[2]}vh needs ${match[1]}: ${match[2]}dvh right after it`,
      );
    }
  }
}

for (const [name, { path }] of breakpoints) {
  if (!readBreakpoints.has(name)) {
    problems.push(`${rel(path)}: ${name} is read nowhere — remove it, the page that needs it brings it back`);
  }
}

if (problems.length > 0) {
  process.stderr.write(`Tokens check failed:\n${problems.map(problem => `  ✘ ${problem}`).join('\n')}\n`);
  process.exit(1);
}
process.stdout.write(
  `Tokens OK: ${tokens.size} tokens and ${breakpoints.size} breakpoints read, themes in parity, palette and color literals only in definitions, viewport queries only in pages, screen heights in dvh.\n`,
);
