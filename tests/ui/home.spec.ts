import { test, expect } from '../../framework/fixtures';
import { HomePageData } from '../../test-data/ui.data';

test.describe('Home page', () => {
  test('has title', async ({ homePage }) => {
    await homePage.open();
    await homePage.expectTitle(HomePageData.titlePattern);
  });

  test('"Get started" opens the docs', async ({ homePage }) => {
    await homePage.open();
    await homePage.clickGetStarted();
    await homePage.expectUrl(HomePageData.getStartedUrlPattern);
  });

  test('main heading is visible', async ({ homePage }) => {
    await homePage.open();
    await expect(homePage.heading).toContainText(HomePageData.headingPattern);
  });
});
