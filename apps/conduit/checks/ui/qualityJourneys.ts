import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { attachJson } from '@core/reporting/attachments';
import { collectWebVitals } from '@perf/webVitals';
import { step } from '@conduit/checks/step';
import { PerfData } from '@conduit/test-data/perf.data';
import { A11yData } from '@conduit/test-data/ui.data';
import type { ConduitApp } from '@conduit/ui/conduitApp';

/** Accessibility, appearance and speed. */
export class QualityJourneys {
  constructor(private readonly app: ConduitApp) {}

  /** Fails only on the impact levels listed in test-data; everything found is attached to the report. */
  isAccessible(name: (typeof A11yData.pages)[number]) {
    return step(`The ${name} page has no blocking accessibility problems`, async () => {
      await this.app.loadPage(name);
      if (name === 'home') await this.app.home.articles.count(); // scan the finished page, with its articles

      const results = await new AxeBuilder({ page: this.app.page }).withTags(['wcag2a', 'wcag2aa']).analyze();
      await attachJson(
        test.info(),
        `axe-${name}`,
        results.violations.map((v) => ({ id: v.id, impact: v.impact, help: v.help, nodes: v.nodes.length })),
      );

      const known = A11yData.knownIssues[name] ?? [];
      const blocking = results.violations.filter(
        (v) => A11yData.failOnImpact.includes(String(v.impact)) && !known.includes(v.id),
      );
      expect(blocking.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
    });
  }

  loginPageLooksUnchanged(snapshot = 'login.png') {
    return step('The login page looks the same as before', async () => {
      await this.app.loadPage('login');
      await expect(this.app.page).toHaveScreenshot(snapshot, { maxDiffPixelRatio: 0.01, animations: 'disabled' });
    });
  }

  homePageLoadsQuickly(limits = PerfData.webVitals) {
    return step('The home page loads quickly enough', async () => {
      await this.app.loadPage('home');
      await this.app.home.articles.count();
      const vitals = await collectWebVitals(this.app.page);
      await attachJson(test.info(), 'web-vitals', vitals);
      expect(vitals.ttfbMs).toBeLessThan(limits.maxTtfbMs);
      expect(vitals.loadMs).toBeLessThan(limits.maxLoadMs);
    });
  }
}
