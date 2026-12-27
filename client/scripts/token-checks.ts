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
//      read somewhere;
//  11. mobile first: a query about width is never negated, so it only adds to the styles of a narrower screen;
//  12. a CSS module styles no `:root`, `html` or `body`: a property there is global, whatever component it belongs to.

/** A file of the client: its path relative to the client folder, with `/`, and its text. */
export type SourceFile = { path: string; source: string };

export type TokenReport = { problems: string[]; tokenCount: number; breakpointCount: number };

// `block` counts the braces before a declaration: two declarations of one rule share it
type Declaration = { property: string; value: string; line: number; block: number };

export const TOKENS_DIR = 'src/shared/ui/styles/tokens/';
const SHARED_UI_DIR = 'src/shared/ui/';
// Shared with a library: Headless UI gives an anchored panel the width of its trigger and reads its edge padding.
const VENDOR_PROPERTIES = new Set(['--button-width', '--input-width', '--anchor-padding']);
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
  '--opacity-',
  '--z-',
];
const HEIGHT_PROPERTIES = new Set(['height', 'block-size'].flatMap(name => [name, `min-${name}`, `max-${name}`]));
// Where a viewport breakpoint may be read: the page layout, and the dialog that is bound to the window.
const VIEWPORT_MEDIA_PLACES = ['src/pages/', 'src/app/', 'src/shared/ui/dialog/'];
// Properties whose value is a name: `gold` there is no color
const NAME_PROPERTIES = new Set(['composes', 'grid-area', 'grid-template-areas', 'animation-name', 'container-name']);
// The CSS named colors; `transparent` and `currentcolor` are keywords and stay
const NAMED_COLORS = [
  'aliceblue',
  'antiquewhite',
  'aqua',
  'aquamarine',
  'azure',
  'beige',
  'bisque',
  'black',
  'blanchedalmond',
  'blue',
  'blueviolet',
  'brown',
  'burlywood',
  'cadetblue',
  'chartreuse',
  'chocolate',
  'coral',
  'cornflowerblue',
  'cornsilk',
  'crimson',
  'cyan',
  'darkblue',
  'darkcyan',
  'darkgoldenrod',
  'darkgray',
  'darkgreen',
  'darkgrey',
  'darkkhaki',
  'darkmagenta',
  'darkolivegreen',
  'darkorange',
  'darkorchid',
  'darkred',
  'darksalmon',
  'darkseagreen',
  'darkslateblue',
  'darkslategray',
  'darkslategrey',
  'darkturquoise',
  'darkviolet',
  'deeppink',
  'deepskyblue',
  'dimgray',
  'dimgrey',
  'dodgerblue',
  'firebrick',
  'floralwhite',
  'forestgreen',
  'fuchsia',
  'gainsboro',
  'ghostwhite',
  'gold',
  'goldenrod',
  'gray',
  'green',
  'greenyellow',
  'grey',
  'honeydew',
  'hotpink',
  'indianred',
  'indigo',
  'ivory',
  'khaki',
  'lavender',
  'lavenderblush',
  'lawngreen',
  'lemonchiffon',
  'lightblue',
  'lightcoral',
  'lightcyan',
  'lightgoldenrodyellow',
  'lightgray',
  'lightgreen',
  'lightgrey',
  'lightpink',
  'lightsalmon',
  'lightseagreen',
  'lightskyblue',
  'lightslategray',
  'lightslategrey',
  'lightsteelblue',
  'lightyellow',
  'lime',
  'limegreen',
  'linen',
  'magenta',
  'maroon',
  'mediumaquamarine',
  'mediumblue',
  'mediumorchid',
  'mediumpurple',
  'mediumseagreen',
  'mediumslateblue',
  'mediumspringgreen',
  'mediumturquoise',
  'mediumvioletred',
  'midnightblue',
  'mintcream',
  'mistyrose',
  'moccasin',
  'navajowhite',
  'navy',
  'oldlace',
  'olive',
  'olivedrab',
  'orange',
  'orangered',
  'orchid',
  'palegoldenrod',
  'palegreen',
  'paleturquoise',
  'palevioletred',
  'papayawhip',
  'peachpuff',
  'peru',
  'pink',
  'plum',
  'powderblue',
  'purple',
  'rebeccapurple',
  'red',
  'rosybrown',
  'royalblue',
  'saddlebrown',
  'salmon',
  'sandybrown',
  'seagreen',
  'seashell',
  'sienna',
  'silver',
  'skyblue',
  'slateblue',
  'slategray',
  'slategrey',
  'snow',
  'springgreen',
  'steelblue',
  'tan',
  'teal',
  'thistle',
  'tomato',
  'turquoise',
  'violet',
  'wheat',
  'white',
  'whitesmoke',
  'yellow',
  'yellowgreen',
];
const COLOR_LITERAL = new RegExp(
  `#[0-9a-f]{3,8}\\b|\\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch)\\(|(?<![\\w-])(?:${NAMED_COLORS.join('|')})(?![\\w-])`,
  'i',
);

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
    const block = (source.slice(0, start).match(/[{}]/g) ?? []).length;
    declarations.push({ property, value, line: lineAt(source, start), block });
  }
  return declarations;
}

const WIDTH_FEATURE = /--viewport-|(?<![\w-])(?:(?:min|max)-)?(?:width|inline-size)\b/;

function firstGroup(text: string): string {
  let depth = 0;
  const end = [...text].findIndex(char => {
    depth += char === '(' ? 1 : char === ')' ? -1 : 0;
    return depth === 0;
  });
  return text.slice(0, end + 1);
}

/** `not` negates the brackets right after it; before a media type, its whole query of the list. */
function negatesWidth(query: string): boolean {
  return [...query.matchAll(/(?<![\w-])not(?![\w-])\s*/g)].some(({ 0: not, index }) => {
    const rest = query.slice(index + not.length);
    return WIDTH_FEATURE.test(rest.startsWith('(') ? firstGroup(rest) : (rest.split(',')[0] ?? ''));
  });
}

/** The last compound is what a selector styles: `:root.dark` is the root itself, `:root[data-theme='light'] &` is not. */
function stylesDocumentRoot(selector: string): boolean {
  const styled = selector
    .replace(/\[[^\]]*\]/g, '')
    .replace(/:(?:not|has)\((?:[^()]|\([^()]*\))*\)/g, '')
    .replace(/:(?:global|where|is)\(|\)/g, '')
    .trim()
    .split(/[\s>+~]+/)
    .at(-1);
  return /(?<![\w.#-])(?::root|html|body)(?![\w-])/.test(styled ?? '');
}

export function checkTokens(css: SourceFile[], ts: SourceFile[]): TokenReport {
  const problems: string[] = [];
  const isTokenFile = (path: string): boolean => path.startsWith(TOKENS_DIR);
  const sheets = css.map(({ path, source }) => {
    const bare = withoutComments(source);
    return { path, bare, declarations: readDeclarations(bare) };
  });

  const tokens = new Map<string, string>();
  for (const { path, declarations } of sheets.filter(({ path }) => isTokenFile(path))) {
    for (const { property } of declarations.filter(({ property }) => property.startsWith('--'))) {
      tokens.set(property, path);
    }
  }

  // 1. unused tokens
  const reads = new Set<string>();
  for (const { bare } of sheets) {
    for (const match of bare.matchAll(/var\(\s*(--[\w-]+)/g)) {
      reads.add(match[1] ?? '');
    }
  }
  // A key of an object (`cssVars({ '--x': … })`) sets the property; any other mention reads it
  const tsSets = new Map<string, Set<string>>();
  for (const { path, source } of ts) {
    for (const match of source.matchAll(/['"`](--[\w-]+)['"`](\s*:)?/g)) {
      const name = match[1] ?? '';
      if (match[2] === undefined) {
        reads.add(name);
      } else {
        tsSets.set(name, (tsSets.get(name) ?? new Set()).add(path));
      }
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
      // 4. color literals outside custom property definitions; names, strings and urls hold none
      const colorPart = value.replace(/'[^']*'|"[^"]*"|url\([^)]*\)/g, '');
      if (!property.startsWith('--') && !NAME_PROPERTIES.has(property) && COLOR_LITERAL.test(colorPart)) {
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
  for (const { path, bare } of sheets.filter(({ path }) => !isTokenFile(path))) {
    for (const match of bare.matchAll(/@custom-media\s+(--[\w-]+)/g)) {
      problems.push(
        `${path}:${lineAt(bare, match.index)}: ${match[1]} is a breakpoint of its own — use a --viewport-*`,
      );
    }
  }
  const readBreakpoints = new Set<string>();
  const thresholds = new Set([...breakpoints.values()].map(({ value }) => value));
  for (const { path, bare } of sheets.filter(({ path }) => !isTokenFile(path))) {
    const mediaReads = [...bare.matchAll(/@media[^{]*/g)].flatMap(media =>
      [...media[0].matchAll(/\((--[\w-]+)\)/g)].map(read => ({ name: read[1] ?? '', index: media.index })),
    );
    for (const { name, index } of mediaReads) {
      readBreakpoints.add(name);
      if (!breakpoints.has(name)) {
        problems.push(
          `${path}:${lineAt(bare, index)}: ${name} is no breakpoint (${[...breakpoints.keys()].join(', ')})`,
        );
      }
      if (!VIEWPORT_MEDIA_PLACES.some(place => path.startsWith(place))) {
        problems.push(
          `${path}:${lineAt(bare, index)}: reads the viewport (${name}) — a component adapts to its container (@container)`,
        );
      }
    }
    // 11. mobile first
    for (const query of bare.matchAll(/@(?:media|container)[^{]*/g)) {
      if (negatesWidth(query[0])) {
        problems.push(
          `${path}:${lineAt(bare, query.index)}: ${query[0].trim()} — mobile first: write the narrow look without a query and add the wide one`,
        );
      }
    }
    for (const container of bare.matchAll(/@container[^{]*/g)) {
      const where = `${path}:${lineAt(bare, container.index)}`;
      for (const [, feature = ''] of container[0].matchAll(/\(([^()]*)\)/g)) {
        const threshold = feature.match(/^\s*min-width\s*:\s*(\S+)\s*$/)?.[1];
        if (threshold === undefined) {
          if (/width|inline-size/.test(feature)) {
            problems.push(
              `${where}: @container (${feature.trim()}) — a container is queried by (min-width: <breakpoint>)`,
            );
          }
        } else if (!thresholds.has(threshold)) {
          problems.push(
            `${where}: @container threshold ${threshold} is no breakpoint value (${[...thresholds].join(', ')})`,
          );
        }
      }
    }
  }

  // 12. locals stay in their component; the document root is fine as a scope: `:root[data-theme='light'] &`
  for (const { path, bare } of sheets.filter(({ path }) => path.endsWith('.module.css'))) {
    for (const rule of bare.matchAll(/([^{};\s][^{};]*)\{/g)) {
      const selectors = (rule[1] ?? '').trim();
      if (!selectors.startsWith('@') && selectors.split(/,(?![^(]*\))/).some(stylesDocumentRoot)) {
        problems.push(
          `${path}:${lineAt(bare, rule.index)}: ${selectors} in a module is global — define it on the component`,
        );
      }
    }
  }

  // 9. screen heights: `vh` ignores a phone browser's toolbar, `dvh` follows it
  for (const { path, declarations } of sheets) {
    declarations.forEach(({ property, value, line, block }, index) => {
      if (!HEIGHT_PROPERTIES.has(property) || !/(?<![\w.])[\d.]+vh\b/.test(value)) {
        return;
      }
      const next = declarations[index + 1];
      const paired = value.replace(/(?<![\w.])([\d.]+)vh\b/g, '$1dvh');
      if (next?.block !== block || next.property !== property || next.value !== paired) {
        problems.push(`${path}:${line}: ${property}: ${value} needs ${property}: ${paired} right after it`);
      }
    });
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
      .filter(folder => folder !== '' && name.startsWith(`--${folder}-`))
      .reduce<string | undefined>(
        (longest, folder) => (folder.length > (longest?.length ?? 0) ? folder : longest),
        undefined,
      );
  const groupReads = new Map<string, { path: string; line: number }[]>();
  const setIn = new Map<string, Set<string>>(tsSets);
  for (const { path, bare, declarations } of sheets) {
    for (const { property } of declarations.filter(({ property }) => property.startsWith('--'))) {
      setIn.set(property, new Set(setIn.get(property)).add(path));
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
    const ownSet = [...(setIn.get(name) ?? [])].some(path => path.startsWith(`${folder}/`));
    if (places.length > 1 && !ownSet) {
      const where = places.map(({ path, line }) => `${path}:${line}`).join(', ');
      problems.push(`${where}: ${name} is read ${places.length} times — one read holds its default`);
    }
  }
  for (const [name, paths] of setIn) {
    if (!reads.has(name) && !VENDOR_PROPERTIES.has(name)) {
      for (const path of [...paths].filter(path => !isTokenFile(path))) {
        problems.push(`${path}: ${name} is set but read nowhere — a typo, or a property its reader dropped`);
      }
    }
  }

  return { problems, tokenCount: tokens.size, breakpointCount: breakpoints.size };
}
