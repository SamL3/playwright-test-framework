import { request } from '@playwright/test';
import { config } from '../config/env';
import { Logger } from '../utils/logger';
import { TokenStore } from './tokenStore';

/**
 * Runs once before all tests: obtains the API token and saves it so every
 * test reuses it instead of logging in again.
 *  - API_EMAIL + API_PASSWORD set -> log in and save the fresh token
 *  - otherwise                    -> save the static API_TOKEN (if any)
 */
export default async function globalSetup() {
  const log = new Logger('AuthSetup');

  if (config.apiEmail && config.apiPassword) {
    const ctx = await request.newContext();
    try {
      const res = await ctx.post(`${config.apiBaseUrl}/users/login`, {
        data: { user: { email: config.apiEmail, password: config.apiPassword } },
      });
      if (!res.ok()) throw new Error(`Login failed: ${res.status()} ${await res.text()}`);
      const body = await res.json();
      TokenStore.save(`Token ${body.user.token}`);
      log.info('Logged in and saved token');
    } finally {
      await ctx.dispose();
    }
    return;
  }

  if (config.apiToken) {
    TokenStore.save(config.apiToken);
    log.info('Saved static API_TOKEN');
  } else {
    log.warn('No API_TOKEN or API_EMAIL/API_PASSWORD set: authenticated API tests will fail');
  }
}
