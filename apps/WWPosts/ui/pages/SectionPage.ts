import { expect } from '@playwright/test';
import { BasePage } from '@ui/BasePage';
import { Ui } from '@ui/Ui';
import { UiElement } from '@ui/UiElement';
import { WWPostsConfig } from '@wwposts/WWPosts.config';

const { labels, paths } = WWPostsConfig;

export type Section = keyof typeof labels.sections;

/** One of the listing pages (Events, Trails, Spots); they share their layout. */
export class SectionPage extends BasePage {
  protected path: string;
  readonly name: string;

  readonly breadcrumb: UiElement;
  readonly nothingNearby: UiElement;
  private readonly sectionNavLink: UiElement;

  constructor(ui: Ui, section: Section) {
    super(ui);
    const { page } = ui;
    this.path = paths[section];
    this.name = labels.sections[section];
    this.breadcrumb = ui.element('breadcrumb', page.locator('ol'));
    this.nothingNearby = ui.element(
      `"${labels.nothingNearby}" message`,
      page.getByRole('main').getByText(labels.nothingNearby),
    );
    this.sectionNavLink = ui.element(
      `${this.name} section link`,
      page.getByRole('navigation', { name: labels.sectionNav }).getByRole('link', { name: this.name }),
    );
  }

  /** Reached through the section bar, which the home page and every section page show. */
  navigate() {
    return this.sectionNavLink.click();
  }

  async expectLoaded(options: { timeout: number }) {
    await expect(this.page).toHaveURL((url) => url.pathname.startsWith(this.path), options);
    await expect(this.page.getByRole('heading', { name: this.name, level: 1 })).toBeVisible(options);
  }
}
