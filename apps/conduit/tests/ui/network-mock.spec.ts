import { test } from '@conduit/fixtures';

// The server's answers are replaced in the browser, so these are fast and fully predictable.
test.describe('Home page with prepared data', () => {
  test('shows the tags it is given', { tag: ['@ui', '@mock'] }, async ({ journey }) => {
    await journey.home.showsMockedTags();
  });

  test('shows the article it is given', { tag: ['@ui', '@mock'] }, async ({ journey }) => {
    await journey.home.showsMockedArticle();
  });

  test('copes with no articles', { tag: ['@ui', '@mock'] }, async ({ journey }) => {
    await journey.home.copesWithEmptyFeed();
  });
});
