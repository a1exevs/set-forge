// Runs the design token checks of `token-checks.ts` over the client's stylesheets and TypeScript.
// Exit code 1 lists every violation.

import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';

import { checkTokens, type SourceFile } from './token-checks.ts';

const clientDir = join(import.meta.dirname, '..');
const ROOTS = [join(clientDir, 'src'), join(clientDir, '.storybook')];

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

const { problems, tokenCount, breakpointCount } = checkTokens(read(/\.css$/), read(/\.tsx?$/));

if (problems.length > 0) {
  process.stderr.write(`Tokens check failed:\n${problems.map(problem => `  ✘ ${problem}`).join('\n')}\n`);
  process.exit(1);
}
process.stdout.write(
  `Tokens OK: ${tokenCount} tokens and ${breakpointCount} breakpoints read, themes in parity, palette and color literals only in definitions, viewport queries only in pages, screen heights in dvh, component properties read by their owner.\n`,
);
