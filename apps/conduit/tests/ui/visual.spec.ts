import { test } from '@conduit/fixtures';

// Excluded from normal runs. Create baselines once, then compare on later runs:
//   npm run test:visual -- --update-snapshots     (first time / intentional UI change)
//   npm run test:visual                           (compare)
// Baselines are per OS + browser, so generate them in the same environment CI uses.
test.describe('Visual regression', () => {
  test('login page looks the same', { tag: ['@visual', '@ui'] }, async ({ journey }) => {
    await journey.quality.loginPageLooksUnchanged();
  });
});
