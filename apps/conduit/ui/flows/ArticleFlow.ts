import { ConduitConfig } from '@conduit/conduit.config';
import type { ConduitApp } from '@conduit/ui/conduitApp';
import { Article } from '@conduit/test-data/conduit.dataFactory';

const segment = ConduitConfig.paths.articleUrlSegment;
const inUrl = new RegExp(segment.replace(/\//g, '\\/'));

export class ArticleFlow {
  constructor(private readonly app: ConduitApp) {}

  /** Publish an article through the editor form. Returns the slug taken from the new URL. */
  publishViaUi(article: Article): Promise<string> {
    const { app } = this;
    return app.ui.step(`Publish "${article.title}" through the editor`, async () => {
      await app.loadPage('editor');
      await app.editor.fillForm(article);
      await app.load({
        name: app.article.name,
        navigate: () => app.editor.publish.click(),
        expectLoaded: (options) => app.article.expectLoaded(options),
      });
      await app.article.heading.expectExactText(article.title);
      return decodeURIComponent(app.page.url().split(segment)[1]);
    });
  }

  /** Delete the open article through the UI. */
  deleteViaUi() {
    return this.app.ui.step('Delete the open article', async () => {
      await this.app.article.deleteButton.click();
      await this.app.ui.expectNotUrl(inUrl);
    });
  }
}
