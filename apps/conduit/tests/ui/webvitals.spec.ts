import { test } from '@conduit/fixtures';

test.describe('Page speed', () => {
  test('the home page loads quickly', { tag: ['@perf', '@ui'] }, async ({ journey }) => {
    await journey.quality.homePageLoadsQuickly();
  });
});
