import { Locator } from '@playwright/test';
import { BaseComponent } from '@ui/BaseComponent';

export class TagsSidebar extends BaseComponent {
  protected get container(): Locator {
    return this.page.locator('.sidebar');
  }

  get root() {
    return this.ui.element('tags sidebar', this.container);
  }

  private get pills(): Locator {
    return this.container.locator('.tag-pill');
  }

  tag(name: string) {
    return this.ui.element(`"${name}" tag`, this.pills.filter({ hasText: name }).first());
  }

  async names(): Promise<string[]> {
    await this.ui.element('first popular tag', this.pills.first()).expectVisible();
    return this.ui.element('popular tags', this.pills).allTexts();
  }
}
