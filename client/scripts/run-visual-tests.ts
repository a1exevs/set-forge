// Runs the visual check (tests/visual) in the Playwright Docker image of the installed @playwright/test, so the
// screenshots render the same on every machine and in CI. Arguments go to `playwright test`
// (`--update-snapshots`, `--grep <story>`). Needs a built Storybook and a running Docker.

import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const clientDir = join(import.meta.dirname, '..');
const repoDir = join(clientDir, '..');

const packageJson = JSON.parse(readFileSync(join(clientDir, 'package.json'), 'utf8')) as {
  devDependencies: Record<string, string>;
};
const playwrightVersion = packageJson.devDependencies['@playwright/test'];
if (!playwrightVersion) {
  throw new Error('@playwright/test is not a devDependency of the client');
}

const result = spawnSync(
  'docker',
  [
    'run',
    '--rm',
    '--ipc=host',
    '-v',
    `${repoDir}:/repo`,
    '-w',
    '/repo/client',
    '-e',
    'CI',
    `mcr.microsoft.com/playwright:v${playwrightVersion}-noble`,
    'node',
    '/repo/node_modules/@playwright/test/cli.js',
    'test',
    '--config=tests/visual/config/config.ts',
    ...process.argv.slice(2),
  ],
  { stdio: 'inherit' },
);

process.exit(result.status ?? 1);
