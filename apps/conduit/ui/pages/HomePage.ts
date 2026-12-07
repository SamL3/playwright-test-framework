import { expect } from '@playwright/test';
import { Ui } from '@ui/Ui';
import { UiElement } from '@ui/UiElement';
import { ConduitConfig } from '@conduit/conduit.config';
import { ArticleList } from '@conduit/ui/components/ArticleList';
import { FeedTabs } from '@conduit/ui/components/FeedTabs';
import { TagsSidebar } from '@conduit/ui/components/TagsSidebar';
import { ConduitBasePage } from './ConduitBasePage';

/** Conduit home page: feed tabs, article list and popular-tags sidebar. */
export class HomePage extends ConduitBasePage {
  readonly name = 'Home';
  protected path = ConduitConfig.paths.home;

  readonly feedTabs: FeedTabs;
  readonly articles: ArticleList;
  readonly tagsSidebar: TagsSidebar;
  readonly banner: UiElement;

  constructor(ui: Ui) {
    super(ui);
    this.feedTabs = new FeedTabs(ui);
    this.articles = new ArticleList(ui);
    this.tagsSidebar = new TagsSidebar(ui);
    this.banner = ui.element('banner', this.page.locator('.banner'));
  }

  /** The feed may legitimately be empty, so no article is required here. */
  async expectLoaded(options: { timeout: number }) {
    await expect(this.nav.root.locator).toBeVisible(options);
    await expect(this.feedTabs.root.locator).toBeVisible(options);
  }

  filterByTag(tag: string) {
    return this.tagsSidebar.tag(tag).click();
  }
}
