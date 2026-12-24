// The public site is linted by the client's rules, as the kit is: one way to write components on both sites.

import eslintJs from '@eslint/js';
import { commentLengthConfigs } from '@set-forge/eslint-config';
import { defineConfig } from 'eslint/config';
import prettierConfig from 'eslint-config-prettier';
import tsEslint from 'typescript-eslint';

import languageOptions from '../client/linter/language-options';
import plugins from '../client/linter/plugins';
import curlyRule from '../client/linter/rules/curly-rule';
import importOrderRule from '../client/linter/rules/import-order-rule';
import { literalTextConfigs } from '../client/linter/rules/literal-text-rule';
import returnTypeRule, { jsxCallbackSelectors } from '../client/linter/rules/return-type-rule';
import sortImportsRule from '../client/linter/rules/sort-imports-rule';
import unusedVarsRule from '../client/linter/rules/unused-vars-rule';
import settings from '../client/linter/settings';

/** The app is another build behind the same address: the public site shares the kit with it, never its code. */
const appImports = {
  regex:
    '^(src/|@(app|pages|widgets|features|entities|shared)(/|$)|(\\.\\./)+client/|@tanstack/|zustand|react-i18next)',
  message: 'The public site takes what it shares with the app from `@set-forge/ui`.',
};

export default defineConfig(
  eslintJs.configs.recommended,
  tsEslint.configs.recommended,
  tsEslint.configs.strict,
  prettierConfig,
  {
    languageOptions,
    settings: { ...settings, 'import/resolver': { typescript: { alwaysTryTypes: true, project: '.' } } },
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
      '@typescript-eslint/no-restricted-imports': ['error', { patterns: [appImports] }],
    },
  },
  {
    // The one file that reads the app: its dictionaries, so the kit says the same on both sites
    files: ['src/texts/kit-texts.ts'],
    rules: { '@typescript-eslint/no-restricted-imports': 'off' },
  },
  ...literalTextConfigs(),
  ...commentLengthConfigs(),
);
