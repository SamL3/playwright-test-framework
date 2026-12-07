export interface LoadResult {
  name: string;
  users: number;
  iterations: number;
  totalRequests: number;
  failures: number;
  errorRate: number; // 0..1
  durationMs: number;
  rps: number;
  minMs: number;
  avgMs: number;
  p50Ms: number;
  p90Ms: number;
  p95Ms: number;
  p99Ms: number;
  maxMs: number;
  sampleErrors: string[];
}

export interface Thresholds {
  p95Ms?: number;
  p99Ms?: number;
  avgMs?: number;
  maxErrorRate?: number; // 0..1
  minRps?: number;
}

/** Nearest-rank percentile of an ascending-sorted array. */
export function percentile(sorted: number[], p: number): number {
  if (sorted.length === 0) return 0;
  const rank = Math.ceil((p / 100) * sorted.length);
  return sorted[Math.min(sorted.length, Math.max(1, rank)) - 1];
}

export function summarize(
  name: string,
  users: number,
  iterations: number,
  durationsMs: number[],
  errors: string[],
  wallMs: number,
): LoadResult {
  const sorted = [...durationsMs].sort((a, b) => a - b);
  const total = durationsMs.length + errors.length;
  const round = (n: number) => Math.round(n * 100) / 100;
  return {
    name,
    users,
    iterations,
    totalRequests: total,
    failures: errors.length,
    errorRate: total === 0 ? 0 : errors.length / total,
    durationMs: wallMs,
    rps: wallMs === 0 ? 0 : round((total / wallMs) * 1000),
    minMs: sorted[0] ?? 0,
    avgMs: sorted.length ? round(sorted.reduce((a, b) => a + b, 0) / sorted.length) : 0,
    p50Ms: percentile(sorted, 50),
    p90Ms: percentile(sorted, 90),
    p95Ms: percentile(sorted, 95),
    p99Ms: percentile(sorted, 99),
    maxMs: sorted[sorted.length - 1] ?? 0,
    sampleErrors: errors.slice(0, 5),
  };
}

/** Returns a list of human-readable violations. Empty list = all thresholds met. */
export function checkThresholds(result: LoadResult, t: Thresholds): string[] {
  const out: string[] = [];
  if (t.p95Ms !== undefined && result.p95Ms > t.p95Ms) out.push(`p95 ${result.p95Ms} ms > ${t.p95Ms} ms`);
  if (t.p99Ms !== undefined && result.p99Ms > t.p99Ms) out.push(`p99 ${result.p99Ms} ms > ${t.p99Ms} ms`);
  if (t.avgMs !== undefined && result.avgMs > t.avgMs) out.push(`avg ${result.avgMs} ms > ${t.avgMs} ms`);
  if (t.maxErrorRate !== undefined && result.errorRate > t.maxErrorRate) {
    out.push(`error rate ${(result.errorRate * 100).toFixed(1)}% > ${(t.maxErrorRate * 100).toFixed(1)}%`);
  }
  if (t.minRps !== undefined && result.rps < t.minRps) out.push(`throughput ${result.rps} rps < ${t.minRps} rps`);
  return out;
}
