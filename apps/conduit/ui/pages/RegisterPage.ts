import { expect } from '@playwright/test';
import { Ui } from '@ui/Ui';
import { UiElement } from '@ui/UiElement';
import { ConduitConfig } from '@conduit/conduit.config';
import { ErrorMessages } from '@conduit/ui/components/ErrorMessages';
import { User } from '@conduit/test-data/conduit.dataFactory';
import { ConduitBasePage } from './ConduitBasePage';

const { register } = ConduitConfig.labels;

export class RegisterPage extends ConduitBasePage {
  readonly name = 'Sign up';
  protected path = ConduitConfig.paths.register;

  readonly username: UiElement;
  readonly email: UiElement;
  readonly password: UiElement;
  readonly submit: UiElement;
  readonly errors: ErrorMessages;

  constructor(ui: Ui) {
    super(ui);
    const { page } = this;
    this.username = ui.element('Username field', page.getByPlaceholder(register.usernamePlaceholder));
    this.email = ui.element('Email field', page.getByPlaceholder(register.emailPlaceholder));
    this.password = ui.element('Password field', page.getByPlaceholder(register.passwordPlaceholder));
    this.submit = ui.element('Sign up button', page.getByRole('button', { name: register.submitButton }));
    this.errors = new ErrorMessages(ui);
  }

  async expectLoaded(options: { timeout: number }) {
    await expect(this.username.locator).toBeVisible(options);
  }

  async signUp({ username, email, password }: User) {
    await this.username.fill(username);
    await this.email.fill(email);
    await this.password.fill(password, { secret: true });
    await this.submit.click();
  }
}
