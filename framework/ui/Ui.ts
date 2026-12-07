import { expect, Locator, Page, test, TestInfo } from '@playwright/test';
import { ActionSettings } from '@core/config/env';
import { Logger } from '@core/utils/logger';
import { UiElement } from './UiElement';

/** One browser page plus how to act on it: settings, logging and reporting. Page objects are built from this. */
export class Ui {
  constructor(
    readonly page: Page,
    private readonly testInfo: TestInfo,
    readonly settings: ActionSettings,
    private readonly log: Logger,
    /** Tells browser sessions apart in the report, e.g. a role name. */
    readonly label = '',
  ) {}

  /** Prefixes the session label, when there is one. */
  titled(title: string) {
    return this.label ? `[${this.label}] ${title}` : title;
  }

  expectTitle(pattern: RegExp | string) {
    return this.step(`Expect the page title to match ${pattern}`, () =>
      expect(this.page).toHaveTitle(pattern, { timeout: this.settings.timeoutMs }),
    );
  }

  expectUrl(pattern: RegExp | string) {
    return this.step(`Expect the address to match ${pattern}`, () =>
      expect(this.page).toHaveURL(pattern, { timeout: this.settings.timeoutMs }),
    );
  }

  expectNotUrl(pattern: RegExp | string) {
    return this.step(`Expect the address not to match ${pattern}`, () =>
      expect(this.page).not.toHaveURL(pattern, { timeout: this.settings.timeoutMs }),
    );
  }

  /** `name` is what the report shows, e.g. 'Menu button'. */
  element(name: string, locator: Locator): UiElement {
    return new UiElement(this, name, locator);
  }

  /** Every action and check runs through here: a named report step, a log line and an optional screenshot. */
  async step<T>(name: string, body: () => Promise<T>, screenshot = false): Promise<T> {
    const title = this.titled(name);
    return test.step(
      title,
      async () => {
        this.log.step(title);
        const result = await body();
        if (screenshot) {
          await this.testInfo.attach(title, { body: await this.page.screenshot(), contentType: 'image/png' });
        }
        return result;
      },
      { box: true },
    );
  }
}
