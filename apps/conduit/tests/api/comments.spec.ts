import { needsAccount, test } from '@conduit/fixtures';
import { CommentData } from '@conduit/test-data/articles.data';

test.describe('Comments', () => {
  needsAccount('user');

  test('a comment can be added, listed and removed', { tag: ['@regression', '@api'] }, async ({ check }) => {
    await check.comment.canBeAddedListedAndRemoved(CommentData.text);
  });
});
