import { needsAccount, test } from '@conduit/fixtures';

test.describe('Profiles', () => {
  test("an author's profile is public", { tag: ['@contract', '@api'] }, async ({ check }) => {
    await check.profile.isPublic();
  });

  test.describe('following', () => {
    needsAccount('user', 'second');

    test('one user can follow and unfollow another', { tag: ['@regression', '@api'] }, async ({ check }) => {
      await check.profile.canBeFollowedAndUnfollowed();
    });
  });
});
