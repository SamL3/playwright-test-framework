import { Page, expect } from '@playwright/test';
import { Logger } from '../utils/logger';

/** Shared behaviour for every page object. */
export abstract class BasePage {
  protected readonly log = new Logger(this.constructor.name);

  constructor(protected readonly page: Page) {}

  /** Path relative to baseURL, set by each page. */
  protected abstract readonly path: string;

  async open() {
    this.log.info(`Open ${this.path}`);
    await this.page.goto(this.path);
  }

  async expectTitle(pattern: RegExp | string) {
    await expect(this.page).toHaveTitle(pattern);
  }

  async expectUrl(pattern: RegExp | string) {
    await expect(this.page).toHaveURL(pattern);
  }
}
