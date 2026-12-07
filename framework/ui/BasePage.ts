import { Page } from '@playwright/test';
import { Logger } from '@core/utils/logger';
import type { LoadablePage } from './BaseApp';
import type { Ui } from './Ui';

/** Generic behaviour for every page object. Knows nothing about any site. */
export abstract class BasePage implements LoadablePage {
  protected readonly log = new Logger(this.constructor.name);
  protected readonly page: Page;

  constructor(protected readonly ui: Ui) {
    this.page = ui.page;
  }

  /** Shown in the report. */
  abstract readonly name: string;

  /** Path relative to baseURL, set by each page. */
  protected abstract path: string;

  /** Proves this page is the one on screen. */
  abstract expectLoaded(options: { timeout: number }): Promise<unknown>;

  /** Goes to the page. Override when it is reached by clicking. */
  navigate(): Promise<unknown> {
    this.log.info(`Open ${this.path}`);
    return this.page.goto(this.path);
  }

  expectTitle(pattern: RegExp | string) {
    return this.ui.expectTitle(pattern);
  }

  expectUrl(pattern: RegExp | string) {
    return this.ui.expectUrl(pattern);
  }
}
