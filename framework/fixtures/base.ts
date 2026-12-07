import { test as playwrightTest, expect, Page } from '@playwright/test';
import { CleanupRegistry } from '@core/cleanup/cleanupRegistry';
import { ActionSettings, appSettings, PageLoadSettings } from '@core/config/env';
import { attachJson, attachText } from '@core/reporting/attachments';
import { DataFactory } from '@core/utils/dataFactory';
import { JsonUtils } from '@core/utils/jsonUtils';
import { Logger } from '@core/utils/logger';
import { createDbClient, DbClient } from '@db/dbClient';
import { PageLoadTracker } from '@ui/pageLoadTracker';
import { Ui } from '@ui/Ui';

interface BaseFixtures {
  log: Logger;
  data: typeof DataFactory;
  json: typeof JsonUtils;
  cleanup: CleanupRegistry;
  /** Connects only when a test asks for it. */
  db: DbClient;
  /** Option: a script's page-load overrides, e.g. test.use({ pageLoad: { timeoutMs: 60_000 } }). */
  pageLoad: Partial<PageLoadSettings>;
  /** Times page loads, waits for them to complete and reports them. */
  loads: PageLoadTracker;
  /** Option: a script's overrides for UI actions, e.g. test.use({ actions: { screenshot: true } }). */
  actions: Partial<ActionSettings>;
  /** Wraps page objects so every action and check is reported and validated. */
  ui: Ui;
  /** `ui` and `loads` for any browser page, e.g. a second user's. `label` marks its steps in the report. */
  uiFor: (page: Page, label?: string) => UiSession;
}

export interface UiSession {
  ui: Ui;
  loads: PageLoadTracker;
}

/**
 * Fixtures every application gets, with no knowledge of any site.
 * An app builds on this in apps/<name>/fixtures.ts:  `export const test = base.extend<...>(...)`.
 */
export const test = playwrightTest.extend<BaseFixtures>({
  // auto: runs for every test; attaches the full test log to the HTML report.
  log: [
    async ({}, use, testInfo) => {
      const lines: string[] = [];
      const unsubscribe = Logger.subscribe((l) => lines.push(l));
      const log = new Logger(testInfo.title);
      log.info('START');
      await use(log);
      log.info(`END (${testInfo.status})`);
      unsubscribe();
      await attachText(testInfo, 'test-log', lines.join('\n'));
    },
    { auto: true },
  ],

  data: async ({}, use) => use(DataFactory),
  json: async ({}, use) => use(JsonUtils),

  // Depends on `request` so cleanup runs BEFORE the HTTP context is disposed.
  cleanup: async ({ log, request }, use) => {
    void request;
    const registry = new CleanupRegistry(log);
    await use(registry);
    await registry.runAll();
  },

  db: async ({}, use, testInfo) => {
    const db = createDbClient(appSettings(testInfo.project.metadata.app).db);
    await db.connect();
    await use(db);
    await db.disconnect();
  },

  pageLoad: [{}, { option: true }],
  actions: [{}, { option: true }],

  uiFor: async ({ actions, pageLoad, log }, use, testInfo) => {
    const settings = appSettings(testInfo.project.metadata.app);
    const sessions = new Map<Page, UiSession>();

    await use((page, label) => {
      let session = sessions.get(page);
      if (!session) {
        session = {
          ui: new Ui(page, testInfo, { ...settings.actions, ...actions }, log, label),
          loads: new PageLoadTracker(page, testInfo, { ...settings.pageLoad, ...pageLoad }, log),
        };
        sessions.set(page, session);
      }
      return session;
    });

    // Teardown also runs after a failure, so the report shows the load that failed.
    const results = [...sessions.values()].flatMap((session) => session.loads.results);
    if (results.length) await attachJson(testInfo, 'load-times', results);
  },

  ui: async ({ page, uiFor }, use) => use(uiFor(page).ui),
  loads: async ({ page, uiFor }, use) => use(uiFor(page).loads),
});

export { expect };
