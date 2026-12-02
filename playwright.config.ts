import { defineConfig, devices } from '@playwright/test';
import { config } from './framework/config/env';

/**
 * Projects:
 *   api            tests/api   no browser
 *   db             tests/db    no browser (skipped unless DB_* is configured)
 *   ui-<browser>   tests/ui    one project per browser
 * Run one with:  npx playwright test --project=api
 */
export default defineConfig({
  testDir: './tests',
  globalSetup: './framework/auth/globalSetup.ts', // obtains the API token once

  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,

  reporter: [
    ['list'],
    ['html', { open: 'never' }],
    ['junit', { outputFile: 'test-results/junit.xml' }], // for CI dashboards
  ],

  use: {
    baseURL: config.webBaseUrl,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },

  projects: [
    { name: 'api', testMatch: '**/tests/api/**/*.spec.ts' },
    { name: 'db', testMatch: '**/tests/db/**/*.spec.ts' },
    {
      name: 'ui-chromium',
      testMatch: '**/tests/ui/**/*.spec.ts',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'ui-firefox',
      testMatch: '**/tests/ui/**/*.spec.ts',
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'ui-webkit',
      testMatch: '**/tests/ui/**/*.spec.ts',
      use: { ...devices['Desktop Safari'] },
    },
  ],
});
