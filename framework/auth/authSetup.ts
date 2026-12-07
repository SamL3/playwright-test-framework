import { request } from '@playwright/test';
import { AppSettings, Credentials } from '@core/config/env';
import { Logger } from '@core/utils/logger';
import { AuthProvider } from './authProvider';
import { createTokenStore } from './tokenStore';

export interface AuthSetupOptions {
  /** Returns details for a new account, including a username. */
  randomAccount?: () => Credentials;
}

/**
 * Runs once before an app's tests (call it from apps/<name>/<name>.setup.ts).
 * For every role that has credentials it logs in through the app's AuthProvider
 * and saves the API token plus a browser session, so tests never log in again.
 *
 * If a login is rejected and the role has a username, the provider's register()
 * is used to create the account first (for disposable test sites).
 *
 * Fallback: if the "user" role has no credentials but API_TOKEN is set, that
 * static token is used instead.
 *
 * With `randomAccount`, a role that has nothing configured gets a new account:
 * only for disposable test sites.
 */
export async function runAuthSetup(provider: AuthProvider, settings: AppSettings, options: AuthSetupOptions = {}) {
  const log = new Logger(`AuthSetup:${provider.name}`);
  const sessions = createTokenStore(settings);
  sessions.clear();

  const ctx = await request.newContext();
  const save = (role: string, token: string) => sessions.save(role, token, provider.storageState?.(token));

  const loginOrRegister = async (role: string, creds: Credentials) => {
    try {
      return await provider.login(ctx, creds);
    } catch (loginError) {
      if (!provider.register || !creds.username) throw loginError;
      log.info(`Login rejected for role "${role}": creating the account`);
      await provider.register(ctx, creds);
      return provider.login(ctx, creds);
    }
  };

  try {
    for (const [role, configured] of Object.entries(settings.roles)) {
      let creds = configured;
      // Half-configured roles are left alone, so a mistake in .env is not papered over.
      const unconfigured = !configured.email && !configured.password && !(role === 'user' && settings.apiToken);
      if (unconfigured && options.randomAccount) {
        if (!provider.register) throw new Error(`${provider.name} cannot create accounts: it has no register()`);
        creds = options.randomAccount();
        log.info(`Creating a random account "${creds.username}" for role "${role}"`);
        await provider.register(ctx, creds);
        sessions.saveCredentials(role, creds);
      }
      if (!creds.email || !creds.password) continue;
      save(role, await loginOrRegister(role, creds));
      log.info(`Role "${role}" is logged in`);
    }
  } finally {
    await ctx.dispose();
  }

  if (!sessions.has('user') && settings.apiToken) {
    save('user', settings.apiToken);
    log.info('Using static API_TOKEN for role "user"');
  }

  if (!sessions.has('user')) {
    log.warn(
      'No credentials for role "user" (set USER_EMAIL/USER_PASSWORD or API_TOKEN): login-based tests will be skipped',
    );
  }
}
