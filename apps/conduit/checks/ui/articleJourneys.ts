import { expect } from '@playwright/test';
import { ArticlesApi } from '@conduit/api/services/articlesApi';
import { ArticleChecks } from '@conduit/checks/api/articleChecks';
import { step } from '@conduit/checks/step';
import type { Role } from '@conduit/fixtures';
import { ConduitDataFactory } from '@conduit/test-data/conduit.dataFactory';
import type { ConduitApp } from '@conduit/ui/conduitApp';

/** Articles in the web app. Data is prepared or verified through the API where that is quicker. */
export class ArticleJourneys {
  constructor(
    private readonly appAs: (role: Role) => Promise<ConduitApp>,
    private readonly author: ArticlesApi,
    private readonly articles: ArticleChecks,
  ) {}

  async createdByApiShowsInSite() {
    const article = await this.articles.createTemporary();
    await step('The article is shown on the site', async () => {
      const app = await this.appAs('user');
      await app.loadArticle(article.slug);
      await app.article.heading.expectExactText(article.title);
      await app.article.content.expectText(article.body.slice(0, 30));
    });
  }

  publishedInSiteIsSaved(article = ConduitDataFactory.article()) {
    return step(`An article published on the site is saved`, async () => {
      const app = await this.appAs('user');
      const slug = await app.flows.article.publishViaUi(article);
      this.articles.removeLater(slug);
      const created = await this.author.getArticle(slug);
      expect(created.title).toEqual(article.title);
    });
  }

  async canBeDeletedInSite() {
    const created = await step('Create an article', () => this.author.createArticle(ConduitDataFactory.article()));
    await step('Deleting it on the site removes it', async () => {
      const app = await this.appAs('user');
      await app.loadArticle(created.slug);
      await app.flows.article.deleteViaUi();
      expect(await this.author.articleExists(created.slug)).toBe(false);
    });
  }

  /** Two separate browser sessions at the same time. */
  async commentFromSecondUserIsSeenByAuthor(text: string) {
    const article = await this.articles.createTemporary();
    await step('The second user posts a comment and sees it', async () => {
      const second = await this.appAs('second');
      await second.loadArticle(article.slug);
      await second.article.postComment(text);
      await second.article.comment(text).expectVisible();
    });
    await step("The article's author sees the comment too", async () => {
      const first = await this.appAs('user');
      await first.loadArticle(article.slug);
      await first.article.comment(text).expectVisible();
    });
  }
}
