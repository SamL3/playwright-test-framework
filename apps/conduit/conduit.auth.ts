import { APIRequestContext } from '@playwright/test';
import { AuthProvider } from '@auth/authProvider';
import { createTokenStore } from '@auth/tokenStore';
import { ConduitConfig, conduitEnv } from '@conduit/conduit.config';

const { endpoints, auth } = ConduitConfig;
const url = (path: string) => `${ConduitConfig.apiBaseUrl}${path}`;

/** Saved Conduit logins, written by conduit.setup.ts and read by tests. */
export const conduitSessions = createTokenStore(conduitEnv);

/** How to sign in to Conduit: API login, optional sign-up, and the browser session format. */
export const conduitAuth: AuthProvider = {
  name: ConduitConfig.name,

  async login(request: APIRequestContext, { email, password }) {
    const response = await request.post(url(endpoints.login), { data: { user: { email, password } } });
    if (!response.ok()) throw new Error(`Login failed: ${response.status()} ${await response.text()}`);
    const body = await response.json();
    return `${auth.headerScheme} ${body.user.token}`;
  },

  async register(request: APIRequestContext, { username, email, password }) {
    const response = await request.post(url(endpoints.register), { data: { user: { username, email, password } } });
    if (!response.ok()) throw new Error(`Sign-up failed: ${response.status()} ${await response.text()}`);
  },

  /** The web app keeps the raw JWT in localStorage. */
  storageState(headerToken) {
    const jwt = headerToken.replace(new RegExp(`^${auth.headerScheme}\\s+`, 'i'), '');
    return {
      cookies: [],
      origins: [
        {
          origin: new URL(ConduitConfig.webBaseUrl).origin,
          localStorage: [{ name: auth.uiTokenKey, value: jwt }],
        },
      ],
    };
  },
};
