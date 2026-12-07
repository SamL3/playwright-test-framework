export interface WaitOptions {
  timeoutMs?: number;
  intervalMs?: number;
  message?: string;
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * Poll `condition` until it returns a truthy value, then return that value.
 * Use for eventually-consistent systems (API/DB changes that appear after a delay).
 * Exceptions thrown by the condition count as "not ready yet".
 */
export async function waitUntil<T>(
  condition: () => Promise<T | false | null | undefined> | T | false | null | undefined,
  { timeoutMs = 10_000, intervalMs = 500, message = 'condition' }: WaitOptions = {},
): Promise<T> {
  const deadline = Date.now() + timeoutMs;
  let lastError: unknown;

  while (Date.now() < deadline) {
    try {
      const value = await condition();
      if (value) return value;
    } catch (e) {
      lastError = e;
    }
    await sleep(intervalMs);
  }
  throw new Error(
    `Timed out after ${timeoutMs} ms waiting for ${message}` + (lastError ? ` (last error: ${lastError})` : ''),
  );
}

/** Retry an async action a few times with a delay; rethrows the last error. */
export async function retry<T>(action: () => Promise<T>, attempts = 3, delayMs = 500): Promise<T> {
  let lastError: unknown;
  for (let i = 1; i <= attempts; i++) {
    try {
      return await action();
    } catch (e) {
      lastError = e;
      if (i < attempts) await sleep(delayMs);
    }
  }
  throw lastError;
}
