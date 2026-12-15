/** @jest-config-loader ts-node */
import type { Config } from 'jest';
import { resolve } from 'node:path';

import {
  COVERAGE_DIR_NAME,
  MAIN_MODULES_MAP,
  MOCK_FILES_MODULES_MAP,
  MOCK_STYLES_MODULES_MAP,
  PATH_ALIASES_MAP,
  SNAPSHOT_TESTS_COVERAGE_DIR_NAME,
  SNAPSHOT_TESTS_POSTFIX,
  TESTS_DIR_NAME,
} from '../../common/consts';
import { rootDir } from '../../common/paths';

const setupTestsEnvPath = resolve(rootDir, 'tests', 'common', 'setup-tests-env.ts');
const setupTestingLibraryPath = resolve(rootDir, 'tests', 'common', 'setup-testing-library.ts');
const jsdomEnvironmentPath = resolve(rootDir, 'tests', 'common', 'jsdom-environment.ts');

// A day outside the recap window (workout-session/recap-window): no snow or recap banner, the same output any day
const SNAPSHOT_DAY = new Date(2026, 5, 1, 12, 0);

const config: Config = {
  moduleFileExtensions: ['js', 'jsx', 'json', 'ts', 'tsx'],
  rootDir,
  testRegex: `.*/${TESTS_DIR_NAME}/.*.${SNAPSHOT_TESTS_POSTFIX}.[jt]sx?$`,
  testEnvironment: jsdomEnvironmentPath,
  transformIgnorePatterns: ['/node_modules/(?!(@wavesurfer/react|wavesurfer.js)/)'],
  setupFiles: [setupTestsEnvPath],
  setupFilesAfterEnv: [setupTestingLibraryPath],
  // Only the clock is fixed; timers stay real, so async rendering runs as without fakes
  fakeTimers: {
    enableGlobally: true,
    now: SNAPSHOT_DAY.getTime(),
    doNotFake: [
      'hrtime',
      'nextTick',
      'performance',
      'queueMicrotask',
      'requestAnimationFrame',
      'cancelAnimationFrame',
      'requestIdleCallback',
      'cancelIdleCallback',
      'setImmediate',
      'clearImmediate',
      'setInterval',
      'clearInterval',
      'setTimeout',
      'clearTimeout',
    ],
  },
  transform: {
    '^.+\\.[jt]sx?$': ['ts-jest', { tsconfig: 'tsconfig.spec.json' }],
  },
  collectCoverageFrom: ['**/*.(j|t)sx'],
  coverageDirectory: `${COVERAGE_DIR_NAME}/${SNAPSHOT_TESTS_COVERAGE_DIR_NAME}`,
  moduleNameMapper: {
    // seroval@1.6+ is ESM-only (breaks Jest CJS). Pin 1.5.6 under client/ and map to its CJS builds.
    '^seroval$': '<rootDir>/node_modules/seroval/dist/cjs/production/index.cjs',
    '^seroval-plugins/web$': '<rootDir>/node_modules/seroval-plugins/dist/cjs/production/web.cjs',
    '^seroval-plugins$': '<rootDir>/node_modules/seroval-plugins/dist/cjs/production/web.cjs',
    ...PATH_ALIASES_MAP,
    ...MOCK_STYLES_MODULES_MAP,
    ...MOCK_FILES_MODULES_MAP,
    ...MAIN_MODULES_MAP,
  },
};

export default config;
