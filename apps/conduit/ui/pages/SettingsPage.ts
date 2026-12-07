import { expect } from '@playwright/test';
import { Ui } from '@ui/Ui';
import { UiElement } from '@ui/UiElement';
import { ConduitConfig } from '@conduit/conduit.config';
import { ConduitBasePage } from './ConduitBasePage';

const { settings } = ConduitConfig.labels;

/** The logged-in user's settings, and the way out. */
export class SettingsPage extends ConduitBasePage {
  readonly name = 'Settings';
  protected path = ConduitConfig.paths.settings;

  readonly logoutButton: UiElement;

  constructor(ui: Ui) {
    super(ui);
    const { page } = this;
    this.logoutButton = ui.element('logout button', page.getByRole('button', { name: settings.logoutButton }));
  }

  async expectLoaded(options: { timeout: number }) {
    await expect(this.page.getByRole('heading', { name: settings.heading })).toBeVisible(options);
    await expect(this.logoutButton.locator).toBeVisible(options);
  }
}
