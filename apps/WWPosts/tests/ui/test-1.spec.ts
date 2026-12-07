import { test } from '@wwposts/fixtures';
import { HomePageData } from '@wwposts/test-data/ui.data';

// Overrides for this script. Delete a line to fall back to the environment or framework default.
test.use({
  pageLoad: { timeoutMs: 30_000, settleMs: 0 },
  actions: { timeoutMs: 10_000, screenshot: false },
  // The "Recent activity" feed scrolls forever, so a card is never stable enough to click.
  // The site stops the motion for users who ask for reduced motion.
  contextOptions: { reducedMotion: 'reduce' },
});

test('home feed, full screen switch and section navigation work', async ({ app }) => {
  const { home, spots } = app;

  await app.loadPage('home', { settleMs: 0 });

  await home.menuButton.click();
  await home.menuButton.click();
  await home.menuButton.click();

  const title = await home.openFirstActivityCard();
  await home.detailsButton(title).expectVisible();
  await home.title.expectText('World Wide Posts');
  await home.tagline.click();
  await home.globe.expectSnapshot(HomePageData.globeSnapshot);

  // Full Screen hides the navigation, so check that and switch it back off before using the links.
  await home.fullScreenSwitch.check();
  await home.eventsLink.expectHidden();
  await home.fullScreenSwitch.uncheck();

  await app.loadPage('events');
  await app.loadPage('trails');
  await app.loadPage('spots');

  await spots.breadcrumb.expectText('Spots');
  await spots.nothingNearby.expectCount(0);
});
