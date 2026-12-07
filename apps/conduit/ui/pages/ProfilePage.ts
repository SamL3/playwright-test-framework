import { expect } from '@playwright/test';
import { Ui } from '@ui/Ui';
import { UiElement } from '@ui/UiElement';
import { ConduitConfig } from '@conduit/conduit.config';
import { ConduitBasePage } from './ConduitBasePage';

/** A user's public profile. */
export class ProfilePage extends ConduitBasePage {
  readonly name = 'Profile';
  protected path = ConduitConfig.paths.profileUrlSegment;

  readonly username: UiElement;

  constructor(ui: Ui) {
    super(ui);
    this.username = ui.element('profile name', this.page.locator('.user-info h4'));
  }

  async expectLoaded(options: { timeout: number }) {
    await expect(this.page).toHaveURL((url) => url.pathname.includes(this.path), options);
    await expect(this.username.locator).toBeVisible(options);
  }
}
