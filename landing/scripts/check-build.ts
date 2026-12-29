// Checks the built public site (`landing/out`): every page in every language has what crawlers, link previews and a
// visitor without scripts need, no two pages share a title or a description, the site map lists them all, and the
// initial scripts fit the budget.
//
//   npm run landing:build && npm run landing:check:build

import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';

import { INITIAL_SCRIPT_BUDGET_BYTES, initialScripts, pageProblems, pageWords } from './page-checks.ts';
import { LANGUAGES } from '../../packages/ui/src/lib/languages.ts';
import { SITE_PATHS } from '../src/config/site.ts';
import { PRIVACY_EFFECTIVE_DATE, privacyContent } from '../src/legal/privacy-policy-content.ts';
import { TERMS_EFFECTIVE_DATE, termsContent } from '../src/legal/terms-content.ts';

const OUT_DIR = join(import.meta.dirname, '..', 'out');
const origin = process.env.VITE_PUBLIC_ORIGIN || 'https://localhost';
const languages = LANGUAGES.map(({ code }) => code);
const documents = [
  { path: SITE_PATHS.privacy, content: privacyContent, date: PRIVACY_EFFECTIVE_DATE },
  { path: SITE_PATHS.terms, content: termsContent, date: TERMS_EFFECTIVE_DATE },
];

const read = (path: string): string => readFileSync(join(OUT_DIR, path), 'utf8');
const inKb = (bytes: number): string => `${(bytes / 1024).toFixed(1)} KB`;

const problems: string[] = [];
const siteMap = read('sitemap.xml');
const seen = new Map<string, string>();

for (const language of languages) {
  for (const path of Object.values(SITE_PATHS)) {
    const address = `/${language}${path}`;
    const html = read(`${address}.html`);
    problems.push(
      ...pageProblems(html, { language, languages, origin, path }).map(problem => `${address}: ${problem}`),
    );
    if (!siteMap.includes(`<loc>${origin}${address}</loc>`)) {
      problems.push(`sitemap.xml: no ${address}`);
    }

    for (const words of Object.values(pageWords(html))) {
      const other = seen.get(words);
      if (other) {
        problems.push(`${address}: "${words}" is also said by ${other}`);
      }
      seen.set(words, address);
    }

    const size = initialScripts(html).reduce((sum, src) => sum + gzipSync(read(src.split('?')[0] ?? src)).length, 0);
    process.stdout.write(`${address}: ${inKb(size)} of initial scripts (gzip)\n`);
    if (size > INITIAL_SCRIPT_BUDGET_BYTES) {
      problems.push(`${address}: initial scripts over the budget of ${inKb(INITIAL_SCRIPT_BUDGET_BYTES)}`);
    }
  }

  for (const { path, content, date } of documents) {
    // Next repeats the text in its scripts: only the markup is there without them
    const html = read(`${language}${path}.html`).replace(/<script\b[^>]*>.*?<\/script>/gs, '');
    const { sections } = content[language];
    if (!html.includes(date) || sections.some(({ heading }) => !html.includes(heading))) {
      problems.push(`/${language}${path}: the text or the effective date is not in the HTML`);
    }
  }

  if (!/<meta name="robots" content="noindex"/.test(read(`${language}/404.html`))) {
    problems.push(`/${language}/404: open to search engines`);
  }
}

if (problems.length > 0) {
  process.stderr.write(`${problems.map(problem => `  ✘ ${problem}`).join('\n')}\n`);
  process.exit(1);
}
process.stdout.write('The build of the public site is complete.\n');
