# Architecture

## Two halves: generic framework, per-site apps

```
framework/        GENERIC. Knows nothing about any website. Reusable for any application.
apps/<name>/      SITE-SPECIFIC. Everything that only makes sense for one application.
```

The rule that keeps them apart is enforced by ESLint: **code in `framework/` may never import from `apps/`**.
Anything that mentions a site's URLs, endpoints, labels, selectors, page structure or data lives in that site's folder,
and the folder name says which site (`apps/conduit/`).

### Generic framework

```
framework/core      config, logger, random values, JSON helpers, wait/retry, schema check, cleanup, reporting
framework/api       ApiClient (HTTP, auth header, logging) and BaseService
framework/ui        BasePage and BaseComponent
framework/perf      load runner, metrics, safety guard, web vitals
framework/db        DbClient interface + adapter
framework/auth      AuthProvider interface, global auth setup, token/session store
framework/fixtures  base fixtures every app gets: log, data, json, cleanup, db
```

### One application (example: `apps/conduit/`)

```
conduit.config.ts       ALL Conduit-specific values: URLs, endpoint paths, page paths, UI labels, auth scheme
conduit.auth.ts         how Conduit logs in / signs up / builds a browser session (an AuthProvider)
conduit.setup.ts        runs the generic auth setup with that provider
fixtures.ts             Conduit fixtures built on the generic ones: apiAs, app, appAs, articles, tags ...
api/                    services/ (one class per API area), schemas/ (zod contracts), conduitApi.ts
ui/                     components/ -> pages/ -> flows/ -> conduitApp.ts
checks/                 one-call scenarios in plain English: api/ (check.*) and ui/ (journey.*)
test-data/              static data (one file per area) + conduit.dataFactory.ts (random Conduit objects)
tests/                  api/  ui/  db/  perf/   (tests only)
perf/k6/                k6 load scripts for this app
```

Path aliases (`tsconfig.json`): `@core/*`, `@api/*`, `@ui/*`, `@db/*`, `@auth/*`, `@perf/*`, `@fixtures/*` for the framework;
`@conduit/*` for the Conduit app.

### Dependency rules (enforced)

| From                          | May import                                                                                   | Must not import                                         |
| ----------------------------- | -------------------------------------------------------------------------------------------- | ------------------------------------------------------- |
| tests                         | the app's fixtures, the app's test-data and config, `@core/*`, `@perf/*`, `@auth/tokenStore` | `@playwright/test`, page objects, services, db directly |
| app code                      | the framework, its own folder                                                                | other apps                                              |
| `framework/*`                 | framework only                                                                               | any app (`@conduit/*`)                                  |
| `framework/core`              | nothing else in the framework                                                                | api, ui, db, perf, auth, fixtures                       |
| `framework/api`, `ui`, `perf` | `core`                                                                                       | each other, db, fixtures                                |

## What goes where

| It is...                                                                 | Put it in                                                   |
| ------------------------------------------------------------------------ | ----------------------------------------------------------- |
| a URL, endpoint path, page path, visible label, auth header scheme       | `apps/<name>/<name>.config.ts`                              |
| an expected value or scenario data (a known tag, a bad login, page size) | `apps/<name>/test-data/`                                    |
| a selector                                                               | the component or page that owns it, under `apps/<name>/ui/` |
| a rule for how requests are made (retries, logging, headers)             | `framework/api`                                             |
| anything that would work unchanged for another website                   | `framework/`                                                |

## Web (UI)

- **Components** (`apps/<name>/ui/components`): reusable widgets. A selector change is fixed once.
- **Pages** (`ui/pages`): one class per screen, composed from components. Paths and labels come from the app config.
- **Flows** (`ui/flows`): multi-step journeys (login, publish an article).
- **App** (`ui/<name>App.ts`): facade giving a test `app.home`, `app.login`, `app.flows.article ...` for one browser page.
- Add a screen: a new page class, exposed in the app facade. Nothing else changes.

### Page loads

The `loads` fixture times a navigation, waits until the page is complete (the page's own `ready` check, the `load`
event, nothing marked busy, no "Loading" text) and reports it: a log line, a `load time` annotation and a `load-times`
attachment. Each load also extends the test timeout by its own allowance.

Settings, later ones winning: `PAGE_LOAD_DEFAULTS` in `framework/core/config/env.ts`; `PAGE_LOAD_TIMEOUT_MS` and
`PAGE_LOAD_WAIT_MS` (same lookup order as any variable); `test.use({ pageLoad: {...} })` in a script; the last argument
of `loads.measure()` for one page.

### Actions and page loads read as sentences

```ts
await app.loadPage('trails');
await home.fullScreenSwitch.check();
await form.country.select('Canada', { timeoutMs: 20_000 });
```

- `ui.element('Name', locator)` returns a `UiElement`. Each action or check is a named report step and a log line,
  waits for the object to be usable and verifies the result. Page objects expose these, not raw locators.
- `uiFor(page, label)` gives another browser page (a second user) the same wrapper.
- `BaseApp.loadPage(name)` navigates, checks the address and content, waits for a complete load and reports the time.
- Action settings, later ones winning: `ACTION_DEFAULTS`; `ACTION_*` variables; `test.use({ actions: {...} })`;
  the options argument of one call.

## API

- `ApiClient` (generic): base URL, auth header, logging, report attachments.
- **Services** (`apps/<name>/api/services`): one class per API area, extending `BaseService`; endpoints come from the app config.
- `ConduitApi`: every service bound to one user. `apiAs('second')` gives another user, `anon` gives none.
- **Schemas** (`api/schemas`): zod contracts, checked with `expectSchema` (generic).

## Sessions and roles

`appSettings(app).roles` (generic) lists each app's named accounts: `user`, `second`. The app's setup project logs each configured role in once through the
app's `AuthProvider` and saves the API token and a browser session. If a login is rejected and the role has a username,
the provider can create the account first (useful for disposable test sites). Tests ask for a role:
`apiAs('second')`, `appAs('user')`. Missing credentials make dependent tests skip, not fail. An app on a disposable site may instead generate random
accounts (`RANDOM_ACCOUNTS=true`); tests read whichever account is in use with `<app>Sessions.credentials(role)`.

## Hybrid and multi-user tests

Create data through the API (fast, stable), verify in the UI; or act in the UI and verify through the API.
Two roles at once: `const a = await appAs('user'); const b = await appAs('second');`.

## Adding another application

1. Create `apps/<name>/` with `<name>.config.ts` (default export satisfying `AppConfig`), `<name>.auth.ts`, `<name>.setup.ts` (only if it logs in), `fixtures.ts`, `tests/`.
2. Add an alias `@<name>/*` in `tsconfig.json` and the `@<name>/*` pattern in `eslint.config.mjs`.
3. Add `environments/<name>.<env>.env`.
4. Read settings with `appSettings('<name>')` (never `process.env` directly, so apps cannot pick up each other's values).
5. Run it: `npx playwright test --project="<name>-*"`.

`playwright.config.ts` needs no change: it finds the app's config, setup and tests by convention.

## Load and performance

- Playwright module: concurrent virtual users, p50/p95/p99, error rate, thresholds. Small scale only.
- `PerfGuard` blocks large runs against hosts not listed in `PERF_ALLOWED_HOSTS`.
- k6 (`apps/<name>/perf/k6`) for real load. See `perf/README.md`.

## Test selection

Tags: `@smoke`, `@regression`, `@api`, `@ui`, `@contract`, `@security`, `@hybrid`, `@multiuser`, `@mock`, `@a11y`, `@perf`, `@visual`.
`npx playwright test --grep @smoke`. `@visual` is opt-in (`npm run test:visual`).

## Decisions

### ADR-001: Generic framework plus per-site apps, with lint-enforced boundaries

**Context.** Several sites and teams should share one framework without leaking site details into it.
**Decision.** `framework/` is generic; each site is a folder under `apps/`. ESLint forbids `framework/` importing an app.
Site values live in one file per site (`<name>.config.ts`).
**Consequences.** A new site is a new folder. Folders can later become npm workspace packages without changing the dependency direction.

### ADR-002: Fixtures are the only entry point for tests

**Decision.** Tests import `test`/`expect` from the app's fixtures and never construct pages or services themselves.
**Consequences.** Setup/teardown, logging and report attachments are guaranteed; swapping an implementation touches one file.

### ADR-003: Credentials are optional, tests skip without them

**Decision.** Public tests always run; tests needing a login skip with a clear reason when no credentials are configured.
**Consequences.** A fresh clone is green out of the box; CI must provide secrets to run the full suite.

### ADR-004: Static data lives in the app's `test-data/`, generators build on `core/utils/dataFactory`

**Decision.** Fixed expectations are data files; random values come from the factory (seed with `DATA_SEED`).
