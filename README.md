# Playwright Test Framework

A reusable Playwright + TypeScript framework for API, UI and database testing. Tests contain only test logic; everything else (config, data, page objects, services, utilities) lives in separate, reusable modules.

## Features

- **Config per environment**: `environments/<name>.env` for settings, `.env` for secrets
- **Logging**: levelled, timestamped, secrets masked, attached to the HTML report
- **Random test data**: faker-based factories, reproducible with `DATA_SEED`
- **JSON helpers**: `get`, `pick`, `omit`, `filterBy`, `pluck`, `matches` ...
- **API client + service objects**: auth, logging and per-request report attachments
- **Auth setup**: log in once per run, reuse the token
- **Schema validation**: zod schemas with readable error output
- **Page objects**: locators kept out of tests
- **Database client**: pluggable adapter (PostgreSQL included)
- **Cleanup registry**: created data is removed even when a test fails
- **Wait / retry helpers** for eventually-consistent systems
- **CI**: GitHub Actions workflow, JUnit + HTML reports

## Structure

```
tests/                tests only
  api/  ui/  db/
test-data/            static test data (one file per area)
framework/
  config/             environment loading
  auth/               global setup + token store
  api/                ApiClient + services/
  pages/              page objects
  schemas/            zod response schemas
  db/                 database client
  cleanup/            cleanup registry
  reporting/          report attachments
  utils/              logger, dataFactory, jsonUtils, wait, schema
  fixtures/           test.extend wiring (import `test` from here)
environments/         dev.env, staging.env (non-secret)
```

## Getting started

```bash
npm ci
npx playwright install
cp .env.example .env      # then fill in API_TOKEN (or API_EMAIL / API_PASSWORD)
npm test
```

| Command | Runs |
|---|---|
| `npm test` | everything |
| `npm run test:api` | API tests |
| `npm run test:ui` | UI tests (chromium) |
| `npm run test:db` | DB tests (skipped unless `DB_*` is set) |
| `npm run typecheck` | TypeScript check |
| `npm run report` | open the HTML report |

Switch environment: `TEST_ENV=staging npm test`

## Writing a test

```ts
import { test, expect } from '../../framework/fixtures';
import { STATIC_ARTICLE } from '../../test-data/articles.data';

test('creates an article', async ({ articles, cleanup }) => {
  const created = await articles.createArticle(STATIC_ARTICLE);
  cleanup.add('delete article', () => articles.deleteArticle(created.slug));
  expect(created.title).toEqual(STATIC_ARTICLE.title);
});
```

Available fixtures: `log`, `data`, `json`, `cleanup`, `api`, `articles`, `db`, `homePage`.

## Database

Install a driver (`npm i -D pg @types/pg`) and set `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` in `.env`. To use another engine, implement the `DbClient` interface in `framework/db/dbClient.ts`.

## Secrets

Never commit `.env`. In CI, provide `API_TOKEN` (or `API_EMAIL` / `API_PASSWORD`) as repository secrets.
