# Playwright Test Framework

A modular Playwright + TypeScript framework for **web (UI)**, **API**, **database** and light **performance / concurrency** testing.

It is split in two halves:

- `framework/` is **generic**. It knows nothing about any website and can be reused for any application.
- `apps/<name>/` holds everything **specific to one site**: its URLs, endpoints, labels, pages, services, data and tests. A site-specific file or folder always carries the site's name.

The included sample app is **Conduit**, a public demo site (web: conduit.bondaracademy.com, API: conduit-api.bondaracademy.com). All of its site-specific values are in one file: [apps/conduit/conduit.config.ts](apps/conduit/conduit.config.ts).

## Features

| Area                  | What you get                                                                                                                                       |
| --------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Web (UI)**    | components -> pages -> flows -> `app` facade; multi-role logged-in sessions; network mocking; accessibility (axe); visual regression; web vitals |
| **API**         | client with auth, logging and report attachments; one service class per API area; zod schema (contract) checks; multi-user sessions                |
| **Hybrid**      | create data by API, verify in the UI (and the reverse)                                                                                             |
| **Performance** | concurrent virtual users with p50/p95/p99 and thresholds, a safety guard, k6 scripts for real load                                                 |
| **Core**        | per-app, per-environment config, logger (secrets masked), random data (seedable), JSON helpers, wait/retry, cleanup registry                       |
| **Quality**     | ESLint (enforces the generic/site boundary), Prettier, pre-commit hook, CODEOWNERS, PR template, GitHub Actions with sharding                      |

## Structure

```text
framework/                generic
  core/                   config, logger, random values, JSON helpers, wait, schema, cleanup, reporting
  api/                    ApiClient, BaseService
  ui/                     BasePage, BaseComponent
  perf/                   load runner, metrics, perfGuard, webVitals
  db/                     DbClient + Postgres adapter
  auth/                   AuthProvider interface, global auth setup, session store
  fixtures/               base fixtures (log, data, json, cleanup, db)
apps/conduit/             everything specific to the Conduit site
  conduit.config.ts       ALL Conduit values: URLs, endpoints, paths, UI labels, auth scheme
  conduit.auth.ts         how Conduit logs in / signs up
  conduit.setup.ts        logs the test accounts in once
  fixtures.ts             Conduit fixtures (apiAs, app, appAs, articles ...)
  api/  ui/  test-data/   services + schemas, components + pages + flows, static data
  tests/                  api/  ui/  db/  perf/   (tests only)
  perf/k6/                k6 load scripts
environments/             shared.<env>.env and <app>.<env>.env (non-secret settings)
docs/                     ARCHITECTURE.md (rules, decisions, how to add an app)
```

Read [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for the dependency rules and design decisions.

## Setup on a new machine

### Requirements

| Need                                    | Required for                         | Notes                             |
| --------------------------------------- | ------------------------------------ | --------------------------------- |
| Git                                     | cloning, commit hooks                |                                   |
| Node.js 22.18 or newer (24 recommended) | everything, including container runs | Allure sets this minimum          |
| Network access to the sites under test  | everything                           | Conduit demo site and wwposts.com |
| Podman or Docker                        | container runs only                  | Windows also needs WSL 2          |
| Microsoft Edge                          | Edge tests only                      | `npx playwright install msedge` |

### Install

```bash
git clone https://github.com/SamL3/playwright-test-framework.git
cd playwright-test-framework
bash scripts/setup.sh
```

On Windows, run it in **Git Bash** (installed with Git). In PowerShell, plain `bash` may start WSL instead.

[scripts/setup.sh](scripts/setup.sh) checks Git and Node.js, installs the packages and the pre-commit hook, installs the browsers (on Linux with their system libraries) and creates `.env`. It is safe to run again. Git, Node.js and Podman or Docker are not installed for you.

| Option          | Effect                                                  |
| --------------- | ------------------------------------------------------- |
| `--container` | prepare Podman or Docker instead of installing browsers |
| `--edge`      | also install Microsoft Edge (direct runs only)          |
| `--smoke`     | finish by running the smoke tests                       |
| `--help`      | list the options                                        |

| Command                                       | What it does                    |
| --------------------------------------------- | ------------------------------- |
| `bash scripts/setup.sh --smoke`             | direct runs, then check them    |
| `bash scripts/setup.sh --container --smoke` | container runs, then check them |

With `--container`, `--smoke` deletes earlier results, like every container run.

### Credentials (optional)

The setup script creates `.env` from `.env.example` and never overwrites an existing one. Add account details there if you need them. `.env` is not in the repository, so each machine has its own. Never commit it.

Without credentials, public tests run and login-based tests **skip** with a reason. The exception is Conduit in `dev`: it is a disposable demo site, so each run creates random accounts (`CONDUIT_RANDOM_ACCOUNTS=false` turns that off).

## Running tests

### In a container

`npm run container` does the whole cycle in one command, through [scripts/run-container.mjs](scripts/run-container.mjs):

1. **Finds the engine:** Podman, otherwise Docker. A stopped Podman machine is started.
2. **Builds the image** `pw-tests` from the [Dockerfile](Dockerfile), so code changes are always included. Unchanged layers are reused. If the build fails, it stops and keeps your old results.
3. **Deletes previous results:** `allure-results/`, `allure-report/`, `playwright-report/`, `test-results/` and `logs/`.
4. **Runs the tests** in a new container, which is removed afterwards. Results are written to the folders above on your machine.
5. **Creates the Allure report** and opens it, also when tests fail. Press `Ctrl+C` to close it.

The command ends with the test run's exit code, so a pipeline fails when tests fail.

#### Command format

```text
npm run container -- [--smoke | <script>] [Playwright options]
```

| Part               | Meaning                                                                                  |
| ------------------ | ---------------------------------------------------------------------------------------- |
| `--`             | tells npm to pass what follows to the script. Required whenever you add anything         |
| nothing            | runs `test:all`: every project on Chromium, Firefox, WebKit and Edge                   |
| `--smoke`        | runs `test:smoke`: tests tagged `@smoke`, API and Chromium only                      |
| `<script>`       | a test script from `package.json`, such as `test:api`. Not together with `--smoke` |
| Playwright options | passed on to `playwright test`                                                         |

#### Useful Playwright options

| Option                        | Effect                                                                                     |
| ----------------------------- | ------------------------------------------------------------------------------------------ |
| `--project="<pattern>"`     | only these projects, named `<app>-<area>` or `<app>-ui-<browser>`. `*` is a wildcard |
| `--grep "<pattern>"`        | only tests whose title or tag matches. `a\|b` means a or b                                |
| `--grep-invert "<pattern>"` | leave out tests that match                                                                 |
| `--workers=<n>`             | how many tests run at once (default in the container: 2)                                   |
| `--retries=<n>`             | retries for a failed test (default in the container: 2)                                    |
| `--repeat-each=<n>`         | run every test n times, to find unstable tests                                             |
| `--max-failures=<n>`        | stop after n failures                                                                      |
| `--trace=on`                | record a trace for every test, not only on the first retry                                 |

#### Examples

| Command                                                              | Runs                                 |
| -------------------------------------------------------------------- | ------------------------------------ |
| `npm run container`                                                | everything                           |
| `npm run container -- --smoke`                                     | smoke tests                          |
| `npm run container -- test:api`                                    | API tests                            |
| `npm run container -- test:ui`                                     | UI tests on Chromium                 |
| `npm run container -- --project="*-ui-firefox"`                    | UI tests on Firefox                  |
| `npm run container -- --project="conduit-*"`                       | everything for one app               |
| `npm run container -- --grep "@contract\|@security"`                | tests with either tag                |
| `npm run container -- --grep-invert "@perf"`                       | everything except performance checks |
| `npm run container -- test:all apps/conduit/tests/ui/home.spec.ts` | one file, in every browser           |
| `npm run container -- test:ui --retries=0 --max-failures=1`        | stop at the first failure            |
| `npm run container -- test:ui --repeat-each=5 --retries=0`         | look for unstable UI tests           |
| `npm run container -- test:api --workers=1`                        | API tests one at a time              |
| `npm run container -- --smoke --trace=on`                          | smoke tests with full traces         |

#### Things to watch

- **`--project` with a script that already selects projects adds to the selection.** `test:api --project="conduit-*"` runs all Conduit tests, not only its API tests. Use `--project="conduit-api"` on its own instead.
- **`--grep` with `--smoke` replaces the smoke filter**, so tests without `@smoke` run too.
- **A file path must follow a script name**, as in the example above. On its own it is read as a script name.
- **Options that need a screen**, such as `--ui`, `--headed` and `--debug`, are for direct runs only.
- **`--update-snapshots` is lost** when the container exits, because only the result folders are shared.

#### Environment variables

Set these before the command. They are passed into the container.

| Variable             | Effect                                    |
| -------------------- | ----------------------------------------- |
| `TEST_ENV`         | `dev` (default) or `staging`          |
| `TEST_APP`         | load only these apps, such as `conduit` |
| `VISUAL=true`      | include `@visual` tests                 |
| `NO_OPEN=true`     | create the report without opening it      |
| `CONTAINER_ENGINE` | force `docker` or `podman`            |

| PowerShell command                                                       | What it does                              |
| ------------------------------------------------------------------------ | ----------------------------------------- |
| `$env:TEST_APP='WWPosts'; npm run container`                           | all tests of one app                      |
| `$env:TEST_ENV='staging'; npm run container -- --smoke`                | smoke tests against staging               |
| `Remove-Item Env:TEST_APP, Env:TEST_ENV -ErrorAction SilentlyContinue` | clear them: they stay set in the terminal |

In Bash, put the variable in front of the command: `TEST_APP=WWPosts npm run container`.

With `TEST_APP` set, reports are written one folder down. The Allure report still opens; for the Playwright report use `npx playwright show-report playwright-report/WWPosts`.

#### Other behavior

- `.env` is mounted read-only at run time. It is never built into the image.
- `CI=true` is set inside the image, which also rejects `test.only`.
- In a pipeline (`CI` or `TF_BUILD` set) the report is not opened. Publish the result folders as artifacts.

### Directly on the machine

| Command                                             | Runs                                              |
| --------------------------------------------------- | ------------------------------------------------- |
| `npm test`                                        | API + DB + UI (Chromium)                          |
| `npm run test:all`                                | every project: Chromium, Firefox, WebKit and Edge |
| `npm run test:api`                                | API tests                                         |
| `npm run test:ui`                                 | UI tests (Chromium)                               |
| `npm run test:db`                                 | database tests                                    |
| `npm run test:smoke`                              | tests tagged `@smoke`                           |
| `npm run test:perf`                               | small concurrency checks                          |
| `npm run test:visual`                             | visual regression (opt-in)                        |
| `npm run typecheck` / `lint` / `format:check` | quality checks                                    |

### Narrowing a run

| Command                                                     | What it does                                 |
| ----------------------------------------------------------- | -------------------------------------------- |
| `npx playwright test --project="conduit-*"`               | one app                                      |
| `npx playwright test --project="*-ui-firefox"`            | one browser: chromium, firefox, webkit, edge |
| `npx playwright test --grep "@api" --grep-invert "@perf"` | by tag                                       |
| `npx playwright test apps/conduit/tests/ui/home.spec.ts`  | one file                                     |
| `npx playwright test --ui`                                | interactive UI Mode                          |
| `npx playwright test --headed`                            | show the browser                             |
| `npx playwright test --debug`                             | step through                                 |

### Settings for one run

| Variable        | Effect                                                                              |
| --------------- | ----------------------------------------------------------------------------------- |
| `TEST_ENV`    | which `environments/*.<env>.env` files are read: `dev` (default) or `staging` |
| `TEST_APP`    | load only these apps, for example `conduit,WWPosts`                               |
| `VISUAL=true` | include `@visual` tests                                                           |

| Shell      | Command                               | Note                         |
| ---------- | ------------------------------------- | ---------------------------- |
| Bash       | `TEST_ENV=staging npm test`         | applies to this command only |
| PowerShell | `$env:TEST_ENV='staging'; npm test` | stays set in the terminal    |
| PowerShell | `Remove-Item Env:TEST_ENV`          | removes it                   |

The same variables work with `npm run container`.

### Visual regression

Baseline images depend on the operating system and none are committed yet, so the first run fails while creating them.

| Command                                       | What it does                                        |
| --------------------------------------------- | --------------------------------------------------- |
| `npm run test:visual -- --update-snapshots` | create or refresh baselines, then review the images |
| `npm run test:visual`                       | compare                                             |

## Viewing results

| Report                                       | How to open                                         |
| -------------------------------------------- | --------------------------------------------------- |
| Playwright HTML: errors, screenshots, traces | `npm run report`                                  |
| Allure: charts                               | see below (`npm run container` does this for you) |
| JUnit XML for CI dashboards                  | `test-results/junit.xml`                          |

```bash
npx allure generate allure-results -o allure-report
npx allure open allure-report
```

For direct runs, delete `allure-results/` first, otherwise results of earlier runs are mixed in. With `TEST_APP` set, results are written one folder down, such as `allure-results/conduit/`.

## Multiple apps

Every folder in `apps/` is loaded, so one run tests them side by side. Projects are named `<app>-<area>`, such as `conduit-api` or `WWPosts-ui-chromium`.

| Command                                           | What it does         |
| ------------------------------------------------- | -------------------- |
| `npx playwright test --project="conduit-*"`     | one app              |
| `npx playwright test --project="*-ui-chromium"` | one area, every app  |
| `TEST_APP=conduit,WWPosts npm test`             | load only these apps |

Failures stay contained. A failing test never stops the others. If an app's login (`<app>-setup`) fails, that app's tests are reported as "did not run" and the other apps carry on.

To start separate runs at the same time, for example from two terminals, narrow each with `TEST_APP`. Each then writes to its own `test-results/<app>/` and `playwright-report/<app>/`.

In VS Code, tick the projects you want in the Testing view's Playwright panel.

### Shared and per-app settings

For a variable `X` of app `conduit`, the first value found wins:

| Order | Where                                 | Applies to |
| ----- | ------------------------------------- | ---------- |
| 1     | `CONDUIT_X` in environment/`.env` | this app   |
| 2     | `X` in environment/`.env`         | every app  |
| 3     | `environments/conduit.<env>.env`    | this app   |
| 4     | `environments/shared.<env>.env`     | every app  |

Logging and `PERF_*` settings belong to the whole run: set them without a prefix, in the environment, `.env` or the shared file.

## Writing tests

```ts
import { test, expect } from '@conduit/fixtures'; // the app's fixtures, never '@playwright/test'
import { STATIC_ARTICLE } from '@conduit/test-data/articles.data'; // data lives in test-data/

test('article created by API shows in the UI', { tag: ['@hybrid', '@ui'] }, async ({ appAs, articles, cleanup }) => {
  const article = await articles.createArticle(STATIC_ARTICLE);
  cleanup.add('delete article', () => articles.deleteArticle(article.slug));

  const app = await appAs('user'); // browser already logged in
  await app.loadArticle(article.slug);
  await app.article.heading.expectExactText(article.title);
});
```

Conduit's tests go one step further: each body is a single call, and the steps behind it live in `apps/conduit/checks/`.

```ts
test('a new article is saved exactly as written', { tag: '@api' }, async ({ check }) => {
  await check.article.isCreated(STATIC_ARTICLE);
});
test('can be filtered by tag', { tag: '@ui' }, async ({ journey }) => {
  await journey.home.filtersByTag('Git');
});
```

Fixtures: `log`, `data`, `json`, `cleanup`, `db` (generic) and `apiAs(role)`, `session`, `anon`, `tags`, `articles`, `comments`, `users`, `profiles`, `app`, `appAs(role)` (Conduit).

## Roles and multi-user tests

Accounts are roles (`user`, `second`) configured with environment variables. The app's setup project logs each configured role in once and saves its API token and browser session. If a login is rejected and `USER_USERNAME` is set, the account is created first, which suits disposable test sites. With `RANDOM_ACCOUNTS=true`, a role with nothing configured gets a new random account on each run. Use `apiAs('second')` and `appAs('second')` to act as another user, even side by side in one test.

## Adding another site

Create `apps/<name>/` following `apps/conduit/` (config, auth provider, optional setup, fixtures, tests), and add an alias. It is picked up automatically; `playwright.config.ts` needs no change. See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Performance and load

`framework/perf` is for concurrency checks and small SLA gates. For real load use k6. **Only load test systems you own or have written permission to test**; `PerfGuard` caps runs against any host not listed in `PERF_ALLOWED_HOSTS`. See [perf/README.md](perf/README.md).

## Database

Install a driver (`npm i -D pg @types/pg`) and set `DB_*` in `.env`. DB tests skip when `DB_NAME` is empty. For another engine, implement `DbClient` in `framework/db/dbClient.ts`.

## Secrets

Never commit `.env`. In CI provide `USER_USERNAME`, `USER_EMAIL`, `USER_PASSWORD` (and optionally `SECOND_*` / `API_TOKEN`) as repository secrets.

## License

MIT
