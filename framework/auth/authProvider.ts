import { APIRequestContext } from '@playwright/test';
import { Credentials } from '@core/config/env';

/** Playwright storageState (a browser session that is already logged in). */
export interface StorageState {
  cookies: unknown[];
  origins: { origin: string; localStorage: { name: string; value: string }[] }[];
}

/**
 * How one application logs users in. The framework runs the same setup for every
 * app; each app supplies its own provider (apps/<name>/<name>.auth.ts).
 */
export interface AuthProvider {
  /** Used in logs. */
  name: string;

  /** Log in and return the full Authorization header value. Throw if the login is rejected. */
  login(request: APIRequestContext, credentials: Credentials): Promise<string>;

  /**
   * Optional. Create the account. Called when a login is rejected and the credentials
   * include a username, so a disposable test site can start from nothing.
   */
  register?(request: APIRequestContext, credentials: Credentials): Promise<void>;

  /** Optional. Build the browser session for a token so UI tests start logged in. */
  storageState?(headerToken: string): StorageState;
}
