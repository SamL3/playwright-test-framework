import { Locator } from '@playwright/test';
import { BaseComponent } from '@ui/BaseComponent';

export class FeedTabs extends BaseComponent {
  protected get container(): Locator {
    return this.page.locator('.feed-toggle');
  }

  get root() {
    return this.ui.element('feed tabs', this.container);
  }

  tab(name: string) {
    return this.ui.element(`"${name}" feed tab`, this.container.locator('.nav-link', { hasText: name }));
  }

  /** Visible tab labels (a tag filter adds an extra tab). */
  labels(): Promise<string[]> {
    return this.ui.element('visible feed tabs', this.container.locator('.nav-item:visible .nav-link')).allTexts();
  }
}
