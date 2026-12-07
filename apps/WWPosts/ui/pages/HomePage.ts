import { expect } from '@playwright/test';
import { BasePage } from '@ui/BasePage';
import { Ui } from '@ui/Ui';
import { UiElement } from '@ui/UiElement';
import { WWPostsConfig } from '@wwposts/WWPosts.config';

const { labels, paths } = WWPostsConfig;

/** WWPosts home page: the globe, its controls and the "Recent activity" feed. */
export class HomePage extends BasePage {
  protected path = paths.home;
  readonly name = 'Home';

  readonly title: UiElement;
  readonly tagline: UiElement;
  readonly menuButton: UiElement;
  readonly globe: UiElement;
  readonly fullScreenSwitch: UiElement;
  readonly eventsLink: UiElement;
  readonly firstActivityCard: UiElement;

  constructor(ui: Ui) {
    super(ui);
    const { page } = ui;
    this.title = ui.element('page title', page.locator('h1'));
    this.tagline = ui.element('tagline', page.getByRole('heading', { name: labels.tagline }));
    this.menuButton = ui.element('Menu button', page.getByRole('button', { name: labels.menuButton }));
    this.globe = ui.element('globe', page.getByRole('region', { name: labels.globeRegion }));
    this.fullScreenSwitch = ui.element(
      'Full Screen switch',
      page.getByRole('switch', { name: labels.fullScreenSwitch }),
    );
    this.eventsLink = ui.element('Events link', page.getByRole('link', { name: labels.sections.events }));
    this.firstActivityCard = ui.element(
      'first activity card',
      page
        .getByRole('region', { name: labels.activityRegion })
        .getByRole('button', { name: labels.activityCard })
        .first(),
    );
  }

  async expectLoaded(options: { timeout: number }) {
    await expect(this.page.getByRole('heading', { name: labels.siteHeading, level: 1 })).toBeVisible(options);
  }

  /** The feed is live and scrolls, so this takes whichever card is first. Returns its title. */
  async openFirstActivityCard(): Promise<string> {
    const title = (await this.firstActivityCard.text()).trim().split(/\r?\n/).pop()!;
    await this.firstActivityCard.click();
    return title;
  }

  detailsButton(title: string) {
    return this.ui.element(
      `details button for "${title}"`,
      this.page.getByRole('button', { name: labels.openDetails(title) }),
    );
  }
}
