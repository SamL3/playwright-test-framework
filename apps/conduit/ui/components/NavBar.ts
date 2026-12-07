import { Locator } from '@playwright/test';
import { BaseComponent } from '@ui/BaseComponent';
import { ConduitConfig, ConduitNavLabel } from '@conduit/conduit.config';

export class NavBar extends BaseComponent {
  protected get container(): Locator {
    // The first one: an empty feed adds a second, empty <nav> for pagination.
    return this.page.getByRole('navigation').first();
  }

  get root() {
    return this.ui.element('navigation bar', this.container);
  }

  /** Pass a label from ConduitConfig.labels.nav, e.g. nav.link(ConduitConfig.labels.nav.settings). */
  link(name: ConduitNavLabel) {
    // Some links start with an icon character, which is part of their accessible name.
    const wholeName = new RegExp(`^[^A-Za-z]*${name}$`);
    return this.ui.element(`"${name}" nav link`, this.container.getByRole('link', { name: wholeName }));
  }

  get homeLink() {
    return this.link(ConduitConfig.labels.nav.home);
  }

  get signInLink() {
    return this.link(ConduitConfig.labels.nav.signIn);
  }

  get newArticleLink() {
    return this.link(ConduitConfig.labels.nav.newArticle);
  }

  get settingsLink() {
    return this.link(ConduitConfig.labels.nav.settings);
  }

  /** The logged-in user's own link, named after them. */
  userLink(username: string) {
    return this.ui.element(`"${username}" nav link`, this.container.getByRole('link', { name: username }));
  }

  /** Logged-in users see "New Article"; guests see "Sign in". */
  isLoggedIn(): Promise<boolean> {
    return this.newArticleLink.locator.isVisible();
  }
}
