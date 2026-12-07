import { expect } from '@playwright/test';
import { LoadablePage } from '@ui/BaseApp';
import { Ui } from '@ui/Ui';
import { UiElement } from '@ui/UiElement';
import { ConduitConfig } from '@conduit/conduit.config';
import { ConduitBasePage } from './ConduitBasePage';

const { article } = ConduitConfig.labels;

/** A single article view. */
export class ArticlePage extends ConduitBasePage {
  readonly name = 'Article';
  protected path = ConduitConfig.paths.articleUrlSegment;

  readonly heading: UiElement;
  readonly content: UiElement;
  readonly author: UiElement;
  readonly tagList: UiElement;
  readonly deleteButton: UiElement;
  readonly commentInput: UiElement;
  readonly postCommentButton: UiElement;

  constructor(ui: Ui) {
    super(ui);
    const { page } = this;
    this.heading = ui.element('article heading', page.locator('.banner h1'));
    this.content = ui.element('article content', page.locator('.article-content'));
    this.author = ui.element('article author', page.locator('.article-meta .author').first());
    this.tagList = ui.element('article tags', page.locator('.tag-list li'));
    this.deleteButton = ui.element(
      'Delete Article button',
      page.getByRole('button', { name: article.deleteButton }).first(),
    );
    this.commentInput = ui.element('comment field', page.getByPlaceholder(article.commentPlaceholder));
    this.postCommentButton = ui.element(
      'Post Comment button',
      page.getByRole('button', { name: article.postCommentButton }),
    );
  }

  async expectLoaded(options: { timeout: number }) {
    await expect(this.page).toHaveURL((url) => url.pathname.includes(ConduitConfig.paths.articleUrlSegment), options);
    await expect(this.heading.locator).toBeVisible(options);
  }

  /** The article with this slug, as something that can be loaded. */
  bySlug(slug: string): LoadablePage {
    return {
      name: this.name,
      navigate: () => this.page.goto(ConduitConfig.paths.article(slug)),
      expectLoaded: (options) => this.expectLoaded(options),
    };
  }

  async postComment(text: string) {
    await this.commentInput.fill(text);
    await this.postCommentButton.click();
  }

  comment(text: string) {
    return this.ui.element(
      `comment "${text}"`,
      this.page.locator('app-article-comment, .card').filter({ hasText: text }).first(),
    );
  }
}
