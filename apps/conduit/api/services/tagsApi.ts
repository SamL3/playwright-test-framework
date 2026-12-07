import { BaseService } from '@api/baseService';
import { ConduitConfig } from '@conduit/conduit.config';

export class TagsApi extends BaseService {
  /** Raw response, for tests that check status codes or the schema. */
  getTagsResponse() {
    return this.api.get(ConduitConfig.endpoints.tags, { auth: false });
  }

  async getTags(): Promise<string[]> {
    return (await this.json(await this.getTagsResponse())).tags;
  }
}
