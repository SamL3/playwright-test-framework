import { needsAccount, test } from '@conduit/fixtures';
import { STATIC_ARTICLE } from '@conduit/test-data/articles.data';

test.describe('Writing articles', () => {
  needsAccount('user');

  test('a new article is saved exactly as written', { tag: ['@smoke', '@api'] }, async ({ check }) => {
    await check.article.isCreated(STATIC_ARTICLE);
  });

  test('a new article has the agreed shape', { tag: ['@contract', '@api'] }, async ({ check }) => {
    await check.article.isCreatedWithAgreedShape();
  });

  test('a new article can be read', { tag: '@api' }, async ({ check }) => {
    await check.article.becomesReadable();
  });

  test('an article can be changed', { tag: '@api' }, async ({ check }) => {
    await check.article.canBeUpdated({ description: 'Updated description' });
  });

  test('an article can be deleted', { tag: '@api' }, async ({ check }) => {
    await check.article.canBeDeleted();
  });
});
