import { BaseApp } from '@ui/BaseApp';
import { PageLoadTracker } from '@ui/pageLoadTracker';
import { Ui } from '@ui/Ui';
import { HomePage } from '@wwposts/ui/pages/HomePage';
import { SectionPage } from '@wwposts/ui/pages/SectionPage';

export type PageName = 'home' | 'events' | 'trails' | 'spots';

/** Facade over every WWPosts page for one browser page. A new page is added here once. */
export class WWPostsApp extends BaseApp<PageName> {
  readonly home: HomePage;
  readonly events: SectionPage;
  readonly trails: SectionPage;
  readonly spots: SectionPage;
  protected readonly pages: Record<PageName, HomePage | SectionPage>;

  constructor(ui: Ui, loads: PageLoadTracker) {
    super(ui, loads);
    this.home = new HomePage(ui);
    this.events = new SectionPage(ui, 'events');
    this.trails = new SectionPage(ui, 'trails');
    this.spots = new SectionPage(ui, 'spots');
    this.pages = { home: this.home, events: this.events, trails: this.trails, spots: this.spots };
  }
}
