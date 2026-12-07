import { BaseService } from '@api/baseService';
import { ConduitConfig } from '@conduit/conduit.config';

const { endpoints } = ConduitConfig;

export class CommentsApi extends BaseService {
  listResponse(slug: string) {
    return this.api.get(endpoints.comments(slug));
  }

  addResponse(slug: string, body: string) {
    return this.api.post(endpoints.comments(slug), { data: { comment: { body } } });
  }

  async add(slug: string, body: string) {
    return (await this.json(await this.addResponse(slug, body))).comment;
  }

  delete(slug: string, commentId: number) {
    return this.api.delete(endpoints.comment(slug, commentId));
  }
}
