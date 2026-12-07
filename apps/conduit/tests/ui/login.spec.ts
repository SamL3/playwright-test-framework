import { needsPassword, needsSession, test } from '@conduit/fixtures';
import { INVALID_LOGINS } from '@conduit/test-data/users.data';

/** The form only submits a well-formed email and a password of some length. */
const submittable = INVALID_LOGINS.filter((b) => b.password.length > 1 && b.email.includes('@'));

test.describe('Login page', () => {
  test('Sign in needs both fields', { tag: ['@ui'] }, async ({ journey }) => {
    await journey.login.buttonNeedsBothFields();
  });

  for (const bad of submittable) {
    test(`a wrong login shows an error: ${bad.name}`, { tag: ['@smoke', '@security', '@ui'] }, async ({ journey }) => {
      await journey.login.isRejected(bad);
    });
  }

  test.describe('with a password', () => {
    needsPassword('user');

    test('a real account can log in', { tag: ['@smoke', '@ui'] }, async ({ journey }) => {
      await journey.login.succeedsWithAccount();
    });
  });

  test.describe('with a saved login', () => {
    needsSession('user');

    test('the site opens already logged in', { tag: ['@smoke', '@ui'] }, async ({ journey }) => {
      await journey.login.savedSessionIsLoggedIn();
    });
  });
});
