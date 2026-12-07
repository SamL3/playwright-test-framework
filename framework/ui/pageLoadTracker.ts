import { expect, Page, TestInfo } from '@playwright/test';
import { PageLoadSettings } from '@core/config/env';
import { Logger } from '@core/utils/logger';

export interface PageLoadResult {
  name: string;
  ms: number;
  loaded: boolean;
  timeoutMs: number;
  settleMs: number;
}

/** Page-specific proof that the destination has rendered; give its assertions this timeout. */
export type ReadyCheck = (options: { timeout: number }) => Promise<unknown>;

/** Times navigations, waits for each page to load completely and records the result in the report. */
export class PageLoadTracker {
  readonly results: PageLoadResult[] = [];

  constructor(
    private readonly page: Page,
    private readonly testInfo: TestInfo,
    private readonly settings: PageLoadSettings,
    private readonly log: Logger,
  ) {}

  /**
   * Runs `action` (a goto or a click) and waits until the page it leads to is complete.
   * `ready` runs first, so the page being left cannot pass the generic checks.
   */
  async measure(
    name: string,
    action: () => Promise<unknown>,
    ready: ReadyCheck,
    overrides: Partial<PageLoadSettings> = {},
  ): Promise<number> {
    const settings = { ...this.settings, ...overrides };
    const { timeoutMs, settleMs } = settings;
    // Slow loads and pauses get their own time on top of the test timeout (0 = no timeout).
    if (this.testInfo.timeout) this.testInfo.setTimeout(this.testInfo.timeout + timeoutMs + settleMs);

    const start = Date.now();
    let loaded = false;
    let ms = 0;
    try {
      await action();
      await this.waitUntilComplete(ready, settings, start + timeoutMs);
      ms = Date.now() - start;
      expect(ms, `${name} page load time (ms)`).toBeLessThanOrEqual(timeoutMs);
      loaded = true;
    } finally {
      ms ||= Date.now() - start;
      this.record({ name, ms, loaded, timeoutMs, settleMs });
    }

    if (settleMs > 0) await this.page.waitForTimeout(settleMs);
    return ms;
  }

  /** One deadline is shared by all the checks. A timeout of 0 would mean "forever", hence at least 1. */
  private async waitUntilComplete(ready: ReadyCheck, settings: PageLoadSettings, deadline: number) {
    const left = () => ({ timeout: Math.max(1, deadline - Date.now()) });
    await ready(left());
    await this.page.waitForLoadState('load', left());
    await expect(this.page.locator(settings.busySelector)).toHaveCount(0, left());
    await expect(this.page.getByText(settings.loadingText).filter({ visible: true })).toHaveCount(0, left());
  }

  private record(result: PageLoadResult) {
    this.results.push(result);
    const outcome = result.loaded ? 'loaded in' : 'FAILED to load after';
    this.log.info(`${result.name} page ${outcome} ${result.ms} ms`);
    this.testInfo.annotations.push({
      type: 'load time',
      description: `${result.name}: ${result.ms} ms${result.loaded ? '' : ' (failed)'}`,
    });
  }
}
