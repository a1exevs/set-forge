// Every component has its Storybook story next to it (see .claude/rules/storybook.md):
//   1. each component of a `ui` segment — the base name of its files without the `-data-layer` / `-logic-layer` /
//      `-provider` layer suffix — has `<base>.stories.tsx` in the same folder; a stories file whose component is
//      gone is an orphan;
//   2. the meta `title` is the literal `'<Layer>/<ComponentName>'`: the FSD layer in PascalCase (Pages, Widgets,
//      Features, Entities, Shared) and the component base name in PascalCase — no variable, no other group;
//   3. page stories cover every viewport: one export ending in `Desktop4k`, `Desktop`, `Tablet` and `Mobile` each;
//   4. every story has a `/** */` JSDoc right above it, except one built by a `build<Viewport>StoryObj` helper.
// Exit code 1 lists every violation.

import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';

type UiSegment = {
  layer: string;
  dir: string;
};

const clientDir = join(import.meta.dirname, '..');
const srcDir = join(clientDir, 'src');
const kitDir = join(clientDir, '..', 'packages', 'ui', 'src');

const LAYERS = ['pages', 'widgets', 'features', 'entities', 'shared'];
const LAYER_SUFFIX = /-(data-layer|logic-layer|provider)$/;
const STORY_FILE = /\.stories\.tsx$/;
const COMPONENT_FILE = /\.tsx$/;
const META = /^(export )?const meta\b/m;
const EXPORT = /^export\b/m;
const TITLE = /\btitle:\s*('[^']*'|[^,\s}]+)/;
const STORY_EXPORT = /^export const (\w+)/gm;
const PAGE_VIEWPORTS = ['Desktop4k', 'Desktop', 'Tablet', 'Mobile'];
const STORY_DECLARATION = /^export const (\w+)[^=]*=\s*(.*?)\s*$/;
const VIEWPORT_HELPER = /^build(Desktop4K|Desktop|Tablet|Mobile)StoryObj\b/;
const DIRECTIVE_OR_BLANK = /^\s*(\/\/.*|\/\*(?!\*).*\*\/)?\s*$/;
const SKIP_DIRS = new Set(['specs', '__mocks__']);

const problems: string[] = [];
const rel = (path: string): string => relative(clientDir, path).split('\\').join('/');
const pascal = (kebab: string): string =>
  kebab
    .split('-')
    .map(part => part.charAt(0).toUpperCase() + part.slice(1))
    .join('');

/** Every `ui` segment folder: `src/shared/ui`, `src/<layer>/<slice>/ui` and the component folders of the kit. */
function uiSegments(): UiSegment[] {
  const segments: UiSegment[] = [];
  for (const layer of LAYERS) {
    const layerDir = join(srcDir, layer);
    if (!existsSync(layerDir)) {
      continue;
    }
    if (layer === 'shared') {
      segments.push({ layer, dir: join(layerDir, 'ui') });
      continue;
    }
    for (const slice of readdirSync(layerDir, { withFileTypes: true })) {
      if (slice.isDirectory()) {
        segments.push({ layer, dir: join(layerDir, slice.name, 'ui') });
      }
    }
  }
  // The kit keeps the groups its components have in the showcase
  for (const [layer, group] of [
    ['shared', 'controls'],
    ['entities', 'workout'],
  ] as const) {
    // What lies beside the component folders is their data: types, rules, drawings
    for (const folder of readdirSync(join(kitDir, group), { withFileTypes: true })) {
      if (folder.isDirectory() && !SKIP_DIRS.has(folder.name)) {
        segments.push({ layer, dir: join(kitDir, group, folder.name) });
      }
    }
  }
  return segments.filter(segment => existsSync(segment.dir));
}

/** The folder and every nested one (component folders of `shared/ui`), tests skipped. */
function folders(dir: string, out: string[] = []): string[] {
  out.push(dir);
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory() && !SKIP_DIRS.has(entry.name)) {
      folders(join(dir, entry.name), out);
    }
  }
  return out;
}

function checkFolder(layer: string, dir: string): void {
  const files = readdirSync(dir, { withFileTypes: true })
    .filter(entry => entry.isFile())
    .map(entry => entry.name);
  const stories = new Set(files.filter(name => STORY_FILE.test(name)).map(name => name.replace(STORY_FILE, '')));
  const components = new Set(
    files
      .filter(name => COMPONENT_FILE.test(name) && !STORY_FILE.test(name))
      .map(name => name.replace(COMPONENT_FILE, '').replace(LAYER_SUFFIX, '')),
  );

  for (const component of components) {
    if (!stories.has(component)) {
      problems.push(`${rel(join(dir, `${component}.tsx`))}: no \`${component}.stories.tsx\` next to the component`);
    }
  }
  for (const story of stories) {
    const path = join(dir, `${story}.stories.tsx`);
    if (!components.has(story)) {
      problems.push(`${rel(path)}: orphan story — no \`${story}.tsx\` (or its layers) in this folder`);
      continue;
    }
    checkStory(layer, path, story);
  }
}

function checkStory(layer: string, path: string, component: string): void {
  const text = readFileSync(path, 'utf8');
  const expected = `${pascal(layer)}/${pascal(component)}`;
  // Only the meta's own `title`: a fixture or an options object above `const meta` may carry one too.
  const metaText = text.slice(META.exec(text)?.index ?? 0);
  // … and only up to the next top-level `export`: a story's `args` may carry a `title` too.
  const metaEnd = EXPORT.exec(metaText.slice(1));
  const title = TITLE.exec(metaText.slice(0, metaEnd ? metaEnd.index + 1 : undefined))?.[1];
  if (title === undefined) {
    problems.push(`${rel(path)}: the meta has no \`title\` — expected \`title: '${expected}'\``);
  } else if (title !== `'${expected}'`) {
    problems.push(`${rel(path)}: \`title: ${title}\` — expected the literal \`'${expected}'\``);
  }

  checkJsDoc(path, text);

  if (layer === 'pages') {
    const exports = [...text.matchAll(STORY_EXPORT)].map(match => match[1] ?? '');
    for (const viewport of PAGE_VIEWPORTS) {
      if (!exports.some(name => name.endsWith(viewport))) {
        problems.push(`${rel(path)}: no \`*${viewport}\` story — pages render in every viewport`);
      }
    }
  }
}

function checkJsDoc(path: string, text: string): void {
  const lines = text.split(/\r?\n/);
  lines.forEach((line, index) => {
    const declaration = STORY_DECLARATION.exec(line);
    if (!declaration || declaration[1] === 'meta') {
      return;
    }
    // A long annotation wraps the helper call onto the next line.
    const value = declaration[2] || (lines.slice(index + 1).find(next => next.trim() !== '') ?? '').trim();
    if (VIEWPORT_HELPER.test(value)) {
      return;
    }
    // A directive line (`eslint-disable-next-line`) may sit between the JSDoc and the story.
    const end = lines.slice(0, index).findLastIndex(previous => !DIRECTIVE_OR_BLANK.test(previous));
    const start = lines.slice(0, end + 1).findLastIndex(previous => previous.trim().startsWith('/*'));
    const last = lines[end]?.trim() ?? '';
    // A trailing comment after code would send the opener search up to an earlier story's JSDoc.
    const isComment = /^\/?\*/.test(last) && last.endsWith('*/');
    const isJsDoc = isComment && lines[start]?.trim().startsWith('/**');
    if (!isJsDoc) {
      problems.push(`${rel(path)}:${index + 1}: story \`${declaration[1]}\` has no JSDoc — autodocs shows it`);
    }
  });
}

for (const { layer, dir } of uiSegments()) {
  for (const folder of folders(dir)) {
    checkFolder(layer, folder);
  }
}

if (problems.length > 0) {
  process.stderr.write(`Stories check failed:\n${problems.map(problem => `  ✘ ${problem}`).join('\n')}\n`);
  process.exit(1);
}
process.stdout.write(
  'Stories OK: a stories file next to every component, titles by FSD layer, pages in every viewport, JSDoc.\n',
);
