import { test, expect } from '../../framework/fixtures';
import { ArticleResponseSchema } from '../../framework/schemas/article.schema';
import { expectSchema } from '../../framework/utils/schema';
import { waitUntil } from '../../framework/utils/wait';
import { ArticlesData, STATIC_ARTICLE } from '../../test-data/articles.data';

test.describe('Articles API', () => {
  test('POST /articles creates the article with the sent values', async ({ articles, cleanup, log }) => {
    log.step('Create the static article');
    const response = await articles.createArticleResponse(STATIC_ARTICLE);
    const body = await response.json();
    cleanup.add(`delete ${body.article?.slug}`, () => articles.deleteArticle(body.article.slug));

    log.step('Verify the returned article');
    expect(response.status()).toBe(ArticlesData.createdStatus);
    expect(body.article.title).toEqual(STATIC_ARTICLE.title);
    expect(body.article.description).toEqual(STATIC_ARTICLE.description);
    expect(body.article.body).toEqual(STATIC_ARTICLE.body);
  });

  test('POST /articles accepts random data and matches the schema', async ({ articles, data, json, cleanup }) => {
    const article = data.article();

    const response = await articles.createArticleResponse(article);
    const body = await response.json();
    cleanup.add(`delete ${body.article?.slug}`, () => articles.deleteArticle(body.article.slug));

    expectSchema(ArticleResponseSchema, body, 'POST /articles');
    expect(json.matches(body.article, { title: article.title, description: article.description })).toBe(true);
  });

  test('a created article becomes readable', async ({ articles, data, cleanup }) => {
    const created = await articles.createArticle(data.article());
    cleanup.add(`delete ${created.slug}`, () => articles.deleteArticle(created.slug));

    await waitUntil(() => articles.articleExists(created.slug), {
      timeoutMs: ArticlesData.availabilityTimeoutMs,
      message: `article "${created.slug}" to be readable`,
    });
  });
});
