import { needsDatabase, test } from '@conduit/fixtures';
import { STATIC_ARTICLE } from '@conduit/test-data/articles.data';

// Skipped unless DB_NAME (and friends) are configured.
test.describe('Articles in the database', () => {
  needsDatabase();

  test('a new article is stored in the database', async ({ check, db }) => {
    await check.article.isStoredInDatabase(db, STATIC_ARTICLE);
  });
});
