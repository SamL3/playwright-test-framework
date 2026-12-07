import { expect } from '@playwright/test';
import { expectSchema } from '@core/utils/schema';
import { TagsResponseSchema } from '@conduit/api/schemas/tags.schema';
import { TagsApi } from '@conduit/api/services/tagsApi';
import { step } from '@conduit/checks/step';
import { TagsData } from '@conduit/test-data/tags.data';

export class TagChecks {
  constructor(private readonly tags: TagsApi) {}

  firstIs(tag: string, status = TagsData.expectedStatus) {
    return step(`The first popular tag is "${tag}"`, async () => {
      const response = await this.tags.getTagsResponse();
      const body = await response.json();
      expect(response.status()).toBe(status);
      expect(body.tags[0]).toEqual(tag);
    });
  }

  matchContract() {
    return step('The tag list has the agreed shape', async () => {
      const response = await this.tags.getTagsResponse();
      expectSchema(TagsResponseSchema, await response.json(), 'GET /tags');
    });
  }

  includeShortOnes(maxLength: number) {
    return step(`There are tags of ${maxLength} characters or fewer`, async () => {
      const short = (await this.tags.getTags()).filter((tag) => tag.length <= maxLength);
      expect(short.length).toBeGreaterThan(0);
    });
  }
}
