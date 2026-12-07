import { test } from '@conduit/fixtures';
import { TagsData } from '@conduit/test-data/tags.data';

test.describe('Tags', () => {
  test('the first popular tag is as expected', { tag: ['@smoke', '@api'] }, async ({ check }) => {
    await check.tags.firstIs(TagsData.expectedFirstTag);
  });

  test('the tag list has the agreed shape', { tag: ['@contract', '@api'] }, async ({ check }) => {
    await check.tags.matchContract();
  });

  test('there are short tags', { tag: '@api' }, async ({ check }) => {
    await check.tags.includeShortOnes(TagsData.shortTagMaxLength);
  });
});
