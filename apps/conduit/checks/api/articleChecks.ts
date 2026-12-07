import { expect } from '@playwright/test';
import { CleanupRegistry } from '@core/cleanup/cleanupRegistry';
import { JsonUtils } from '@core/utils/jsonUtils';
import { expectSchema } from '@core/utils/schema';
import { waitUntil } from '@core/utils/wait';
import { DbClient } from '@db/dbClient';
import { ArticleListResponseSchema, ArticleResponseSchema } from '@conduit/api/schemas/article.schema';
import { ArticlesApi } from '@conduit/api/services/articlesApi';
import { step } from '@conduit/checks/step';
import { ArticlesData } from '@conduit/test-data/articles.data';
import { Article, ConduitDataFactory } from '@conduit/test-data/conduit.dataFactory';
import { DbQueries } from '@conduit/test-data/db.data';

export interface CreateExpectations {
  /** The response code that means "created". */
  status?: number;
  /** Which details must come back exactly as sent. */
  fields?: ('title' | 'description' | 'body')[];
}

/** Whole article scenarios in one call. */
export class ArticleChecks {
  constructor(
    /** Logged out: for what any visitor may read. */
    private readonly visitor: ArticlesApi,
    /** The "user" account: for creating and changing. */
    private readonly author: ArticlesApi,
    private readonly cleanup: CleanupRegistry,
  ) {}

  // ---- Reading ----

  listMatchesContract(limit = 5) {
    return step('The article list has the agreed shape', async () => {
      const response = await this.visitor.listResponse({ limit });
      expect(response.status()).toBe(200);
      expectSchema(ArticleListResponseSchema, await response.json(), 'GET /articles');
    });
  }

  listHonoursLimit(limit: number) {
    return step(`Asking for ${limit} articles returns no more than ${limit}`, async () => {
      const { articles, articlesCount } = await this.visitor.list({ limit });
      expect(articles.length).toBeLessThanOrEqual(limit);
      expect(articlesCount).toBeGreaterThanOrEqual(articles.length);
    });
  }

  pagesDoNotOverlap(pageSize = 3) {
    return step('The second page repeats nothing from the first', async () => {
      const first = await this.visitor.list({ limit: pageSize, offset: 0 });
      const second = await this.visitor.list({ limit: pageSize, offset: pageSize });
      const firstSlugs = JsonUtils.pluck<{ slug: string }, string>(first.articles, 'slug');
      const secondSlugs = JsonUtils.pluck<{ slug: string }, string>(second.articles, 'slug');
      expect(firstSlugs.filter((slug) => secondSlugs.includes(slug))).toEqual([]);
    });
  }

  filterByTagWorks(tag: string, limit = 10) {
    return step(`Filtering by "${tag}" returns only articles with that tag`, async () => {
      const { articles } = await this.visitor.list({ tag, limit });
      expect(articles.length).toBeGreaterThan(0);
      const withTag = JsonUtils.where(articles, (a: { tagList: string[] }) => a.tagList.includes(tag));
      expect(withTag).toHaveLength(articles.length);
    });
  }

  canBeOpenedFromTheList() {
    return step('An article in the list can be opened on its own', async () => {
      const { articles } = await this.visitor.list({ limit: 1 });
      const article = await this.visitor.getArticle(articles[0].slug);
      expect(article.slug).toEqual(articles[0].slug);
    });
  }

  isNotFound(slug = ArticlesData.unknownSlug) {
    return step('An article that does not exist is reported as not found', async () => {
      const response = await this.visitor.getArticleResponse(slug);
      expect(response.status()).toBe(404);
    });
  }

  // ---- Writing ----

  /** Creates the article, checks what the site saved, and removes it after the test. */
  async isCreated(article: Article, expected: CreateExpectations = {}) {
    const { status = ArticlesData.createdStatus, fields = ['title', 'description', 'body'] } = expected;
    const { response, saved } = await this.submit(article);

    await step('The site confirms the article was created', () => {
      expect(response.status(), 'response code').toBe(status);
    });
    for (const field of fields) {
      await step(`The saved ${field} is "${article[field]}"`, () => {
        expect(saved[field], field).toEqual(article[field]);
      });
    }
  }

  async isCreatedWithAgreedShape(article: Article = ConduitDataFactory.article()) {
    const { body, saved } = await this.submit(article);
    await step('The new article has the agreed shape and the details sent', () => {
      expectSchema(ArticleResponseSchema, body, 'POST /articles');
      const sent = { title: article.title, description: article.description };
      expect(JsonUtils.matches(saved, sent)).toBe(true);
    });
  }

  async becomesReadable(timeoutMs = ArticlesData.availabilityTimeoutMs) {
    const created = await this.createTemporary();
    await step('The new article can be read', () =>
      waitUntil(() => this.author.articleExists(created.slug), {
        timeoutMs,
        message: `article "${created.slug}" to be readable`,
      }),
    );
  }

  async canBeUpdated(changes: Partial<Article>) {
    const created = await this.createTemporary();
    await step(`Changing the ${Object.keys(changes).join(', ')} is saved`, async () => {
      const updated = await this.author.updateArticle(created.slug, changes);
      expect(updated).toMatchObject(changes);
    });
  }

  async canBeDeleted() {
    const created = await step('Create an article', () => this.author.createArticle(ConduitDataFactory.article()));
    await step('Deleting it removes it', async () => {
      const response = await this.author.deleteArticle(created.slug);
      expect(response.ok()).toBeTruthy();
      expect(await this.author.articleExists(created.slug)).toBe(false);
    });
  }

  // ---- Database ----

  async isStoredInDatabase(db: DbClient, article: Article) {
    await this.createTemporary(article);
    await step('The article is in the database', async () => {
      const rows = await db.query(DbQueries.articleByTitle, [article.title]);
      expect(rows.length).toBeGreaterThan(0);
    });
  }

  // ---- Shared steps ----

  /** An article that is removed again after the test. */
  createTemporary(article: Article = ConduitDataFactory.article()) {
    return step(`Create the article "${article.title}"`, async () => {
      const created = await this.author.createArticle(article);
      this.removeLater(created.slug);
      return created;
    });
  }

  removeLater(slug: string) {
    this.cleanup.add(`delete ${slug}`, () => this.author.deleteArticle(slug));
  }

  private submit(article: Article) {
    return step(`Create the article "${article.title}"`, async () => {
      const response = await this.author.createArticleResponse(article);
      const body = await response.json();
      // Registered before any check, so a failed check still removes the article.
      if (body.article?.slug) this.removeLater(body.article.slug);
      return { response, body, saved: body.article };
    });
  }
}
