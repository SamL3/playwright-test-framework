import { expect } from '@playwright/test';
import { Ui } from '@ui/Ui';
import { UiElement } from '@ui/UiElement';
import { ConduitConfig } from '@conduit/conduit.config';
import { ErrorMessages } from '@conduit/ui/components/ErrorMessages';
import { Article } from '@conduit/test-data/conduit.dataFactory';
import { ConduitBasePage } from './ConduitBasePage';

const { editor } = ConduitConfig.labels;

/** New / edit article form (requires a logged-in user). */
export class EditorPage extends ConduitBasePage {
  readonly name = 'Editor';
  protected path = ConduitConfig.paths.editor;

  readonly title: UiElement;
  readonly description: UiElement;
  readonly body: UiElement;
  readonly tags: UiElement;
  readonly publish: UiElement;
  readonly errors: ErrorMessages;

  constructor(ui: Ui) {
    super(ui);
    this.title = ui.element('Title field', this.page.getByPlaceholder(editor.titlePlaceholder));
    this.description = ui.element('Description field', this.page.getByPlaceholder(editor.descriptionPlaceholder));
    this.body = ui.element('Body field', this.page.getByPlaceholder(editor.bodyPlaceholder));
    this.tags = ui.element('Tags field', this.page.getByPlaceholder(editor.tagsPlaceholder));
    this.publish = ui.element('Publish button', this.page.getByRole('button', { name: editor.publishButton }));
    this.errors = new ErrorMessages(ui);
  }

  async expectLoaded(options: { timeout: number }) {
    await expect(this.title.locator).toBeVisible(options);
  }

  async fillForm(article: Article) {
    await this.title.fill(article.title);
    await this.description.fill(article.description);
    await this.body.fill(article.body);
    for (const tag of article.tagList ?? []) {
      await this.tags.fill(tag);
      await this.tags.press('Enter');
    }
  }
}
