import { test } from '@conduit/fixtures';
import { LIST_LIMIT_CASES } from '@conduit/test-data/articles.data';
import { TagsData } from '@conduit/test-data/tags.data';

// Public, read-only: no account needed.
test.describe('Reading articles', () => {
  test('the article list has the agreed shape', { tag: ['@smoke', '@contract', '@api'] }, async ({ check }) => {
    await check.article.listMatchesContract();
  });

  for (const { limit } of LIST_LIMIT_CASES) {
    test(`the list can be limited to ${limit}`, { tag: '@api' }, async ({ check }) => {
      await check.article.listHonoursLimit(limit);
    });
  }

  test('pages of the list do not overlap', { tag: '@api' }, async ({ check }) => {
    await check.article.pagesDoNotOverlap();
  });

  test('the list can be filtered by tag', { tag: '@api' }, async ({ check }) => {
    await check.article.filterByTagWorks(TagsData.knownTag);
  });

  test('an article can be opened from the list', { tag: '@api' }, async ({ check }) => {
    await check.article.canBeOpenedFromTheList();
  });

  test('a missing article is reported as not found', { tag: '@api' }, async ({ check }) => {
    await check.article.isNotFound();
  });
});
