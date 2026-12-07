import js from '@eslint/js';
import { defineConfig } from 'eslint/config';
import playwright from 'eslint-plugin-playwright';
import tseslint from 'typescript-eslint';

/** Lower layers must not reach up into higher ones (see docs/ARCHITECTURE.md). */
const layer = (message, ...groups) => ({
  'no-restricted-imports': ['error', { patterns: [{ group: groups, message }] }],
});

/** Generic framework code must never know about a specific application. */
const APPS = ['@conduit/*', '@wwposts/*'];

export default defineConfig([
  {
    ignores: [
      'node_modules/**',
      'playwright-report/**',
      'allure-results/**',
      'allure-report/**',
      'test-results/**',
      'logs/**',
      'playwright/.auth/**',
      '**/perf/k6/**',
    ],
  },

  js.configs.recommended,
  tseslint.configs.recommended,
  {
    rules: {
      // API/JSON bodies are dynamic; schemas (zod) are the real contract. Warn, don't block.
      '@typescript-eslint/no-explicit-any': 'warn',
    },
  },
  {
    // Playwright fixtures must destructure their arguments even when none are used.
    files: ['framework/fixtures/**/*.ts', 'apps/*/fixtures.ts'],
    rules: { 'no-empty-pattern': 'off' },
  },

  // ---- Tests (any app) ----
  {
    files: ['apps/*/tests/**/*.ts'],
    extends: [playwright.configs['flat/recommended']],
    rules: {
      'playwright/no-skipped-test': 'off', // conditional skips are used for optional credentials
      'playwright/expect-expect': 'off', // assertions live in page objects and helpers too
      'playwright/no-conditional-in-test': 'off',
      'no-empty-pattern': 'off', // fixtures that are only needed for their side effects
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@playwright/test'],
              message: "Import `test` and `expect` from the app's fixtures (e.g. '@conduit/fixtures').",
            },
            {
              group: ['@*/ui/pages/*', '@*/ui/components/*', '@*/ui/flows/*'],
              message: 'Reach pages and flows through the `app` fixture.',
            },
            {
              group: ['@api/apiClient', '@api/baseService', '@conduit/api/services/*', '@conduit/api/conduitApi'],
              message: 'Use the API fixtures (articles, tags, anon, apiAs ...).',
            },
            { group: ['@db/*'], message: 'Use the `db` fixture.' },
          ],
        },
      ],
    },
  },

  {
    // UI tests may not bypass the UI wrapper.
    files: ['apps/*/tests/ui/**/*.ts'],
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector: 'CallExpression[callee.property.name=/^(locator|getBy\\w+|goto|waitForTimeout)$/]',
          message: 'Use app.loadPage() and the page objects, so the step is reported and validated.',
        },
      ],
    },
  },

  // ---- Layer rules: the generic framework ----
  {
    files: ['framework/**/*.ts'],
    rules: layer('framework code is generic: it must not import from an app (apps/<name>).', ...APPS),
  },
  {
    files: ['framework/core/**/*.ts'],
    rules: layer(
      'core is the lowest layer: it must not import api/ui/db/perf/auth/fixtures or an app.',
      '@api/*',
      '@ui/*',
      '@db/*',
      '@perf/*',
      '@auth/*',
      '@fixtures/*',
      ...APPS,
    ),
  },
  {
    files: ['framework/api/**/*.ts', 'framework/ui/**/*.ts', 'framework/perf/**/*.ts'],
    rules: layer(
      'api / ui / perf are independent: they must not import each other, db, fixtures or an app.',
      '@api/*',
      '@ui/*',
      '@perf/*',
      '@db/*',
      '@fixtures/*',
      ...APPS,
    ),
  },
]);
