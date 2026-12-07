import { test } from '@conduit/fixtures';
import { TagsData } from '@conduit/test-data/tags.data';

test.describe('Home page (visitor)', () => {
  test('shows the site name', { tag: ['@smoke', '@ui'] }, async ({ journey }) => {
    await journey.home.showsTitle();
  });

  test('offers sign in and sign up', { tag: ['@smoke', '@ui'] }, async ({ journey }) => {
    await journey.home.offersSignInAndSignUp();
  });

  test('shows a page of articles', { tag: ['@smoke', '@ui'] }, async ({ journey }) => {
    await journey.home.showsAPageOfArticles();
  });

  test('lists popular tags', { tag: ['@ui'] }, async ({ journey }) => {
    await journey.home.listsTag(TagsData.knownTag);
  });

  test('can be filtered by tag', { tag: ['@regression', '@ui'] }, async ({ journey }) => {
    await journey.home.filtersByTag(TagsData.knownTag);
  });

  test('opens an article from the feed', { tag: ['@regression', '@ui'] }, async ({ journey }) => {
    await journey.home.opensArticleFromFeed(1);
  });
});
