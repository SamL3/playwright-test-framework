// k6 load test for GET /tags.   https://k6.io
//
// Run (ONLY against systems you own or have written permission to load test):
//   k6 run perf/k6/tags.js -e BASE_URL=https://your-api.example.com/api
//   k6 run perf/k6/tags.js -e BASE_URL=... -e VUS=50 -e DURATION=2m
//
// Thresholds make the run FAIL (non-zero exit code) when the SLA is missed,
// so it can gate a CI job exactly like a test.
import http from 'k6/http';
import { check, sleep } from 'k6';

const BASE_URL = __ENV.BASE_URL;
if (!BASE_URL) throw new Error('Set -e BASE_URL=<api base url>');

export const options = {
  stages: [
    { duration: __ENV.RAMP_UP || '20s', target: Number(__ENV.VUS || 10) }, // ramp up
    { duration: __ENV.DURATION || '1m', target: Number(__ENV.VUS || 10) }, // hold
    { duration: '10s', target: 0 }, // ramp down
  ],
  thresholds: {
    http_req_failed: ['rate<0.01'], // under 1% errors
    http_req_duration: ['p(95)<800'], // 95% of requests under 800 ms
    checks: ['rate>0.99'],
  },
};

export default function () {
  const res = http.get(`${BASE_URL}/tags`);
  check(res, {
    'status is 200': (r) => r.status === 200,
    'has tags': (r) => Array.isArray(r.json('tags')) && r.json('tags').length > 0,
  });
  sleep(1); // think time
}
