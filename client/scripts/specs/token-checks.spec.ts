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
    deepStrictEqual(check([unused], [{ path: 'src/a.ts', source: "cssVars({ '--space-1': x })" }]), []);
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
  });

  it('5. finds a local in a global namespace and lets a token be re-pointed', () => {
    match(check([module('.card { --color-card-tint: red; }')]).join('\n'), /--color-card-tint is no token/);
    deepStrictEqual(check([module('.card { --color-text-default: var(--card-ink, inherit); }')]), []);
  });

  it('6. finds a breakpoint read nowhere', () => {
    const viewport = { path: `${TOKENS_DIR}viewport.css`, source: '@custom-media --viewport-lg (min-width: 64em);' };
    match(check([viewport]).join('\n'), /--viewport-lg is read nowhere/);
  });

  it('7. finds a viewport query below the pages and lets the dialog read it', () => {
    match(check([module('.card { @media (--viewport-md) { gap: 0; } }')]).join('\n'), /reads the viewport/);
    deepStrictEqual(
      check([module('.d { @media (--viewport-md) { gap: 0; } }', 'src/shared/ui/dialog/d.module.css')]),
      [],
    );
  });

  it('8. finds a container threshold off the breakpoint scale', () => {
    match(check([module('@container (min-width: 30em) { .card { gap: 0; } }')]).join('\n'), /threshold 30em/);
    deepStrictEqual(check([module('@container (min-width: 48em) { .card { gap: 0; } }')]), []);
  });

  it('9. finds a screen height in vh without its dvh', () => {
    match(check([module('.card { min-height: 90vh; }')]).join('\n'), /min-height: 90vh needs min-height: 90dvh/);
    deepStrictEqual(check([module('.card { min-height: 90vh; min-height: 90dvh; }')]), []);
  });
  describe('10. component properties', () => {
    const button = module(
      '.button { color: var(--button-text, var(--color-text-default)); }',
      'src/shared/ui/button/button.module.css',
    );

    it('lets a caller set a property its component reads', () => {
      deepStrictEqual(check([button, module('.actions { --button-text: red; }')]), []);
    });

    it('finds a property of a component read outside its folder', () => {
      match(check([button, module('.card { color: var(--button-text, red); }')]).join('\n'), /a property of button/);
    });

    it('finds a property read twice unless its folder sets it', () => {
      const twice = module(
        '.button { color: var(--button-text, red); } .b { fill: var(--button-text, red); }',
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
    });
  });
});
