// The contrast of the token pairs the interface draws (WCAG 2): each color is resolved from the token files of a
// theme to its hex, and the pair meets its level in every theme. The rendered stories are checked by axe as well.

import { type SourceFile, TOKENS_DIR } from './token-checks.ts';

/** A foreground token drawn on a background token, and the ratio it needs: 4.5 for text, 3 for a part of a control. */
export type ContrastPair = { foreground: string; background: string; level: 4.5 | 3 };

const THEMES = ['dark', 'light'] as const;
const HEX = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;

const valuesOf = (source: string): Map<string, string> =>
  new Map(
    [...source.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/(--[\w-]+)\s*:\s*([^;{}]+);/g)].map(
      ([, property = '', value = '']) => [property, value.trim()],
    ),
  );

const luminance = (hex: string): number => {
  const digits =
    hex.length === 4 ? [...hex.slice(1)].map(digit => digit + digit) : [1, 3, 5].map(i => hex.slice(i, i + 2));
  const [red = 0, green = 0, blue = 0] = digits.map(pair => {
    const channel = parseInt(pair, 16) / 255;
    return channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
};

export const contrastRatio = (first: string, second: string): number => {
  const [lighter, darker] = [luminance(first), luminance(second)].sort((a, b) => b - a);
  return ((lighter ?? 0) + 0.05) / ((darker ?? 0) + 0.05);
};

export function checkContrast(css: SourceFile[], pairs: ContrastPair[]): string[] {
  const tokenFile = (name: string): Map<string, string> =>
    valuesOf(css.find(({ path }) => path === `${TOKENS_DIR}${name}`)?.source ?? '');
  const named = (name: string): Map<string, { value: string; file: string }> =>
    new Map([...tokenFile(name)].map(([token, value]) => [token, { value, file: name }]));
  const shared = new Map([...named('palette.css'), ...named('color.css')]);
  const problems: string[] = [];

  for (const theme of THEMES) {
    const values = new Map([...shared, ...named(`theme-${theme}.css`)]);
    // The hex a token resolves to, or the problem that stops it: a pair token no file defines, a value that is no hex
    const resolve = (token: string, depth = 0): { hex: string } | { problem: string } => {
      const entry = values.get(token);
      if (entry === undefined) {
        return { problem: `scripts/contrast-pairs.ts: ${token} is defined by no token file` };
      }
      const reference = entry.value.match(/^var\(\s*(--[\w-]+)\s*\)$/)?.[1];
      if (reference !== undefined && depth < 10 && values.has(reference)) {
        return resolve(reference, depth + 1);
      }
      return HEX.test(entry.value)
        ? { hex: entry.value }
        : { problem: `${TOKENS_DIR}${entry.file}: ${token} is no plain color — a contrast pair needs its hex` };
    };

    for (const { foreground, background, level } of pairs) {
      const [fore, back] = [resolve(foreground), resolve(background)];
      if (!('hex' in fore) || !('hex' in back)) {
        const problem = 'problem' in fore ? fore.problem : 'problem' in back ? back.problem : '';
        if (!problems.includes(problem)) {
          problems.push(problem);
        }
        continue;
      }
      const ratio = contrastRatio(fore.hex, back.hex);
      if (ratio < level) {
        problems.push(
          `${TOKENS_DIR}theme-${theme}.css: ${foreground} on ${background} is ${ratio.toFixed(2)}:1, under ${level}:1 (WCAG 2 AA)`,
        );
      }
    }
  }
  return problems;
}

/** A new color joins the pairs, or the exceptions with its reason; an exception that is no longer one leaves. */
export function checkContrastCoverage(
  css: SourceFile[],
  pairs: ContrastPair[],
  withoutPair: Record<string, string>,
): string[] {
  const colors = new Set(
    css
      .filter(({ path }) => path.startsWith(TOKENS_DIR))
      .flatMap(({ source }) => [...valuesOf(source).keys()])
      .filter(token => token.startsWith('--color-')),
  );
  const paired = new Set(pairs.flatMap(({ foreground, background }) => [foreground, background]));
  return [
    ...[...colors]
      .filter(token => !paired.has(token) && !(token in withoutPair))
      .map(
        token => `scripts/contrast-pairs.ts: ${token} is in no pair — add what it is drawn on, or why it needs none`,
      ),
    ...Object.keys(withoutPair)
      .filter(token => paired.has(token) || !colors.has(token))
      .map(
        token => `scripts/contrast-pairs.ts: ${token} is no exception — it is in a pair, or no token file defines it`,
      ),
  ];
}
