// The contrast of the token pairs the interface draws (WCAG 2): each colour is resolved from the token files of a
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
  const shared = new Map([...tokenFile('palette.css'), ...tokenFile('color.css')]);
  const problems: string[] = [];

  for (const theme of THEMES) {
    const values = new Map([...shared, ...tokenFile(`theme-${theme}.css`)]);
    const resolve = (token: string, depth = 0): string | undefined => {
      const value = values.get(token);
      const reference = value?.match(/^var\(\s*(--[\w-]+)\s*\)$/)?.[1];
      if (reference !== undefined && depth < 10) {
        return resolve(reference, depth + 1);
      }
      return value !== undefined && HEX.test(value) ? value : undefined;
    };

    for (const { foreground, background, level } of pairs) {
      const [fore, back] = [resolve(foreground), resolve(background)];
      if (fore === undefined || back === undefined) {
        const token = fore === undefined ? foreground : background;
        problems.push(`${TOKENS_DIR}theme-${theme}.css: ${token} is no plain colour — a contrast pair needs its hex`);
        continue;
      }
      const ratio = contrastRatio(fore, back);
      if (ratio < level) {
        problems.push(
          `${TOKENS_DIR}theme-${theme}.css: ${foreground} on ${background} is ${ratio.toFixed(2)}:1, under ${level}:1 (WCAG 2 AA)`,
        );
      }
    }
  }
  return problems;
}
