import fs from 'fs';
import path from 'path';
import { defineConfig, devices, Project } from '@playwright/test';
import type { AppConfig } from './framework/core/config/appConfig';
import { config } from './framework/core/config/env';

/**
 * This file is generic: every app in apps/ is loaded, so they can be tested side
 * by side in one run (narrow with TEST_APP=<name>,<name>). By convention each app has:
 *   apps/<app>/<app>.config.ts        values specific to that app (default export)
 *   apps/<app>/<app>.setup.ts         optional: logs the test accounts in once
 *   apps/<app>/tests/{api,ui,db,perf} the tests
 *
 * Projects, created only for the test folders an app actually has:
 *   <app>-setup          runs first for that app; if it fails, only that app's tests are held back
 *   <app>-api            tests/api    no browser
 *   <app>-db             tests/db     no browser (skipped unless DB_* is configured)
 *   <app>-perf           tests/perf   small concurrency checks, no browser
 *   <app>-ui-<browser>   tests/ui     one project per browser
 *
 * Select by app:      npx playwright test --project="conduit-*"
 * Select by area:     npx playwright test --project="*-api"
 * Separate runs at the same time: TEST_APP=<name>, which also separates the reports.
 * Select by tag:      npx playwright test --grep @smoke
 * Visual regression is opt-in:  VISUAL=true npx playwright test --grep @visual
 */
const browsers = {
  chromium: devices['Desktop Chrome'],
  firefox: devices['Desktop Firefox'],
  webkit: devices['Desktop Safari'],
  edge: devices['Desktop Edge'], // channel: 'msedge' – uses the Edge installed on the machine
};

function appProjects(app: string): Project[] {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const appConfig: AppConfig = require(`./apps/${app}/${app}.config`).default;
  const setupFile = `${app}.setup.ts`;
  const setup: Project[] = fs.existsSync(path.join(__dirname, 'apps', app, setupFile))
    ? [{ name: `${app}-setup`, testDir: path.join('apps', app), testMatch: setupFile, metadata: { app } }]
    : [];

  const project = (name: string, area: string, extra: Project = {}): Project[] => {
    const testDir = path.join('apps', app, 'tests', area);
    if (!fs.existsSync(path.join(__dirname, testDir))) return [];
    return [
      {
        ...extra,
        name: `${app}-${name}`,
        testDir,
        metadata: { app },
        dependencies: setup.map((s) => s.name!),
        use: { baseURL: appConfig.webBaseUrl, ...extra.use },
      },
    ];
  };

  return [
    ...setup,
    ...project('api', 'api'),
    ...project('db', 'db'),
     ...project('perf', 'perf', { fullyParallel: false }),
    ...Object.entries(browsers).flatMap(([browser, device]) => project(`ui-${browser}`, 'ui', { use: device })),
  ];
}

/** A run narrowed with TEST_APP writes to its own folders, so such runs can overlap. */
const runFolder = process.env.TEST_APP ? config.apps.join('+') : '';

export default defineConfig({
  outputDir: path.join('test-results', runFolder),

  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 2 : undefined,
  grepInvert: process.env.VISUAL ? undefined : /@visual/,

  reporter: [
    ['list'],
    ['html', { open: 'never', outputFolder: path.join('playwright-report', runFolder) }],
    ['junit', { outputFile: path.join('test-results', runFolder, 'junit.xml') }], // for CI dashboards
    ['allure-playwright', { resultsDir: path.join('allure-results', runFolder) }], // charts: see allure-report
  ],

  use: {
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },

  projects: config.apps.flatMap(appProjects),
});
