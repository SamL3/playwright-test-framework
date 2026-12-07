import { test } from '@conduit/fixtures';

// Needs no configured account: it makes a random one, which stays on the site.
test('a new user can sign up, log in and log out', { tag: ['@regression', '@ui'] }, async ({ journey }) => {
  await journey.login.newUserCanSignUpLogInAndOut();
});
