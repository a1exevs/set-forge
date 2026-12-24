// Keeps the agent rules (.claude/rules/*.md) in one shape and their `## Enforcement` sections truthful:
//   1. frontmatter: exactly `description` (one line) and `paths` (a YAML list of quoted globs, one per line —
//      the shape Claude Code reads); the static part of every glob exists;
//   2. one `# Title`; `## Enforcement` is the last section (`## Related`, when present, right before it);
//   3. Enforcement is a `| Rule | Checked by |` table; every row names a check or says `❌ review`;
//   4. every reference in "Checked by" resolves: `npm run <script>` exists in the root package.json, a path exists,
//      ESLint `<rule>` is enabled in the linted project(s), Steiger `<rule>` exists in the FSD plugin.
// Exit code 1 lists every violation.
//
// TODO: this is a repo-wide check (it reads the root package.json, resolves paths from the repo root and asks ESLint
//   of the projects), so it belongs next to scripts/check-domain-docs.ts and `npm run lint:root`. The root declares
//   `eslint` now; what keeps it here is `@feature-sliced/steiger-plugin` (a client tool). Move it once the Steiger
//   rule list is resolved from the client workspace (`createRequire(join(repoRoot, 'client', 'package.json'))`).

import fsd from '@feature-sliced/steiger-plugin';
import { ESLint } from 'eslint';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';

type Project = 'client' | 'server' | 'landing';

type Heading = {
  level: 1 | 2;
  text: string;
  index: number;
};

const clientDir = join(import.meta.dirname, '..');
const repoRoot = join(clientDir, '..');
const rulesDir = join(repoRoot, '.claude', 'rules');

const FRONTMATTER_KEYS = ['description', 'paths'];
const PATH_PREFIXES = ['client/', 'server/', '.claude/', 'docs/', 'scripts/', 'packages/', 'landing/', '.github/'];
const REVIEW = '❌ review';

const problems: string[] = [];
const rel = (path: string): string => relative(repoRoot, path).split('\\').join('/');
const rootPackage = JSON.parse(readFileSync(join(repoRoot, 'package.json'), 'utf8')) as {
  scripts: Record<string, string>;
};
const rootScripts = new Set(Object.keys(rootPackage.scripts));
const steigerRules = new Set(fsd.plugin.ruleDefinitions.map((rule: { name: string }) => rule.name));

function sourceFiles(dir: string, out: string[] = []): string[] {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (!['node_modules', 'dist', '__snapshots__'].includes(entry.name)) {
        sourceFiles(path, out);
      }
    } else if (/\.tsx?$/.test(entry.name) && !entry.name.endsWith('.d.ts')) {
      out.push(path);
    }
  }
  return out;
}

/** Rules enabled for at least one file of the project — what `npm run <project>:lint` actually checks. */
async function enabledEslintRules(projectDir: string, roots: string[]): Promise<Set<string>> {
  const eslint = new ESLint({ cwd: projectDir });
  const enabled = new Set<string>();
  for (const file of roots.flatMap(root => sourceFiles(join(projectDir, root)))) {
    if (await eslint.isPathIgnored(file)) {
      continue;
    }
    const config = (await eslint.calculateConfigForFile(file)) as { rules?: Record<string, unknown> } | undefined;
    for (const [rule, setting] of Object.entries(config?.rules ?? {})) {
      const severity: unknown = Array.isArray(setting) ? setting[0] : setting;
      if (severity !== 0 && severity !== 'off') {
        enabled.add(rule);
      }
    }
  }
  return enabled;
}

const eslintRules: Record<Project, Set<string>> = {
  client: await enabledEslintRules(clientDir, ['src', 'linter', 'tests', '.storybook']),
  server: await enabledEslintRules(join(repoRoot, 'server'), ['src', 'test']),
  landing: await enabledEslintRules(join(repoRoot, 'landing'), ['src', 'scripts']),
};

/** First capture group of every match. */
const captures = (text: string, pattern: RegExp): string[] => [...text.matchAll(pattern)].map(match => match[1] ?? '');

function parseFrontmatter(file: string, text: string): number | null {
  const match = /^---\n([\s\S]*?)\n---\n/.exec(text);
  if (!match) {
    problems.push(`${file}: no frontmatter`);
    return null;
  }
  const lines = (match[1] ?? '').split('\n');
  const keys = lines.filter(line => !line.startsWith(' ')).map(line => /^([A-Za-z]+):/.exec(line)?.[1]);
  if (keys.some(key => key === undefined) || keys.join() !== FRONTMATTER_KEYS.join()) {
    problems.push(`${file}: frontmatter must be exactly ${FRONTMATTER_KEYS.join(', ')} (in this order)`);
    return null;
  }
  if (!lines[0]?.slice('description:'.length).trim()) {
    problems.push(`${file}: empty description`);
  }
  const items = lines.slice(lines.indexOf('paths:') + 1);
  const globs = items.map(line => /^ {2}- "([^"\s]+)"$/.exec(line)?.[1]);
  if (lines[1] !== 'paths:' || items.length === 0 || globs.some(glob => glob === undefined)) {
    problems.push(`${file}: paths must be a YAML list of quoted globs, one \`  - "client/**"\` per line`);
  } else {
    for (const glob of globs as string[]) {
      const staticPart = glob
        .split('/')
        .filter((_, index, parts) => !parts.slice(0, index + 1).some(p => /[*?{]/.test(p)));
      if (!existsSync(join(repoRoot, ...staticPart))) {
        problems.push(`${file}: glob \`${glob}\` points to \`${staticPart.join('/')}\`, which does not exist`);
      }
    }
  }
  return match[0].length;
}

/** Headings outside fenced code blocks. */
function headings(body: string): Heading[] {
  const result: Heading[] = [];
  let fenced = false;
  body.split('\n').forEach((line, index) => {
    if (line.startsWith('```')) {
      fenced = !fenced;
    } else if (!fenced && /^#{1,2} /.test(line)) {
      result.push({ level: line.startsWith('## ') ? 2 : 1, text: line.replace(/^#+ /, ''), index });
    }
  });
  return result;
}

function checkReferences(file: string, rule: string, cell: string): void {
  const eslintIds = captures(cell, /ESLint `([^`]+)`/g);
  const steigerIds = captures(cell, /Steiger `([^`]+)`/g);
  const scripts = captures(cell, /`npm run ([^`\s]+)`/g);
  const paths = captures(cell, /`([^`]+)`/g).filter(token => PATH_PREFIXES.some(prefix => token.startsWith(prefix)));

  for (const script of scripts) {
    if (!rootScripts.has(script)) {
      problems.push(`${file}: "${rule}" — \`npm run ${script}\` is not a script of the root package.json`);
    }
  }
  // The project comes from the scripts the row names (`client:lint`, `server:lint:eslint`, …); a row that names
  // none must hold in the client and the server.
  const projects = [...new Set(scripts.map(script => script.split(':')[0]))].filter(
    (project): project is Project => project !== undefined && project in eslintRules,
  );
  for (const id of eslintIds) {
    for (const project of projects.length > 0 ? projects : (['client', 'server'] as const)) {
      if (!eslintRules[project].has(id)) {
        problems.push(`${file}: "${rule}" — ESLint \`${id}\` is not enabled in ${project}`);
      }
    }
  }
  for (const id of steigerIds) {
    if (!steigerRules.has(id)) {
      problems.push(`${file}: "${rule}" — Steiger \`${id}\` is not a rule of @feature-sliced/steiger-plugin`);
    }
  }
  for (const path of paths) {
    if (!existsSync(join(repoRoot, path))) {
      problems.push(`${file}: "${rule}" — \`${path}\` does not exist`);
    }
  }
  const references =
    eslintIds.length + steigerIds.length + scripts.length + paths.length + Number(/\bknip\b/.test(cell));
  if (!cell.includes(REVIEW) && references === 0) {
    problems.push(`${file}: "${rule}" — name a check (npm script, ESLint / Steiger rule, file) or write \`${REVIEW}\``);
  }
}

function checkEnforcement(file: string, section: string): void {
  const rows = section
    .split('\n')
    .filter(line => line.startsWith('|'))
    .map(line =>
      line
        .trim()
        .slice(1, -1)
        .split(/(?<!\\)\|/)
        .map(cell => cell.trim()),
    );
  if (rows[0]?.join('|') !== 'Rule|Checked by' || !/^-+$/.test(rows[1]?.[0] ?? '')) {
    problems.push(`${file}: Enforcement must be a \`| Rule | Checked by |\` table`);
    return;
  }
  if (rows.length < 3) {
    problems.push(`${file}: Enforcement table has no rows`);
  }
  for (const [rule, cell, ...rest] of rows.slice(2)) {
    if (!rule || !cell || rest.length > 0) {
      problems.push(`${file}: Enforcement row "${rule ?? ''}" must have exactly two cells`);
      continue;
    }
    checkReferences(file, rule, cell);
  }
}

for (const name of readdirSync(rulesDir).filter(entry => entry.endsWith('.md'))) {
  const path = join(rulesDir, name);
  const file = rel(path);
  const text = readFileSync(path, 'utf8').replace(/\r\n/g, '\n');
  const bodyStart = parseFrontmatter(file, text);
  if (bodyStart === null) {
    continue;
  }
  const body = text.slice(bodyStart);
  const found = headings(body);
  const titles = found.filter(heading => heading.level === 1);
  const sections = found.filter(heading => heading.level === 2);
  if (titles.length !== 1 || found[0]?.level !== 1) {
    problems.push(`${file}: exactly one \`# Title\`, before every section`);
  }
  const last = sections.at(-1);
  if (last?.text !== 'Enforcement') {
    problems.push(`${file}: \`## Enforcement\` must be the last section`);
    continue;
  }
  const related = sections.findIndex(heading => heading.text === 'Related');
  if (related !== -1 && related !== sections.length - 2) {
    problems.push(`${file}: \`## Related\` goes right before \`## Enforcement\``);
  }
  checkEnforcement(
    file,
    body
      .split('\n')
      .slice(last.index + 1)
      .join('\n'),
  );
}

if (problems.length > 0) {
  process.stderr.write(`Rules check failed:\n${problems.map(problem => `  ✘ ${problem}`).join('\n')}\n`);
  process.exit(1);
}
process.stdout.write('Rules OK: unified structure, every Enforcement reference resolves.\n');
