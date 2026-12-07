import { Locator, Page } from '@playwright/test';
import type { Ui } from './Ui';
import type { UiElement } from './UiElement';

/**
 * A reusable piece of UI (nav bar, list, sidebar ...). Pages compose components,
 * so a selector change is fixed in one place, not in every page that shows it.
 */
export abstract class BaseComponent {
  protected readonly page: Page;

  constructor(protected readonly ui: Ui) {
    this.page = ui.page;
  }

  /** The component's outer element. */
  abstract get root(): UiElement;

  /** Locator of the outer element, for finding things inside it. */
  protected abstract get container(): Locator;
}
