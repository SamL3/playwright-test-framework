import { expect, Locator } from '@playwright/test';
import { ActionSettings } from '@core/config/env';
import type { Ui } from './Ui';

export type ActionOptions = Partial<ActionSettings>;
type Timeout = { timeout: number };

/**
 * The wrapper every page object element goes through. Actions wait until the element is usable,
 * perform the action and verify the result. The last argument of any method overrides the settings.
 */
export class UiElement {
  constructor(
    private readonly ui: Ui,
    readonly name: string,
    /** Escape hatch for page objects; tests should use the methods below. */
    readonly locator: Locator,
  ) {}

  // ---- Actions ----

  click(options?: ActionOptions) {
    return this.act(`Click ${this.name}`, options, (t) => this.locator.click(t()));
  }

  hover(options?: ActionOptions) {
    return this.act(`Hover over ${this.name}`, options, (t) => this.locator.hover(t()));
  }

  check(options?: ActionOptions) {
    return this.setChecked(true, options);
  }

  uncheck(options?: ActionOptions) {
    return this.setChecked(false, options);
  }

  /** `secret` keeps the value out of the report and the log. */
  fill(value: string, options?: ActionOptions & { secret?: boolean }) {
    const shown = options?.secret ? '***' : `"${value}"`;
    return this.act(`Fill ${this.name} with ${shown}`, options, async (t, { verify }) => {
      await this.locator.fill(value, t());
      if (verify) await expect(this.locator).toHaveValue(value, t());
    });
  }

  /** Native <select> dropdown, by option value or label. */
  select(option: string, options?: ActionOptions) {
    return this.act(`Select "${option}" in ${this.name}`, options, async (t, { verify }) => {
      const [value] = await this.locator.selectOption(option, t());
      if (verify) await expect(this.locator).toHaveValue(value, t());
    });
  }

  press(key: string, options?: ActionOptions) {
    return this.act(`Press ${key} in ${this.name}`, options, (t) => this.locator.press(key, t()));
  }

  /** How many elements match right now. Does not wait. */
  count(options?: ActionOptions) {
    return this.run(`Count ${this.name}`, options, () => this.locator.count());
  }

  /** Trimmed text of every matching element, as on screen right now. */
  allTexts(options?: ActionOptions) {
    return this.run(`Read all ${this.name}`, options, async () =>
      (await this.locator.allInnerTexts()).map((text) => text.trim()),
    );
  }

  /** The element's visible text. */
  text(options?: ActionOptions) {
    return this.run(`Read ${this.name}`, options, (t) => this.locator.innerText(t()));
  }

  // ---- Checks ----

  expectVisible(options?: ActionOptions) {
    return this.run(`Expect ${this.name} to be visible`, options, (t) => expect(this.locator).toBeVisible(t()));
  }

  expectHidden(options?: ActionOptions) {
    return this.run(`Expect ${this.name} to be hidden`, options, (t) => expect(this.locator).toBeHidden(t()));
  }

  expectEnabled(options?: ActionOptions) {
    return this.run(`Expect ${this.name} to be enabled`, options, (t) => expect(this.locator).toBeEnabled(t()));
  }

  expectDisabled(options?: ActionOptions) {
    return this.run(`Expect ${this.name} to be disabled`, options, (t) => expect(this.locator).toBeDisabled(t()));
  }

  /** The whole text, where expectText() accepts a part of it. */
  expectExactText(text: string | RegExp, options?: ActionOptions) {
    return this.run(`Expect ${this.name} to read "${text}"`, options, (t) =>
      expect(this.locator).toHaveText(text, t()),
    );
  }

  expectText(text: string | RegExp, options?: ActionOptions) {
    return this.run(`Expect ${this.name} to contain "${text}"`, options, (t) =>
      expect(this.locator).toContainText(text, t()),
    );
  }

  expectCount(count: number, options?: ActionOptions) {
    return this.run(`Expect ${count} of ${this.name}`, options, (t) => expect(this.locator).toHaveCount(count, t()));
  }

  expectSnapshot(snapshot: string, options?: ActionOptions) {
    return this.run(`Expect ${this.name} to match its snapshot`, options, (t) =>
      expect(this.locator).toMatchAriaSnapshot(snapshot, t()),
    );
  }

  // ---- Plumbing ----

  private setChecked(checked: boolean, options?: ActionOptions) {
    return this.act(`${checked ? 'Check' : 'Uncheck'} ${this.name}`, options, async (t, { verify }) => {
      await this.locator.setChecked(checked, t());
      if (verify) await expect(this.locator).toBeChecked({ checked, ...t() });
    });
  }

  /** An action: validates that the element is visible and enabled first. */
  private act(
    title: string,
    options: ActionOptions | undefined,
    body: (t: () => Timeout, s: ActionSettings) => Promise<unknown>,
  ) {
    return this.run(
      title,
      options,
      async (t, settings) => {
        await expect(this.locator).toBeVisible(t());
        await expect(this.locator).toBeEnabled(t());
        await body(t, settings);
      },
      true,
    );
  }

  private run<T>(
    title: string,
    options: ActionOptions | undefined,
    body: (t: () => Timeout, s: ActionSettings) => Promise<T>,
    isAction = false,
  ): Promise<T> {
    const settings = { ...this.ui.settings, ...options };
    return this.ui.step(
      title,
      () => {
        // One deadline for the whole step. A timeout of 0 would mean "forever", hence at least 1.
        const deadline = Date.now() + settings.timeoutMs;
        return body(() => ({ timeout: Math.max(1, deadline - Date.now()) }), settings);
      },
      isAction && settings.screenshot,
    );
  }
}
