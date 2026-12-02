import { config } from '../../framework/config/env';
import { test, expect } from '../../framework/fixtures';
import { STATIC_ARTICLE } from '../../test-data/articles.data';
import { DbQueries } from '../../test-data/db.data';

// Skipped automatically unless DB_NAME (and friends) are configured.
test.describe('Articles in the database', () => {
  test.skip(!config.db.enabled, 'Database not configured (set DB_* in .env)');

  test('API-created article exists in the DB', async ({ articles, db, cleanup }) => {
    const created = await articles.createArticle(STATIC_ARTICLE);
    cleanup.add(`delete ${created.slug}`, () => articles.deleteArticle(created.slug));

    const rows = await db.query(DbQueries.articleByTitle, [STATIC_ARTICLE.title]);
    expect(rows.length).toBeGreaterThan(0);
  });
});
