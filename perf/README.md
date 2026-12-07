# Performance and load testing

Two layers, for two different jobs.

|         | Playwright perf module                              | k6                                                       |
| ------- | --------------------------------------------------- | -------------------------------------------------------- |
| Where   | `framework/perf`, `apps/<name>/tests/perf`          | `apps/<name>/perf/k6`                                    |
| Scale   | up to ~10-50 users, one machine                     | hundreds+ users, ramps, soak, distributed                |
| Use for | concurrency bugs, small SLA gates in CI, web vitals | real load, capacity, stress                              |
| Run     | `npm run test:perf`                                 | `k6 run apps/conduit/perf/k6/tags.k6.js -e BASE_URL=...` |

## Safety

Only load test systems you own or have written permission to test.
`framework/perf/perfGuard.ts` blocks runs above `PERF_SAFE_MAX_USERS` / `PERF_SAFE_MAX_REQUESTS`
(defaults 10 users / 50 requests) unless the host is listed in `PERF_ALLOWED_HOSTS`.
The sample app in this repo is a public third-party demo: keep it to small smoke runs.

## Playwright module

```ts
const result = await runLoad(
  { name: 'GET /tags', targetUrl: ConduitConfig.apiBaseUrl, users: 5, iterations: 2, rampUpMs: 500 },
  async () => {
    /* one user action; throw to count a failure */
  },
);
expect(checkThresholds(result, { p95Ms: 3000, maxErrorRate: 0 })).toEqual([]);
```

`result` has p50/p90/p95/p99, average, max, error rate and requests per second.
`collectWebVitals(page)` returns TTFB / FCP / LCP / load timings for a real browser page.

## k6

Install from https://k6.io/docs/get-started/installation/ . A script's thresholds fail the run
(non-zero exit code) when the SLA is missed, so it can gate CI. Scripts are site-specific, so they live
with the app that owns them (`apps/<name>/perf/k6`).
