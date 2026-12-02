import { test as base, expect } from '@playwright/test';
import { ApiClient } from '../api/apiClient';
import { ArticlesApi } from '../api/services/articlesApi';
import { TokenStore } from '../auth/tokenStore';
import { CleanupRegistry } from '../cleanup/cleanupRegistry';
import { createDbClient, DbClient } from '../db/dbClient';
import { HomePage } from '../pages/HomePage';
import { attachJson, attachText } from '../reporting/attachments';
import { DataFactory } from '../utils/dataFactory';
import { JsonUtils } from '../utils/jsonUtils';
import { Logger } from '../utils/logger';

interface Fixtures {
  // Utilities
  log: Logger;
  data: typeof DataFactory;
  json: typeof JsonUtils;
  cleanup: CleanupRegistry;
  // API
  api: ApiClient;
  articles: ArticlesApi;
  // Database
  db: DbClient;
  // UI page objects
  homePage: HomePage;
}

/**
 * Import `test` and `expect` from here instead of '@playwright/test'.
 * Each fixture is created on demand and cleaned up automatically.
 */
export const test = base.extend<Fixtures>({
  // ---- Utilities ----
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

  // Depends on `api` so cleanup runs BEFORE the API connection is disposed.
  cleanup: async ({ log, api }, use) => {
    void api;
    const registry = new CleanupRegistry(log);
    await use(registry);
    await registry.runAll();
  },

  // ---- API ----
  api: async ({ request, log }, use, testInfo) => {
    void log;
    const client = new ApiClient(request, {
      token: TokenStore.read(),
      onExchange: (ex) => attachJson(testInfo, `${ex.method} ${ex.url.split('/api')[1] ?? ex.url} -> ${ex.status}`, ex),
    });
    await use(client);
  },

  articles: async ({ api }, use) => use(new ArticlesApi(api)),

  // ---- Database (connects only when a test asks for `db`) ----
  db: async ({}, use) => {
    const db = createDbClient();
    await db.connect();
    await use(db);
    await db.disconnect();
  },

  // ---- UI ----
  homePage: async ({ page }, use) => use(new HomePage(page)),
});

export { expect };
