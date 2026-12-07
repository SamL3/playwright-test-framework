import { needsAccount, needsPassword, test } from '@conduit/fixtures';
import { STATIC_ARTICLE } from '@conduit/test-data/articles.data';
import { INVALID_LOGINS } from '@conduit/test-data/users.data';

test.describe('Logging in and permissions', () => {
  // One test per invalid login in test-data/users.data.ts
  for (const bad of INVALID_LOGINS) {
    test(`login is refused: ${bad.name}`, { tag: ['@smoke', '@security', '@api'] }, async ({ check }) => {
      await check.login.isRejected(bad);
    });
  }

  test('your account is private without a login', { tag: ['@security', '@api'] }, async ({ check }) => {
    await check.access.profileNeedsLogin();
  });

  test('publishing needs a login', { tag: ['@security', '@api'] }, async ({ check }) => {
    await check.access.publishingNeedsLogin(STATIC_ARTICLE);
  });

  test('a made-up login token is refused', { tag: ['@security', '@api'] }, async ({ check }) => {
    await check.access.fakeTokenIsRefused();
  });

  test.describe('with a password', () => {
    needsPassword('user');

    test('a real account can log in', { tag: ['@smoke', '@contract', '@api'] }, async ({ check }) => {
      await check.login.succeedsWithAccount();
    });
  });

  test.describe('with a saved login', () => {
    needsAccount('user');

    test('a saved login knows who you are', { tag: ['@api'] }, async ({ check }) => {
      await check.login.savedSessionKnowsTheUser();
    });
  });
});
