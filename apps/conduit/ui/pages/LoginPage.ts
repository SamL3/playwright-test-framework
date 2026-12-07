import { expect } from '@playwright/test';
import { Credentials } from '@core/config/env';
import { Ui } from '@ui/Ui';
import { UiElement } from '@ui/UiElement';
import { ConduitConfig } from '@conduit/conduit.config';
import { ErrorMessages } from '@conduit/ui/components/ErrorMessages';
import { ConduitBasePage } from './ConduitBasePage';

const { login } = ConduitConfig.labels;

export class LoginPage extends ConduitBasePage {
  readonly name = 'Login';
  protected path = ConduitConfig.paths.login;

  readonly email: UiElement;
  readonly password: UiElement;
  readonly submit: UiElement;
  readonly errors: ErrorMessages;

  constructor(ui: Ui) {
    super(ui);
    this.email = ui.element('Email field', this.page.getByPlaceholder(login.emailPlaceholder));
    this.password = ui.element('Password field', this.page.getByPlaceholder(login.passwordPlaceholder));
    this.submit = ui.element('Sign in button', this.page.getByRole('button', { name: login.submitButton }));
    this.errors = new ErrorMessages(ui);
  }

  async expectLoaded(options: { timeout: number }) {
    await expect(this.submit.locator).toBeVisible(options);
  }

  async login({ email, password }: Pick<Credentials, 'email' | 'password'>) {
    await this.email.fill(email);
    await this.password.fill(password, { secret: true });
    await this.submit.click();
  }
}
