import { Page } from '@playwright/test';

export interface WebVitals {
  ttfbMs: number;
  fcpMs: number | null;
  lcpMs: number | null;
  domContentLoadedMs: number;
  loadMs: number;
}

/**
 * Reads browser performance metrics for the page that is currently loaded.
 * Call after navigation. Values are real-browser measurements, so use generous
 * thresholds and treat them as a regression guard, not an exact benchmark.
 */
export async function collectWebVitals(page: Page): Promise<WebVitals> {
  await page.waitForLoadState('load');

  return page.evaluate(
    () =>
      new Promise<WebVitals>((resolve) => {
        let lcp: number | null = null;
        try {
          new PerformanceObserver((list) => {
            const entries = list.getEntries();
            lcp = entries[entries.length - 1].startTime;
          }).observe({ type: 'largest-contentful-paint', buffered: true });
        } catch {
          /* LCP not supported in this browser */
        }

        // Give the observer a moment to deliver buffered entries.
        setTimeout(() => {
          const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
          const fcp = performance.getEntriesByName('first-contentful-paint')[0];
          resolve({
            ttfbMs: Math.round(nav.responseStart),
            fcpMs: fcp ? Math.round(fcp.startTime) : null,
            lcpMs: lcp === null ? null : Math.round(lcp),
            domContentLoadedMs: Math.round(nav.domContentLoadedEventEnd),
            loadMs: Math.round(nav.loadEventEnd),
          });
        }, 500);
      }),
  );
}
