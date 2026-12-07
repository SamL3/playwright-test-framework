import { BrowserContext } from '@playwright/test';
import { appSettings, RoleName } from '@core/config/env';
import { attachJson } from '@core/reporting/attachments';
import { DataFactory } from '@core/utils/dataFactory';
import { test as base, expect } from '@fixtures/base';
import { ApiChecks, apiChecks } from '@conduit/checks/api/apiChecks';
import { ArticleJourneys } from '@conduit/checks/ui/articleJourneys';
import { HomeJourneys } from '@conduit/checks/ui/homeJourneys';
import { LoginJourneys } from '@conduit/checks/ui/loginJourneys';
import { QualityJourneys } from '@conduit/checks/ui/qualityJourneys';
import { ConduitApi } from '@conduit/api/conduitApi';
import { ArticlesApi } from '@conduit/api/services/articlesApi';
import { CommentsApi } from '@conduit/api/services/commentsApi';
import { ProfilesApi } from '@conduit/api/services/profilesApi';
import { TagsApi } from '@conduit/api/services/tagsApi';
import { UsersApi } from '@conduit/api/services/usersApi';
import { conduitSessions } from '@conduit/conduit.auth';
import { ConduitConfig } from '@conduit/conduit.config';
import { ConduitDataFactory } from '@conduit/test-data/conduit.dataFactory';
import { ConduitApp } from '@conduit/ui/conduitApp';

export type Role = RoleName | 'anonymous';

interface ConduitFixtures {
  /** Generic generators plus Conduit objects: data.string(), data.article() */
  data: typeof DataFactory & typeof ConduitDataFactory;

  // ---- API ----
  /** Session for any role: apiAs('second').articles.createArticle(...) */
  apiAs: (role: Role) => ConduitApi;
  /** Shortcuts bound to the default "user" role. */
  session: ConduitApi;
  tags: TagsApi;
  articles: ArticlesApi;
  comments: CommentsApi;
  users: UsersApi;
  profiles: ProfilesApi;
  /** No Authorization header at all. */
  anon: ConduitApi;

  /** One-line scenarios without a browser: check.article.isCreated(article) */
  check: ApiChecks;

  // ---- Web UI ----
  /** App bound to the default (logged-out) browser page. */
  app: ConduitApp;
  /** New browser context already logged in as `role`. Closed automatically. */
  appAs: (role: Role) => Promise<ConduitApp>;
  /** One-line scenarios in the browser: journey.home.filtersByTag('Git') */
  journey: {
    home: HomeJourneys;
    login: LoginJourneys;
    article: ArticleJourneys;
    quality: QualityJourneys;
  };
}

/**
 * The fixtures Conduit tests import: `import { test, expect } from '@conduit/fixtures'`.
 * Built on the generic framework fixtures (log, data, json, cleanup, db).
 */
export const test = base.extend<ConduitFixtures>({
  data: async ({}, use) => use({ ...DataFactory, ...ConduitDataFactory }),

  // ---- API ----
  apiAs: async ({ request, log }, use, testInfo) => {
    void log;
    const cache = new Map<string, ConduitApi>();
    await use((role) => {
      if (!cache.has(role)) {
        cache.set(
          role,
          new ConduitApi(request, {
            token: role === 'anonymous' ? '' : conduitSessions.read(role),
            onExchange: (ex) =>
              attachJson(
                testInfo,
                `[${role}] ${ex.method} ${ex.url.replace(ConduitConfig.apiBaseUrl, '')} -> ${ex.status}`,
                ex,
              ),
          }),
        );
      }
      return cache.get(role)!;
    });
  },

  session: async ({ apiAs }, use) => use(apiAs('user')),
  anon: async ({ apiAs }, use) => use(apiAs('anonymous')),
  tags: async ({ session }, use) => use(session.tags),
  articles: async ({ session }, use) => use(session.articles),
  comments: async ({ session }, use) => use(session.comments),
  users: async ({ session }, use) => use(session.users),
  profiles: async ({ session }, use) => use(session.profiles),

  check: async ({ apiAs, cleanup }, use) => use(apiChecks(apiAs, cleanup)),

  // ---- Web UI ----
  app: async ({ page, uiFor }, use) => {
    const { ui, loads } = uiFor(page);
    await use(new ConduitApp(ui, loads));
  },

  appAs: async ({ browser, uiFor }, use, testInfo) => {
    const contexts: BrowserContext[] = [];
    const { viewport, userAgent, deviceScaleFactor, isMobile, hasTouch, locale } = testInfo.project.use;

    await use(async (role) => {
      const context = await browser.newContext({
        baseURL: ConduitConfig.webBaseUrl,
        viewport,
        userAgent,
        deviceScaleFactor,
        isMobile,
        hasTouch,
        locale,
        storageState: role === 'anonymous' ? undefined : conduitSessions.storageState(role),
      });
      contexts.push(context);
      const { ui, loads } = uiFor(await context.newPage(), role);
      return new ConduitApp(ui, loads);
    });

    for (const c of contexts) await c.close();
  },

  journey: async ({ app, appAs, anon, articles, check }, use) =>
    use({
      home: new HomeJourneys(app),
      login: new LoginJourneys(app, appAs, anon),
      article: new ArticleJourneys(appAs, articles, check.article),
      quality: new QualityJourneys(app),
    }),
});

// ---- Skip rules. Each is decided when the test runs, after the setup has logged accounts in. ----

const skipUnless = (available: () => boolean, reason: string) => test.skip(() => !available(), reason);

/** For API tests: the roles must have a token. */
export const needsAccount = (...roles: RoleName[]) =>
  skipUnless(() => roles.every((role) => conduitSessions.has(role)), `Needs an account for: ${roles.join(', ')}`);

/** For browser tests: the roles must have a saved browser session. */
export const needsSession = (...roles: RoleName[]) =>
  skipUnless(
    () => roles.every((role) => Boolean(conduitSessions.storageState(role))),
    `Needs a logged-in browser session for: ${roles.join(', ')}`,
  );

/** For tests that type an email and password. */
export const needsPassword = (role: RoleName = 'user') =>
  skipUnless(() => Boolean(conduitSessions.credentials(role).email), `Needs an email and password for: ${role}`);

export const needsDatabase = () =>
  skipUnless(() => appSettings('conduit').db.enabled, 'Database not configured (set DB_* in .env)');

export { expect };
