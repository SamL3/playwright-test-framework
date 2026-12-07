import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';

const root = path.resolve(__dirname, '../../..');
const targetEnv = process.env.TEST_ENV ?? 'dev';

// .env (secrets) is merged into process.env; real environment variables win.
dotenv.config({ path: path.join(root, '.env'), quiet: true });

type Vars = Record<string, string | undefined>;

/** Non-secret settings file, read without touching process.env so apps cannot leak into each other. */
function readEnvFile(name: string): Vars {
  const file = path.join(root, 'environments', `${name}.${targetEnv}.env`);
  return fs.existsSync(file) ? dotenv.parse(fs.readFileSync(file)) : {};
}

/** Settings every application shares in this environment. */
const shared = readEnvFile('shared');

/** First non-empty value wins. */
const firstSet = (...values: (string | undefined)[]) => values.find((v) => v !== undefined && v !== '');

const globalVar = (name: string) => firstSet(process.env[name], shared[name]);

/**
 * Which applications are loaded. Every app lives in apps/<name>/.
 * All of them by default; narrow with TEST_APP=<name> or TEST_APP=<name>,<name>.
 */
function selectApps(): string[] {
  const appsDir = path.join(root, 'apps');
  const all = fs.existsSync(appsDir)
    ? fs
        .readdirSync(appsDir, { withFileTypes: true })
        .filter((e) => e.isDirectory())
        .map((e) => e.name)
    : [];
  const wanted = (process.env.TEST_APP ?? '')
    .split(',')
    .map((n) => n.trim())
    .filter(Boolean);
  const unknown = wanted.filter((n) => !all.includes(n));
  if (unknown.length || !all.length) {
    throw new Error(`Unknown TEST_APP "${unknown.join(', ')}". Folders in apps/: ${all.join(', ') || '(none)'}`);
  }
  return wanted.length ? wanted : all;
}

/** A test account. Empty email means "not configured". */
export interface Credentials {
  email: string;
  password: string;
  /** Only needed by apps that can create the account when it does not exist yet. */
  username?: string;
}

/** How a "complete page load" is judged. See framework/ui/pageLoadTracker.ts. */
export interface PageLoadSettings {
  /** The longest a page may take to finish loading before the test fails. */
  timeoutMs: number;
  /** Fixed pause after a page has loaded. Not counted in the load time. */
  settleMs: number;
  /** Elements matching this must be gone. */
  busySelector: string;
  /** Visible text matching this must be gone. */
  loadingText: RegExp;
}

/** Framework defaults, used when neither the environment nor the script says otherwise. */
export const PAGE_LOAD_DEFAULTS: Readonly<PageLoadSettings> = {
  timeoutMs: 30_000,
  settleMs: 0,
  busySelector: '[aria-busy="true"]',
  loadingText: /^\s*Loading/,
};

/** How every wrapped UI action and check behaves. See framework/ui/UiElement.ts. */
export interface ActionSettings {
  /** The longest one action or check may take, including its validations. */
  timeoutMs: number;
  /** Confirm the result of an action (checked, filled, selected). */
  verify: boolean;
  /** Attach a screenshot to the report after each action. */
  screenshot: boolean;
}

export const ACTION_DEFAULTS: Readonly<ActionSettings> = {
  timeoutMs: 10_000,
  verify: true,
  screenshot: false,
};

/**
 * Settings for one application. Lookup order for a variable X of app "shop"
 * (first non-empty value wins):
 *   1. SHOP_X   environment variable or .env    (this app only)
 *   2. X        environment variable or .env    (every app)
 *   3. X        environments/shop.<env>.env     (this app only)
 *   4. X        environments/shared.<env>.env   (every app)
 */
export function appSettings(app: string) {
  const prefix = app.toUpperCase().replace(/[^A-Z0-9]/g, '_');
  const own = readEnvFile(app);
  const get = (name: string) => firstSet(process.env[`${prefix}_${name}`], process.env[name], own[name], shared[name]);
  const text = (name: string) => get(name) ?? '';
  const account = (role: string): Credentials => ({
    username: text(`${role}_USERNAME`),
    email: text(`${role}_EMAIL`),
    password: text(`${role}_PASSWORD`),
  });

  const millis = (name: string, fallback: number, min: number) => {
    const raw = get(name);
    if (raw === undefined) return fallback;
    const value = Number(raw);
    if (!Number.isFinite(value) || value < min) throw new Error(`${name} must be a number >= ${min}, got "${raw}"`);
    return value;
  };

  const flag = (name: string, fallback: boolean) => {
    const raw = get(name);
    if (raw === undefined) return fallback;
    if (raw !== 'true' && raw !== 'false') throw new Error(`${name} must be true or false, got "${raw}"`);
    return raw === 'true';
  };

  return {
    app,
    get,

    // ---- UI actions: ACTION_TIMEOUT_MS, ACTION_VERIFY, ACTION_SCREENSHOT ----
    actions: {
      timeoutMs: millis('ACTION_TIMEOUT_MS', ACTION_DEFAULTS.timeoutMs, 1),
      verify: flag('ACTION_VERIFY', ACTION_DEFAULTS.verify),
      screenshot: flag('ACTION_SCREENSHOT', ACTION_DEFAULTS.screenshot),
    } as ActionSettings,

    // ---- Page loads: PAGE_LOAD_TIMEOUT_MS, PAGE_LOAD_WAIT_MS ----
    pageLoad: {
      ...PAGE_LOAD_DEFAULTS,
      timeoutMs: millis('PAGE_LOAD_TIMEOUT_MS', PAGE_LOAD_DEFAULTS.timeoutMs, 1),
      settleMs: millis('PAGE_LOAD_WAIT_MS', PAGE_LOAD_DEFAULTS.settleMs, 0),
    } as PageLoadSettings,

    /** Optional static API token (full header value) used when no role credentials are set. */
    apiToken: text('API_TOKEN'),

    // ---- Roles: named test accounts. Add more by extending this object. ----
    roles: {
      user: account('USER'),
      second: account('SECOND'),
    },

    // ---- Saved auth state (written by the app's setup) ----
    authDir: path.join(root, 'playwright', '.auth', app),

    // ---- Database (optional) ----
    db: {
      host: get('DB_HOST') ?? 'localhost',
      port: Number(get('DB_PORT') ?? 5432),
      user: text('DB_USER'),
      password: text('DB_PASSWORD'),
      database: text('DB_NAME'),
      get enabled() {
        return Boolean(this.database);
      },
    },
  };
}

export type AppSettings = ReturnType<typeof appSettings>;
export type DbSettings = AppSettings['db'];
export type RoleName = keyof AppSettings['roles'];

/** Settings of the run as a whole, not of any one application. */
export const config = {
  apps: selectApps(),
  env: targetEnv,
  root,

  // ---- Logging: debug | info | warn | error | silent ----
  logLevel: globalVar('LOG_LEVEL') ?? 'info',
  logToFile: (globalVar('LOG_TO_FILE') ?? 'true') === 'true',
  logDir: globalVar('LOG_DIR') ?? 'logs',

  // ---- Performance / load safety ----
  perf: {
    /** Hosts you own or have permission to load-test (comma separated). Empty = only small smoke runs. */
    allowedHosts: (globalVar('PERF_ALLOWED_HOSTS') ?? '')
      .split(',')
      .map((h) => h.trim())
      .filter(Boolean),
    /** Max virtual users allowed against hosts that are NOT in allowedHosts. */
    safeMaxUsers: Number(globalVar('PERF_SAFE_MAX_USERS') ?? 10),
    /** Max total requests allowed against hosts that are NOT in allowedHosts. */
    safeMaxRequests: Number(globalVar('PERF_SAFE_MAX_REQUESTS') ?? 50),
  },
};

export type Config = typeof config;
