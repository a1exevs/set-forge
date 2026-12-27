import { deepStrictEqual, match, strictEqual } from 'node:assert/strict';
import { describe, it } from 'node:test';

import { checkTokens, type SourceFile, TOKENS_DIR } from '../token-checks.ts';

const THEMES: SourceFile[] = [
  { path: `${TOKENS_DIR}theme-dark.css`, source: ':root { --color-text-default: var(--palette-neutral-50); }' },
  { path: `${TOKENS_DIR}theme-light.css`, source: ':root { --color-text-default: var(--palette-neutral-950); }' },
  {
    path: `${TOKENS_DIR}palette.css`,
    source: ':root { --palette-neutral-50: #fafafa; --palette-neutral-950: #0a0a0a; }',
  },
  { path: `${TOKENS_DIR}viewport.css`, source: '@custom-media --viewport-md (min-width: 48em);' },
  { path: 'src/pages/home/ui/home-page.module.css', source: '.page { @media (--viewport-md) { gap: 0; } }' },
  { path: 'src/app/styles/global.css', source: 'body { color: var(--color-text-default); }' },
];

const check = (css: SourceFile[] = [], ts: SourceFile[] = []): string[] =>
  checkTokens([...THEMES, ...css], ts).problems;

const module = (source: string, path = 'src/entities/card/ui/card.module.css'): SourceFile => ({ path, source });

describe('checkTokens', () => {
  it('passes a clean set and counts its tokens and breakpoints', () => {
    const report = checkTokens(THEMES, []);
    deepStrictEqual(report.problems, []);
    strictEqual(report.breakpointCount, 1);
    strictEqual(report.tokenCount, 3);
  });

  it('1. finds a token read nowhere, and takes a read from TypeScript', () => {
    const unused = { path: `${TOKENS_DIR}space.css`, source: ':root { --space-1: 0.25rem; }' };
    const [problem] = check([unused]);
    match(problem ?? '', /--space-1 is read nowhere/);
    deepStrictEqual(check([unused], [{ path: 'src/a.ts', source: "style.getPropertyValue('--space-1')" }]), []);
    match(check([unused, module('.card { /* gap: var(--space-1); */ }')]).join('\n'), /--space-1 is read nowhere/);
  });

  it('2. finds a key set by one theme only', () => {
    const dark = {
      path: `${TOKENS_DIR}theme-dark.css`,
      source: ':root { --color-text-muted: var(--palette-neutral-50); }',
    };
    const problems = checkTokens([...THEMES.filter(({ path }) => !path.endsWith('theme-dark.css')), dark], []).problems;
    match(problems.join('\n'), /--color-text-muted is set by the dark theme but not by the light one/);
    match(problems.join('\n'), /--color-text-default is set by the light theme but not by the dark one/);
  });

  it('3. finds the palette read outside the token files', () => {
    match(check([module('.card { color: var(--palette-neutral-50); }')]).join('\n'), /reads the palette/);
  });

  it('4. finds a color literal outside a custom property definition, never in a comment', () => {
    match(check([module('.card {\n  color: #fff;\n}')])[0] ?? '', /card\.module\.css:2: color holds a color literal/);
    deepStrictEqual(check([module('.card { --card-tint: #fff; color: var(--card-tint); /* color: black; */ }')]), []);
    match(check([module('.card { box-shadow: 0 0 0 1rem tomato; }')]).join('\n'), /box-shadow holds a color literal/);
    deepStrictEqual(check([module('.card { border-color: transparent; animation-name: redden; }')]), []);
    const names = ".card { composes: gold from './medal.module.css'; font-family: 'Snow Sans'; mask: url(#fade); }";
    deepStrictEqual(check([module(names)]), []);
    deepStrictEqual(check([module('.card { grid-area: gold; animation-name: tan; container-name: plum; }')]), []);
  });

  it('5. finds a local in a global namespace and lets a token be re-pointed', () => {
    match(check([module('.card { --color-card-tint: red; }')]).join('\n'), /--color-card-tint is no token/);
    deepStrictEqual(check([module('.card { --color-text-default: var(--card-ink, inherit); }')]), []);
  });

  it('6. finds a breakpoint read nowhere, and reads every one of a list', () => {
    const viewport = { path: `${TOKENS_DIR}viewport.css`, source: '@custom-media --viewport-lg (min-width: 64em);' };
    match(check([viewport]).join('\n'), /--viewport-lg is read nowhere/);
    const list = module('.page { @media (--viewport-md), (--viewport-lg) { gap: 0; } }', 'src/pages/p/ui/p.module.css');
    deepStrictEqual(check([viewport, list]), []);
    const own = module('@custom-media --narrow (max-width: 37.5em);', 'src/pages/p/ui/p.module.css');
    match(check([own]).join('\n'), /--narrow is a breakpoint of its own/);
  });

  it('7. finds a viewport query below the pages and lets the dialog read it', () => {
    match(check([module('.card { @media (--viewport-md) { gap: 0; } }')]).join('\n'), /reads the viewport/);
    const viewport = { path: `${TOKENS_DIR}viewport.css`, source: '@custom-media --viewport-md (min-width: 48em);' };
    const dialog = module('.d { @media (--viewport-md) { gap: 0; } }', 'src/shared/ui/dialog/d.module.css');
    deepStrictEqual(check([viewport, dialog]), []);
    const typo = module('.p { @media (--viewport-mdd) { gap: 0; } }', 'src/pages/p/ui/p.module.css');
    match(check([viewport, typo]).join('\n'), /--viewport-mdd is no breakpoint/);
  });

  it('8. finds a container threshold off the breakpoint scale', () => {
    match(check([module('@container (min-width: 30em) { .card { gap: 0; } }')]).join('\n'), /threshold 30em/);
    deepStrictEqual(check([module('@container (min-width: 48em) { .card { gap: 0; } }')]), []);
    match(check([module('@container (width >= 48em) { .card { gap: 0; } }')]).join('\n'), /queried by \(min-width/);
    match(check([module('@container (max-width: 48em) { .card { gap: 0; } }')]).join('\n'), /queried by \(min-width/);
    match(
      check([module('@container (inline-size >= 30em) { .card { gap: 0; } }')]).join('\n'),
      /queried by \(min-width/,
    );
  });

  it('9. finds a screen height in vh without its dvh', () => {
    match(check([module('.card { min-height: 90vh; }')]).join('\n'), /min-height: 90vh needs min-height: 90dvh/);
    deepStrictEqual(check([module('.card { min-height: 90vh; min-height: 90dvh; }')]), []);
    match(check([module('.card { block-size: calc(100vh - 2rem); }')]).join('\n'), /calc\(100dvh - 2rem\)/);
    deepStrictEqual(check([module('.snow { transform: translateY(50vh); }')]), []);
    match(
      check([module('.a { min-height: 100vh; } .b { min-height: 100dvh; }')]).join('\n'),
      /needs min-height: 100dvh/,
    );
  });

  describe('10. component properties', () => {
    const button = module(
      '.button { color: var(--button-text, var(--color-text-default)); }',
      'src/shared/ui/button/button.module.css',
    );

    it('lets a caller set a property its component reads', () => {
      deepStrictEqual(check([button, module('.actions { --button-text: red; }')]), []);
    });

    it('takes a property set from TypeScript as set, so a typo or an unread one shows', () => {
      const bar = module('.bar { width: var(--progress, 0%); }');
      const typo = { path: 'src/widgets/w/ui/w.tsx', source: "cssVars({ '--progres': `${n}%` })" };
      match(check([bar], [typo]).join('\n'), /--progres is set but read nowhere/);
      deepStrictEqual(check([bar], [{ ...typo, source: "cssVars({ '--progress': `${n}%` })" }]), []);
    });

    it('takes the longest folder as the owner of a property', () => {
      const menu = module('.menu { width: var(--button-menu-width, 1rem); }', 'src/shared/ui/button-menu/b.module.css');
      deepStrictEqual(check([button, menu]), []);
    });

    it('finds a property of a component read outside its folder', () => {
      match(check([button, module('.card { color: var(--button-text, red); }')]).join('\n'), /a property of button/);
    });

    it('finds a property read twice unless its folder sets it', () => {
      const twice = module(
        '.button { color: var(--button-text, var(--color-text-default)); } .b { fill: var(--button-text, var(--color-text-default)); }',
        'src/shared/ui/button/button.module.css',
      );
      match(check([twice]).join('\n'), /--button-text is read 2 times/);
      deepStrictEqual(
        check([twice], [{ path: 'src/shared/ui/button/button.tsx', source: "cssVars({ '--button-text': x })" }]),
        [],
      );
    });

    it('finds a property set but read nowhere', () => {
      match(
        check([button, module('.actions { --button-txt: red; }')]).join('\n'),
        /--button-txt is set but read nowhere/,
      );
    });

    it('leaves the properties of a library alone', () => {
      deepStrictEqual(check([button, module('.options { min-width: var(--button-width, 0rem); }')]), []);
      deepStrictEqual(check([module('.options { --anchor-padding: var(--space-1, 0rem); }')]), []);
    });
  });

  it('11. finds a query for the narrower screen', () => {
    const page = (query: string): SourceFile => module(`.p { ${query} { gap: 0; } }`, 'src/pages/p/ui/p.module.css');
    for (const query of [
      '@media not (--viewport-md)',
      '@media not all and (--viewport-md)',
      '@media (hover: hover) and (not (--viewport-md))',
      '@media print, not (--viewport-md)',
      '@media not ((hover: hover) and (--viewport-md))',
      '@container not (min-width: 48em)',
    ]) {
      match(check([page(query)]).join('\n'), /mobile first/);
    }
    for (const query of [
      '@media not (hover: hover)',
      '@media (not (hover: hover)) and (--viewport-md)',
      '@media not print, (--viewport-md)',
      '@container not-wide (min-width: 48em)',
    ]) {
      deepStrictEqual(check([page(query)]), []);
    }
  });

  it('12. finds a property a module makes global', () => {
    const isGlobal = /is global/;
    for (const root of [
      ':root',
      ':global(:root)',
      "[data-theme='light']:root",
      ":global(:where(:root[data-theme='light']))",
      ':global(html)',
      ':global(body)',
      '.other, :root',
      ':root.dark',
      ':root:not(.dark)',
    ]) {
      const card = module(`${root} { --card-width: 1rem; } .card { width: var(--card-width); }`);
      match(check([card]).join('\n'), isGlobal, root);
    }
    for (const scope of [
      ":global(:where(:root[data-theme='light'])) &",
      ":global(:where(:root:not([data-theme='light']))) &",
      ':global(:where(:root, html)) .body',
      "[data-part='body']",
      '&:has(:global(body))',
    ]) {
      const card = module(`.card { --card-width: 1rem; width: var(--card-width); ${scope} { --card-width: 2rem; } }`);
      deepStrictEqual(check([card]), [], scope);
    }
    match(
      check([module('.card {\n  gap: 0;\n}\n\n:root {\n  color: inherit;\n}')]).join('\n'),
      /card\.module\.css:5: :root in/,
    );
  });
});
