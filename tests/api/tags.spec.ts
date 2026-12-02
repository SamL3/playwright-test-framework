import { test, expect } from '../../framework/fixtures';
import { TagsResponseSchema } from '../../framework/schemas/tags.schema';
import { expectSchema } from '../../framework/utils/schema';
import { TagsData } from '../../test-data/tags.data';

test.describe('Tags API', () => {
  test('GET /tags returns the expected first tag', async ({ articles, log }) => {
    log.step('Request tags');
    const response = await articles.getTagsResponse();
    const body = await response.json();

    log.step('Verify status and first tag');
    expect(response.status()).toBe(TagsData.expectedStatus);
    expect(body.tags[0]).toEqual(TagsData.expectedFirstTag);
  });

  test('GET /tags matches the response schema', async ({ articles }) => {
    const response = await articles.getTagsResponse();
    expectSchema(TagsResponseSchema, await response.json(), 'GET /tags');
  });

  test('tags can be filtered by length', async ({ articles, json, log }) => {
    const tags = await articles.getTags();
    const short = json.where(tags, (t: string) => t.length <= TagsData.shortTagMaxLength);

    log.info('Short tags', short);
    expect(short.length).toBeGreaterThan(0);
    expect(short.every((t: string) => t.length <= TagsData.shortTagMaxLength)).toBe(true);
  });
});
