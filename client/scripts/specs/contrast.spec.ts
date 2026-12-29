import { deepStrictEqual, match, strictEqual } from 'node:assert/strict';
import { describe, it } from 'node:test';

import { checkContrast, checkContrastCoverage, type ContrastPair, contrastRatio } from '../contrast.ts';
import { type SourceFile, TOKENS_DIR } from '../token-checks.ts';

const tokens = (dark: string, light: string): SourceFile[] => [
  { path: `${TOKENS_DIR}palette.css`, source: ':root { --palette-white: #fff; --palette-ink: #111827; }' },
  { path: `${TOKENS_DIR}color.css`, source: ':root { --color-text-on-fill: var(--palette-white); }' },
  { path: `${TOKENS_DIR}theme-dark.css`, source: `:root { ${dark} }` },
  { path: `${TOKENS_DIR}theme-light.css`, source: `:root[data-theme='light'] { ${light} }` },
];

const TEXT: ContrastPair[] = [{ foreground: '--color-text', background: '--color-bg', level: 4.5 }];

describe('checkContrast', () => {
  it('computes the WCAG ratio', () => {
    strictEqual(contrastRatio('#000', '#fff').toFixed(2), '21.00');
    strictEqual(contrastRatio('#dc2626', '#ffffff').toFixed(2), '4.83');
  });

  it('passes a pair at its level in both themes, through palette and shared tokens', () => {
    const css = tokens(
      '--color-text: var(--color-text-on-fill); --color-bg: var(--palette-ink);',
      '--color-text: var(--palette-ink); --color-bg: var(--palette-white);',
    );
    deepStrictEqual(checkContrast(css, TEXT), []);
  });

  it('finds a pair under its level in the theme where it fails', () => {
    const css = tokens('--color-text: #fff; --color-bg: #111827;', '--color-text: #9ca3af; --color-bg: #fff;');
    const problems = checkContrast(css, TEXT);
    strictEqual(problems.length, 1);
    match(problems[0] ?? '', /theme-light\.css: --color-text on --color-bg is 2\.\d\d:1, under 4\.5:1/);
  });

  it('holds a part of a control to 3:1 only', () => {
    const css = tokens('--color-edge: #767676; --color-bg: #fff;', '--color-edge: #767676; --color-bg: #fff;');
    deepStrictEqual(checkContrast(css, [{ foreground: '--color-edge', background: '--color-bg', level: 3 }]), []);
  });

  it('finds a pair whose color is no plain hex', () => {
    const css = tokens(
      '--color-text: color-mix(in srgb, #fff 50%, transparent); --color-bg: #000;',
      '--color-text: #000; --color-bg: #fff;',
    );
    match(checkContrast(css, TEXT).join('\n'), /--color-text is no plain color/);
  });

  it('names the file that holds a color that is no plain hex', () => {
    const css = tokens('--color-bg: #000;', '--color-bg: #fff;').map(file =>
      file.path.endsWith('color.css')
        ? { ...file, source: ':root { --color-on: color-mix(in srgb, #fff 50%, transparent); }' }
        : file,
    );
    const pair: ContrastPair[] = [{ foreground: '--color-on', background: '--color-bg', level: 4.5 }];
    deepStrictEqual(checkContrast(css, pair), [
      `${TOKENS_DIR}color.css: --color-on is no plain color — a contrast pair needs its hex`,
    ]);
  });

  it('finds a pair naming a token no file defines', () => {
    const css = tokens('--color-text: #fff; --color-bg: #000;', '--color-text: #000; --color-bg: #fff;');
    const typo: ContrastPair[] = [{ foreground: '--color-txet', background: '--color-bg', level: 4.5 }];
    deepStrictEqual(checkContrast(css, typo), ['scripts/contrast-pairs.ts: --color-txet is defined by no token file']);
  });
});

describe('checkContrastCoverage', () => {
  const css = tokens('--color-text: #fff; --color-bg: #000;', '--color-text: #000; --color-bg: #fff;');

  it('passes when every color is in a pair or has a reason to be in none', () => {
    deepStrictEqual(checkContrastCoverage(css, TEXT, { '--color-text-on-fill': 'a reason' }), []);
  });

  it('finds a color that is in neither', () => {
    match(
      checkContrastCoverage(css, TEXT, {}).join('\n'),
      /^scripts\/contrast-pairs\.ts: --color-text-on-fill is in no pair/,
    );
  });

  it('finds an exception that is in a pair or defined nowhere', () => {
    const stale = { '--color-text-on-fill': 'a reason', '--color-bg': 'a reason', '--color-gone': 'a reason' };
    const problems = checkContrastCoverage(css, TEXT, stale);
    strictEqual(problems.length, 2);
    match(problems.join('\n'), /--color-bg is no exception[\s\S]*--color-gone is no exception/);
  });
});
