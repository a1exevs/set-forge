import { defineConfig, devices } from '@playwright/test';
import { resolve } from 'node:path';

import { rootDir } from 'tests/common/paths';
import { isCI } from 'tests/e2e/helpers/ci-helpers';
import { STORYBOOK_ORIGIN } from 'tests/visual/helpers/storybook-server';

/**
 * Visual check: every story of the built Storybook against its two references — the image in `__screenshots__`
 * and the accessibility tree in `__accessibility__`.
 * Runs in the Playwright Docker image (scripts/run-visual-tests.ts), so the rendering is the same locally and in CI.
 */
export default defineConfig({
  testMatch: '**/*.spec.visual.ts',
  testDir: resolve(rootDir, 'tests', 'visual', 'tests'),
  snapshotPathTemplate: '{testDir}/../__accessibility__/{arg}{ext}',
  outputDir: resolve(rootDir, 'test-results', 'visual'),
  globalSetup: resolve(rootDir, 'tests', 'visual', 'helpers', 'storybook-server.ts'),
  fullyParallel: true,
  forbidOnly: isCI(),
  // A rendering that differs between two runs is the defect this check exists to catch, never a retry.
  retries: 0,
  reporter: [['list'], ['html', { outputFolder: resolve(rootDir, 'playwright-report', 'visual'), open: 'never' }]],
  timeout: 30_000,
  expect: {
    toHaveScreenshot: {
      animations: 'disabled',
      caret: 'hide',
      maxDiffPixels: 0,
      pathTemplate: '{testDir}/../__screenshots__/{arg}{ext}',
    },
  },
  use: {
    ...devices['Desktop Chrome'],
    baseURL: STORYBOOK_ORIGIN,
    deviceScaleFactor: 1,
  },
});
