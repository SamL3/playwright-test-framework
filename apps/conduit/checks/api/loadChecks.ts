import { expect, test } from '@playwright/test';
import { attachJson } from '@core/reporting/attachments';
import { runLoad } from '@perf/loadRunner';
import { checkThresholds, Thresholds } from '@perf/metrics';
import { TagsApi } from '@conduit/api/services/tagsApi';
import { ArticleChecks } from '@conduit/checks/api/articleChecks';
import { ArticlesApi } from '@conduit/api/services/articlesApi';
import { step } from '@conduit/checks/step';
import { ConduitConfig } from '@conduit/conduit.config';
import { ConduitDataFactory } from '@conduit/test-data/conduit.dataFactory';

/** Small, polite concurrency checks. For real load use k6 (see /perf). */
export class LoadChecks {
  private readonly targetUrl = ConduitConfig.apiBaseUrl;

  constructor(
    private readonly tags: TagsApi,
    private readonly author: ArticlesApi,
    private readonly articles: ArticleChecks,
  ) {}

  tagsHoldUp(options: { users: number; iterations: number; rampUpMs: number; thresholds: Thresholds }) {
    const { users, iterations, rampUpMs, thresholds } = options;
    return step(`The tag list holds up with ${users} users at once`, async () => {
      const result = await runLoad(
        { name: 'GET /tags', targetUrl: this.targetUrl, users, iterations, rampUpMs },
        async () => {
          const response = await this.tags.getTagsResponse();
          if (!response.ok()) throw new Error(`HTTP ${response.status()}`);
        },
      );
      await attachJson(test.info(), 'load-result', result);
      expect(result.totalRequests).toBe(users * iterations);
      expect(checkThresholds(result, thresholds)).toEqual([]);
    });
  }

  oversizedRunIsBlocked({ users, iterations }: { users: number; iterations: number }) {
    return step(`A run with ${users} users is blocked before it starts`, async () => {
      await expect(
        runLoad({ name: 'blocked', targetUrl: this.targetUrl, users, iterations }, async () => {
          throw new Error('scenario must never run');
        }),
      ).rejects.toThrow(/Load run blocked/);
    });
  }

  simultaneousArticlesStayUnique({ users }: { users: number }) {
    return step(`${users} articles created at once are all different`, async () => {
      const slugs: string[] = [];
      const result = await runLoad(
        { name: 'concurrent create', targetUrl: this.targetUrl, users, iterations: 1 },
        async () => {
          const created = await this.author.createArticle(ConduitDataFactory.article());
          slugs.push(created.slug);
          this.articles.removeLater(created.slug);
        },
      );
      expect(result.failures).toBe(0);
      expect(new Set(slugs).size).toBe(slugs.length);
    });
  }
}
