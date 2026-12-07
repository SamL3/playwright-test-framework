import fs from 'fs';
import path from 'path';
import { AppSettings, Credentials, RoleName } from '@core/config/env';
import { StorageState } from './authProvider';

/**
 * Persists one app's per-role sessions between the app's setup and its tests:
 *  - <role>.token.json  API Authorization header value
 *  - <role>.state.json  Playwright storageState (browser already logged in), when the app provides one
 *  - <role>.account.json  the account, when the setup generated a random one
 */
export function createTokenStore({ authDir, apiToken, roles }: AppSettings) {
  const tokenFile = (role: string) => path.join(authDir, `${role}.token.json`);
  const stateFile = (role: string) => path.join(authDir, `${role}.state.json`);
  const accountFile = (role: string) => path.join(authDir, `${role}.account.json`);
  const read = (role: RoleName | string = 'user'): string => {
    try {
      return JSON.parse(fs.readFileSync(tokenFile(role), 'utf-8')).token ?? '';
    } catch {
      return role === 'user' ? apiToken : '';
    }
  };

  return {
    /** Remove sessions from a previous run so removed credentials don't linger. */
    clear() {
      fs.rmSync(authDir, { recursive: true, force: true });
      fs.mkdirSync(authDir, { recursive: true });
    },

    /** @param headerToken full Authorization header value */
    save(role: string, headerToken: string, state?: StorageState) {
      fs.mkdirSync(authDir, { recursive: true });
      fs.writeFileSync(tokenFile(role), JSON.stringify({ token: headerToken }), 'utf-8');
      if (state) fs.writeFileSync(stateFile(role), JSON.stringify(state), 'utf-8');
    },

    saveCredentials(role: string, credentials: Credentials) {
      fs.mkdirSync(authDir, { recursive: true });
      fs.writeFileSync(accountFile(role), JSON.stringify(credentials), 'utf-8');
    },

    /** The role's configured account, else the generated one. Empty email means there is none. */
    credentials(role: RoleName = 'user'): Credentials {
      if (roles[role].email) return roles[role];
      try {
        return JSON.parse(fs.readFileSync(accountFile(role), 'utf-8'));
      } catch {
        return roles[role];
      }
    },

    /** API header value for a role. The default role also falls back to the static API_TOKEN. */
    read,

    has(role: RoleName | string = 'user'): boolean {
      return Boolean(read(role));
    },

    /** Path of the saved browser session, or undefined when the role has none. */
    storageState(role: RoleName | string = 'user'): string | undefined {
      return fs.existsSync(stateFile(role)) ? stateFile(role) : undefined;
    },
  };
}

export type TokenStore = ReturnType<typeof createTokenStore>;
