import { test } from '@conduit/fixtures';
import { A11yData } from '@conduit/test-data/ui.data';

test.describe('Accessibility', () => {
  for (const name of A11yData.pages) {
    test(`the ${name} page is accessible`, { tag: ['@a11y', '@ui'] }, async ({ journey }) => {
      await journey.quality.isAccessible(name);
    });
  }
});
