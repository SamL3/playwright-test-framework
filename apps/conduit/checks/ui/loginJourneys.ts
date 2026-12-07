import { expect, test } from '@playwright/test';
import { ConduitApi } from '@conduit/api/conduitApi';
import { step } from '@conduit/checks/step';
import { conduitSessions } from '@conduit/conduit.auth';
import type { Role } from '@conduit/fixtures';
import { ConduitDataFactory, User } from '@conduit/test-data/conduit.dataFactory';
import { AuthData } from '@conduit/test-data/users.data';
import type { ConduitApp } from '@conduit/ui/conduitApp';

export class LoginJourneys {
  constructor(
    private readonly app: ConduitApp,
    private readonly appAs: (role: Role) => Promise<ConduitApp>,
    private readonly visitor: ConduitApi,
  ) {}

  buttonNeedsBothFields(typed = AuthData.unsubmittedLogin) {
    return step('Sign in stays disabled until both fields are filled', async () => {
      await this.app.loadPage('login');
      await this.app.login.submit.expectDisabled();
      await this.app.login.email.fill(typed.email);
      await this.app.login.password.fill(typed.password, { secret: true });
      await this.app.login.submit.expectEnabled();
    });
  }

  isRejected(login: { email: string; password: string }) {
    return step(`Logging in as "${login.email}" shows an error`, async () => {
      await this.app.loadPage('login');
      await this.app.login.login(login);
      await this.app.login.errors.root.expectText(AuthData.uiRejectedMessage);
      await this.app.login.expectUrl(/\/login/);
    });
  }

  succeedsWithAccount() {
    return step('Logging in through the form works', async () => {
      await this.app.flows.auth.loginViaUi(conduitSessions.credentials('user'));
      await this.app.home.nav.settingsLink.expectVisible();
    });
  }

  savedSessionIsLoggedIn() {
    return step('A saved login opens the site already logged in', async () => {
      const app = await this.appAs('user');
      await app.loadPage('home');
      await app.home.nav.newArticleLink.expectVisible();
    });
  }

  /** Makes its own random account. The site offers no way to delete it again. */
  newUserCanSignUpLogInAndOut(user: User = ConduitDataFactory.user()) {
    return step(`A new user "${user.username}" can sign up, log in and log out`, async () => {
      const { app } = this;
      await app.flows.auth.signUpViaUi(user);
      await app.flows.auth.logoutViaUi();
      await app.flows.auth.loginViaUi(user);

      await app.openProfile(user.username);
      await app.profile.username.expectExactText(user.username);

      await step('The site holds the username and email that were entered', async () => {
        // The page never shows the email, so ask the API what it holds for this account.
        const response = await this.visitor.users.loginResponse(user.email, user.password);
        expect(response.ok()).toBe(true);
        expect((await response.json()).user).toMatchObject({ username: user.username, email: user.email });
      });

      // Site defect: the settings form stays empty instead of showing the user's details, even after a reload.
      test
        .info()
        .annotations.push({ type: 'known issue', description: 'Settings form is not filled with user details' });

      await app.flows.auth.logoutViaUi();
    });
  }
}
