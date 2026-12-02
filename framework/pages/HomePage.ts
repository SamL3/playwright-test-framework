import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

/** playwright.dev landing page. Locators live here, never in tests. */
export class HomePage extends BasePage {
  protected readonly path = '/';

  readonly getStartedLink: Locator;
  readonly heading: Locator;

  constructor(page: Page) {
    super(page);
    this.getStartedLink = page.getByRole('link', { name: 'Get started' });
    this.heading = page.getByRole('heading', { level: 1 });
  }

  async clickGetStarted() {
    this.log.info('Click "Get started"');
    await this.getStartedLink.click();
  }
}
