import dotenv from 'dotenv';
import path from 'path';

const root = path.resolve(__dirname, '../..');

// Precedence (highest first): real environment variables > .env (secrets) > environments/<TEST_ENV>.env
// dotenv never overrides a variable that is already set, so load order = priority order.
dotenv.config({ path: path.join(root, '.env'), quiet: true });
const targetEnv = process.env.TEST_ENV ?? 'dev';
dotenv.config({ path: path.join(root, 'environments', `${targetEnv}.env`), quiet: true });

/**
 * Single source of truth for all settings. Switch environments with
 *   TEST_ENV=staging npx playwright test
 */
export const config = {
  env: targetEnv,

  // API
  apiBaseUrl: process.env.API_BASE_URL ?? 'https://conduit-api.bondaracademy.com/api',
  apiToken: process.env.API_TOKEN ?? '',       // full header value, e.g. "Token eyJ..."
  apiEmail: process.env.API_EMAIL ?? '',       // optional: log in instead of using a static token
  apiPassword: process.env.API_PASSWORD ?? '',

  // UI
  webBaseUrl: process.env.WEB_BASE_URL ?? 'https://playwright.dev',

  // Logging: debug | info | warn | error | silent
  logLevel: process.env.LOG_LEVEL ?? 'info',
  logToFile: (process.env.LOG_TO_FILE ?? 'true') === 'true',
  logDir: process.env.LOG_DIR ?? 'logs',

  // Auth state written by global setup
  authFile: path.join(root, 'playwright', '.auth', 'api-token.json'),

  // Database (optional)
  db: {
    host: process.env.DB_HOST ?? 'localhost',
    port: Number(process.env.DB_PORT ?? 5432),
    user: process.env.DB_USER ?? '',
    password: process.env.DB_PASSWORD ?? '',
    database: process.env.DB_NAME ?? '',
    get enabled() { return Boolean(this.database); },
  },
};

export type Config = typeof config;
