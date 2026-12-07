import { Locator } from '@playwright/test';
import { BaseComponent } from '@ui/BaseComponent';

/** Server/validation errors shown above forms. */
export class ErrorMessages extends BaseComponent {
  protected get container(): Locator {
    return this.page.locator('.error-messages');
  }

  get root() {
    return this.ui.element('error messages', this.container);
  }

  texts(): Promise<string[]> {
    return this.ui.element('error lines', this.container.locator('li')).allTexts();
  }
}
