// The kit is linted by the client's rules: components, hooks and texts are written the same way on both sides.

import eslintJs from '@eslint/js';
import { commentLengthConfigs } from '@set-forge/eslint-config';
import { defineConfig } from 'eslint/config';
import prettierConfig from 'eslint-config-prettier';
import storyBookPlugin from 'eslint-plugin-storybook';
import tsEslint from 'typescript-eslint';

import languageOptions from '../../client/linter/language-options';
import plugins from '../../client/linter/plugins';
import curlyRule from '../../client/linter/rules/curly-rule';
import importOrderRule from '../../client/linter/rules/import-order-rule';
import { literalTextConfigs } from '../../client/linter/rules/literal-text-rule';
import returnTypeRule, { jsxCallbackSelectors } from '../../client/linter/rules/return-type-rule';
import sortImportsRule from '../../client/linter/rules/sort-imports-rule';
import { uiLayerFiles, uiRule } from '../../client/linter/rules/ui-segment-rule';
import unusedVarsRule from '../../client/linter/rules/unused-vars-rule';
import settings from '../../client/linter/settings';

const TESTS_AND_STORIES = ['src/**/specs/**', 'src/**/*.stories.tsx'];
/** `ownTypes`: only a control exports the types of its contract; the types of a card are its domain's. */
const COMPONENT_DIRS = [
  { dir: 'src/controls', ownTypes: true },
  { dir: 'src/workout/*', ownTypes: false },
];

/** The kit knows no site: neither the app's code nor what only the app has — its router, stores and server state. */
const siteImports = {
  regex:
    '^(src/|@(app|pages|widgets|features|entities|shared)(/|$)|(\\.\\./)+client/|@tanstack/|zustand|react-i18next|next(/|$))',
  message:
    'The kit is shared by two sites — take the value as a prop; what needs a router or a store stays in the site.',
};

const ownIndexImports = {
  regex: '^(@set-forge/ui(/lib)?$|(\\.\\./)+index$|\\.{1,2}(/\\.\\.)*/?$)',
  message: 'Import the file you need, not the index of the kit — that is a cycle.',
};

const translateRuntime = {
  group: ['i18next'],
  allowTypeImports: true,
  message: 'Texts come from the site: take `t` as a prop (`Translate`), only its type is known here.',
};

const primitiveImports = {
  regex: '^(@headlessui/|sonner$)',
  message: 'A primitive is wrapped in `controls/` — take the control, or add one there first.',
};

export default defineConfig(
  eslintJs.configs.recommended,
  tsEslint.configs.recommended,
  tsEslint.configs.strict,
  ...storyBookPlugin.configs['flat/recommended'],
  prettierConfig,
  {
    languageOptions,
    settings: { ...settings, 'import/resolver': { typescript: { alwaysTryTypes: true, project: '../../client' } } },
    plugins,
    rules: {
      ...unusedVarsRule,
      ...importOrderRule,
      ...sortImportsRule,
      ...curlyRule,
      ...returnTypeRule,
      'no-console': 'error',
      'import/enforce-node-protocol-usage': ['error', 'always'],
    },
  },
  {
    files: ['**/*.tsx'],
    rules: { 'no-restricted-syntax': ['error', ...jsxCallbackSelectors] },
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    rules: {
      'eslint-plugin-tsdoc/syntax': 'error',
      'import/no-cycle': ['error', { ignoreExternal: true }],
      'import/no-self-import': 'error',
      '@typescript-eslint/consistent-type-definitions': ['error', 'type'],
    },
  },
  {
    // Stories and specs run in the client's harness, with its router for a component drawn as a link
    files: ['src/**/*.{ts,tsx}'],
    ignores: TESTS_AND_STORIES,
    rules: {
      '@typescript-eslint/no-restricted-imports': [
        'error',
        { patterns: [siteImports, ownIndexImports, translateRuntime] },
      ],
    },
  },
  {
    files: ['src/lib/**/*.{ts,tsx}', 'src/workout/**/*.{ts,tsx}'],
    ignores: TESTS_AND_STORIES,
    rules: {
      '@typescript-eslint/no-restricted-imports': [
        'error',
        { patterns: [siteImports, ownIndexImports, translateRuntime, primitiveImports] },
      ],
    },
  },
  {
    // The direction inside the kit: controls and lib know nothing about workouts, lib and the rules know no component
    files: ['src/lib/**/*.{ts,tsx}', 'src/controls/**/*.{ts,tsx}', 'src/workout/*.ts'],
    rules: {
      'import/no-restricted-paths': [
        'error',
        {
          zones: [
            { target: './src/lib/**/*', from: './src/controls/**/*', message: 'lib is below controls.' },
            { target: './src/lib/**/*', from: './src/workout/**/*', message: 'lib is below workout.' },
            { target: './src/controls/**/*', from: './src/workout/**/*', message: 'Controls know no domain.' },
            {
              // `**`: on Windows the plugin takes a single star after a separator for an escaped one
              target: './src/workout/**/*.ts',
              from: './src/workout/*/**/*',
              message: 'Types and rules are below the cards.',
            },
          ],
        },
      ],
    },
  },
  {
    // Domain entities (typescript-guidelines): the only place `interface` is allowed
    files: ['src/workout/*.ts'],
    rules: { '@typescript-eslint/consistent-type-definitions': 'off' },
  },
  ...COMPONENT_DIRS.flatMap(({ dir, ownTypes }) => [
    {
      files: [`${dir}/**/*.tsx`],
      ignores: [...TESTS_AND_STORIES, ...uiLayerFiles.logic, ...uiLayerFiles.data],
      rules: uiRule({ shared: ownTypes, kind: 'presentation' }),
    },
    ...(['logic', 'data'] as const).map(kind => ({
      files: uiLayerFiles[kind].map(pattern => `${dir}/${pattern}`),
      ignores: TESTS_AND_STORIES,
      rules: uiRule({ shared: ownTypes, kind }),
    })),
  ]),
  ...literalTextConfigs(),
  ...commentLengthConfigs(),
);
