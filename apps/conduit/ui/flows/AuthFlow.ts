import { Credentials } from '@core/config/env';
import type { ConduitApp } from '@conduit/ui/conduitApp';
import { User } from '@conduit/test-data/conduit.dataFactory';

/** Business journeys around authentication. Tests call these instead of repeating steps. */
export class AuthFlow {
  constructor(private readonly app: ConduitApp) {}

  /** Create an account through the sign-up form. The site logs the new user straight in. */
  signUpViaUi(user: User) {
    const { app } = this;
    return app.ui.step(`Sign up as ${user.username}`, async () => {
      await app.loadPage('register');
      await app.register.signUp(user);
      await app.home.nav.userLink(user.username).expectVisible();
    });
  }

  /** Log out from the settings page and confirm the nav shows a guest. */
  logoutViaUi() {
    const { app } = this;
    return app.ui.step('Log out', async () => {
      await app.openSettings();
      await app.settings.logoutButton.click();
      await app.home.nav.signInLink.expectVisible();
      await app.home.nav.newArticleLink.expectHidden();
    });
  }

  /** Log in through the UI form and confirm the nav shows a logged-in user. */
  loginViaUi(credentials: Pick<Credentials, 'email' | 'password'>) {
    const { app } = this;
    return app.ui.step(`Log in as ${credentials.email}`, async () => {
      await app.loadPage('login');
      await app.login.login(credentials);
      await app.home.nav.newArticleLink.expectVisible();
    });
  }
}
