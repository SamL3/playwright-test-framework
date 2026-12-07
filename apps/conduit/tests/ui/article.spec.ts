import { needsSession, test } from '@conduit/fixtures';
import { CommentData } from '@conduit/test-data/articles.data';

test.describe('Articles on the website', () => {
  needsSession('user');

  test('a new article is shown on the site', { tag: ['@smoke', '@hybrid', '@ui'] }, async ({ journey }) => {
    await journey.article.createdByApiShowsInSite();
  });

  test('an article can be published', { tag: ['@hybrid', '@ui'] }, async ({ journey }) => {
    await journey.article.publishedInSiteIsSaved();
  });

  test('an article can be deleted', { tag: ['@regression', '@ui'] }, async ({ journey }) => {
    await journey.article.canBeDeletedInSite();
  });

  test.describe('two users', () => {
    needsSession('second');

    test(
      "the author sees another user's comment",
      { tag: ['@regression', '@multiuser', '@ui'] },
      async ({ journey }) => {
        await journey.article.commentFromSecondUserIsSeenByAuthor(CommentData.text);
      },
    );
  });
});
