import { Logger } from '@core/utils/logger';
import { LoadResult, summarize } from './metrics';
import { PerfGuard } from './perfGuard';

export interface VirtualUserContext {
  userId: number; // 1..users
  iteration: number; // 1..iterations
}

export type Scenario = (ctx: VirtualUserContext) => Promise<void>;

export interface LoadOptions {
  name: string;
  /** Used only for the safety check (which host are we hitting?). */
  targetUrl: string;
  users: number;
  iterations: number;
  /** Spread user start times over this period (ms). 0 = everyone starts together. */
  rampUpMs?: number;
  /** Pause between a user's iterations (ms). */
  thinkTimeMs?: number;
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * Runs `scenario` for N concurrent virtual users and returns latency/error metrics.
 * Good for concurrency checks and small performance gates. For real load
 * (hundreds+ of users, soak, distributed) use k6 - see /perf.
 */
export async function runLoad(options: LoadOptions, scenario: Scenario): Promise<LoadResult> {
  const { name, targetUrl, users, iterations, rampUpMs = 0, thinkTimeMs = 0 } = options;
  PerfGuard.assertAllowed(targetUrl, users, users * iterations);

  const log = new Logger(`Load:${name}`);
  log.info(`Start: ${users} users x ${iterations} iterations (ramp-up ${rampUpMs} ms)`);

  const durations: number[] = [];
  const errors: string[] = [];
  const started = Date.now();

  const runUser = async (userId: number) => {
    await sleep(users > 1 ? (rampUpMs * (userId - 1)) / (users - 1) : 0);
    for (let iteration = 1; iteration <= iterations; iteration++) {
      const t0 = Date.now();
      try {
        await scenario({ userId, iteration });
        durations.push(Date.now() - t0);
      } catch (e) {
        errors.push(`user ${userId} #${iteration}: ${String(e).split('\n')[0]}`);
      }
      if (thinkTimeMs && iteration < iterations) await sleep(thinkTimeMs);
    }
  };

  await Promise.all(Array.from({ length: users }, (_, i) => runUser(i + 1)));

  const result = summarize(name, users, iterations, durations, errors, Date.now() - started);
  log.info('Done', result);
  return result;
}
