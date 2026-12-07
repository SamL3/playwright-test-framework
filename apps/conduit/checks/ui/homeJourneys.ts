import { expect } from '@playwright/test';
import { step } from '@conduit/checks/step';
import type { ConduitApp } from '@conduit/ui/conduitApp';
import { ArticlesData } from '@conduit/test-data/articles.data';
import { HomePageData, MockedApi } from '@conduit/test-data/ui.data';

/** What a visitor sees on the home page. */
export class HomeJourneys {
  constructor(private readonly app: ConduitApp) {}

  showsTitle(title = HomePageData.titlePattern) {
    return this.onHome('The browser tab shows the site name', () => this.app.home.expectTitle(title));
  }

  offersSignInAndSignUp(links = HomePageData.guestNavLinks) {
    return this.onHome('A visitor is offered Sign in and Sign up, but not New Article', async () => {
      for (const name of links) await this.app.home.nav.link(name).expectVisible();
      await this.app.home.nav.newArticleLink.expectHidden();
    });
  }

  showsAPageOfArticles(pageSize = ArticlesData.feedPageSize) {
    return this.onHome(`The feed shows between 1 and ${pageSize} articles`, async () => {
      const count = await this.app.home.articles.count();
      expect(count).toBeGreaterThan(0);
      expect(count).toBeLessThanOrEqual(pageSize);
    });
  }

  listsTag(tag: string) {
    return this.onHome(`"${tag}" is among the popular tags`, async () => {
      expect(await this.app.home.tagsSidebar.names()).toContain(tag);
    });
  }

  filtersByTag(tag: string) {
    return this.onHome(`Clicking "${tag}" shows only articles with that tag`, async () => {
      await this.app.home.filterByTag(tag);
      await this.app.home.feedTabs.tab(tag).expectVisible();
      await this.app.home.articles.expectAllTagged(tag);
    });
  }

  opensArticleFromFeed(position = 1) {
    return this.onHome(`Opening article ${position} shows the same title`, async () => {
      await this.app.home.articles.count();
      const titles = await this.app.home.articles.titles();
      await this.app.openArticleFromFeed(position - 1);
      await this.app.article.heading.expectExactText(titles[position - 1]);
    });
  }

  // ---- With the site's data replaced in the browser, so the result is fully predictable ----

  showsMockedTags(tags = MockedApi.tags) {
    return step('The popular tags are the ones the server sends', async () => {
      await this.app.page.route('**/api/tags', (route) => route.fulfill({ json: { tags } }));
      await this.app.loadPage('home');
      expect(await this.app.home.tagsSidebar.names()).toEqual(tags);
    });
  }

  showsMockedArticle(article = MockedApi.article) {
    return step('The feed shows the article the server sends', async () => {
      await this.serveArticles([article]);
      await this.app.loadPage('home');
      await this.app.home.articles.previews.expectCount(1);
      expect(await this.app.home.articles.titles()).toEqual([article.title]);
    });
  }

  copesWithEmptyFeed() {
    return step('With no articles, the home page still works', async () => {
      await this.serveArticles([]);
      await this.app.loadPage('home');
      await this.app.home.articles.previews.expectCount(0);
      await this.app.home.nav.homeLink.expectVisible();
    });
  }

  private serveArticles(articles: unknown[]) {
    return this.app.page.route(/\/api\/articles\?/, (route) =>
      route.fulfill({ json: { articles, articlesCount: articles.length } }),
    );
  }

  private onHome(title: string, body: () => Promise<unknown>) {
    return step(title, async () => {
      await this.app.loadPage('home');
      await body();
    });
  }
}
