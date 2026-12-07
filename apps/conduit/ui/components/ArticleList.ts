import { expect, Locator } from '@playwright/test';
import { BaseComponent } from '@ui/BaseComponent';

/** The list of article previews shown on the home and profile pages. */
export class ArticleList extends BaseComponent {
  protected get container(): Locator {
    return this.page.locator('app-article-list, app-article-preview').first();
  }

  get root() {
    return this.ui.element('article list', this.container);
  }

  private get items(): Locator {
    return this.page.locator('app-article-preview');
  }

  get previews() {
    return this.ui.element('article previews', this.items);
  }

  previewByTitle(title: string) {
    return this.ui.element(
      `preview of "${title}"`,
      this.items.filter({ has: this.page.getByRole('heading', { name: title, exact: true }) }),
    );
  }

  /** Waits for at least one preview, then returns how many are shown. */
  async count(): Promise<number> {
    await this.ui.element('first article preview', this.items.first()).expectVisible();
    return this.previews.count();
  }

  titles(): Promise<string[]> {
    return this.ui.element('article titles', this.items.locator('h1')).allTexts();
  }

  /** The link that opens the article at `index`. */
  link(index: number) {
    return this.ui.element(`article ${index + 1} in the feed`, this.items.nth(index).locator('.preview-link'));
  }

  pageButton(pageNumber: number) {
    return this.ui.element(
      `page ${pageNumber} button`,
      this.page.locator('.pagination .page-link', { hasText: String(pageNumber) }),
    );
  }

  /** Retries until the list has re-rendered with a filter applied (it briefly still shows the old feed). */
  expectAllTagged(tag: string) {
    return this.ui.step(`Expect every article to be tagged "${tag}"`, () =>
      expect(async () => {
        const total = await this.items.count();
        expect(total).toBeGreaterThan(0);
        for (let i = 0; i < total; i++) {
          const tags = await this.items.nth(i).locator('.tag-list li').allInnerTexts();
          expect(tags.map((t) => t.trim())).toContain(tag);
        }
      }).toPass({ timeout: this.ui.settings.timeoutMs }),
    );
  }
}
