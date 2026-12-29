// Runs the design token checks of `token-checks.ts` and the contrast of the pairs of `contrast-pairs.ts` over the
// stylesheets and TypeScript of the client, the public site and the kit.
// Exit code 1 lists every violation.

import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';

import { COLORS_WITHOUT_PAIR, CONTRAST_PAIRS } from './contrast-pairs.ts';
import { checkContrast, checkContrastCoverage } from './contrast.ts';
import { checkTokens, type SourceFile } from './token-checks.ts';

const clientDir = join(import.meta.dirname, '..');
const ROOTS = [
  join(clientDir, 'src'),
  join(clientDir, '.storybook'),
  join(clientDir, '..', 'packages', 'ui', 'src'),
  join(clientDir, '..', 'landing', 'src'),
];

function listFiles(dir: string, extensions: RegExp): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      return entry.name === 'node_modules' ? [] : listFiles(path, extensions);
    }
    return extensions.test(entry.name) ? [path] : [];
  });
}

const read = (extensions: RegExp): SourceFile[] =>
  ROOTS.flatMap(root => listFiles(root, extensions)).map(path => ({
    path: relative(clientDir, path).replaceAll('\\', '/'),
    source: readFileSync(path, 'utf8'),
  }));

const css = read(/\.css$/);
const { problems: tokenProblems, tokenCount, breakpointCount } = checkTokens(css, read(/\.tsx?$/));
const problems = [
  ...tokenProblems,
  ...checkContrast(css, CONTRAST_PAIRS),
  ...checkContrastCoverage(css, CONTRAST_PAIRS, COLORS_WITHOUT_PAIR),
];

if (problems.length > 0) {
  process.stderr.write(`Tokens check failed:\n${problems.map(problem => `  ✘ ${problem}`).join('\n')}\n`);
  process.exit(1);
}
process.stdout.write(
  `Tokens OK: ${tokenCount} tokens and ${breakpointCount} breakpoints read, themes in parity, palette and color literals only in definitions, viewport queries only in pages, app and the dialog, mobile first, screen heights in dvh, component properties read by their owner, ${CONTRAST_PAIRS.length} color pairs at WCAG 2 AA in both themes, no color left out.\n`,
);
