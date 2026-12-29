// Checks the built public site (`landing/out`): every language has its page with what crawlers, link previews and a
// visitor without scripts need, the site map lists them, and the initial scripts fit the budget.
//
//   npm run landing:build && npm run landing:check:build

import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';

import { INITIAL_SCRIPT_BUDGET_BYTES, initialScripts, pageProblems } from './page-checks.ts';
import { LANGUAGES } from '../../packages/ui/src/lib/languages.ts';

const OUT_DIR = join(import.meta.dirname, '..', 'out');
const origin = process.env.VITE_PUBLIC_ORIGIN || 'https://localhost';
const languages = LANGUAGES.map(({ code }) => code);

const read = (path: string): string => readFileSync(join(OUT_DIR, path), 'utf8');
const inKb = (bytes: number): string => `${(bytes / 1024).toFixed(1)} KB`;

const problems: string[] = [];
const siteMap = read('sitemap.xml');

for (const language of languages) {
  const html = read(`${language}.html`);
  problems.push(...pageProblems(html, { language, languages, origin }).map(problem => `/${language}: ${problem}`));
  if (!siteMap.includes(`<loc>${origin}/${language}</loc>`)) {
    problems.push(`sitemap.xml: no /${language}`);
  }

  const size = initialScripts(html).reduce((sum, src) => sum + gzipSync(read(src.split('?')[0] ?? src)).length, 0);
  process.stdout.write(`/${language}: ${inKb(size)} of initial scripts (gzip)\n`);
  if (size > INITIAL_SCRIPT_BUDGET_BYTES) {
    problems.push(`/${language}: initial scripts over the budget of ${inKb(INITIAL_SCRIPT_BUDGET_BYTES)}`);
  }
}

if (problems.length > 0) {
  process.stderr.write(`${problems.map(problem => `  ✘ ${problem}`).join('\n')}\n`);
  process.exit(1);
}
process.stdout.write('The build of the public site is complete.\n');
