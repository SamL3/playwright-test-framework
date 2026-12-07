import { expect } from '@playwright/test';
import { JsonUtils } from '@core/utils/jsonUtils';
import { expectSchema } from '@core/utils/schema';
import { CommentResponseSchema } from '@conduit/api/schemas/user.schema';
import { CommentsApi } from '@conduit/api/services/commentsApi';
import { ArticleChecks } from '@conduit/checks/api/articleChecks';
import { step } from '@conduit/checks/step';

export class CommentChecks {
  constructor(
    private readonly comments: CommentsApi,
    private readonly articles: ArticleChecks,
  ) {}

  async canBeAddedListedAndRemoved(text: string) {
    const article = await this.articles.createTemporary();

    const id = await step(`Add the comment "${text}"`, async () => {
      const body = await (await this.comments.addResponse(article.slug, text)).json();
      expectSchema(CommentResponseSchema, body, 'POST comment');
      return body.comment.id as number;
    });
    await step('The comment is listed under the article', async () => {
      const list = await (await this.comments.listResponse(article.slug)).json();
      expect(JsonUtils.pluck<unknown, string>(list.comments, 'body')).toContain(text);
    });
    await step('The comment can be removed', async () => {
      expect((await this.comments.delete(article.slug, id)).ok()).toBeTruthy();
    });
  }
}
