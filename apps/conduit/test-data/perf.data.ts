/** Performance / concurrency settings. Keep user counts small against hosts you don't own. */
export const PerfData = {
  tagsConcurrency: {
    users: 5,
    iterations: 2,
    rampUpMs: 500,
    thresholds: { p95Ms: 3000, maxErrorRate: 0 },
  },
  concurrentCreate: {
    users: 3,
  },
  /** A run far above the safe limit: used to prove the guard blocks it (no traffic is sent). */
  blockedRun: { users: 500, iterations: 100 },
  /** Generous browser timings, as regression guards rather than exact benchmarks. */
  webVitals: {
    maxTtfbMs: 3000,
    maxLoadMs: 15000,
  },
};
