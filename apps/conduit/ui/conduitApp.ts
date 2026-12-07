import { PageLoadSettings } from '@core/config/env';
import { BaseApp, LoadablePage } from '@ui/BaseApp';
import { PageLoadTracker } from '@ui/pageLoadTracker';
import { Ui } from '@ui/Ui';
import { ArticleFlow } from '@conduit/ui/flows/ArticleFlow';
import { AuthFlow } from '@conduit/ui/flows/AuthFlow';
import { ArticlePage } from '@conduit/ui/pages/ArticlePage';
import { EditorPage } from '@conduit/ui/pages/EditorPage';
import { HomePage } from '@conduit/ui/pages/HomePage';
import { LoginPage } from '@conduit/ui/pages/LoginPage';
import { ProfilePage } from '@conduit/ui/pages/ProfilePage';
import { RegisterPage } from '@conduit/ui/pages/RegisterPage';
import { SettingsPage } from '@conduit/ui/pages/SettingsPage';

export type PageName = 'home' | 'login' | 'register' | 'editor' | 'settings';

/**
 * Facade over everything UI for one browser page (= one user).
 * Tests get an `app` and reach pages and flows from it:
 *     await app.loadPage('home');   await app.flows.article.publishViaUi(article);
 * Add a new page or flow here once and every test can use it.
 */
export class ConduitApp extends BaseApp<PageName> {
  readonly home: HomePage;
  readonly login: LoginPage;
  readonly register: RegisterPage;
  readonly settings: SettingsPage;
  readonly profile: ProfilePage;
  readonly editor: EditorPage;
  readonly article: ArticlePage;
  readonly flows: { auth: AuthFlow; article: ArticleFlow };
  protected readonly pages: Record<PageName, LoadablePage>;

  constructor(ui: Ui, loads: PageLoadTracker) {
    super(ui, loads);
    this.home = new HomePage(ui);
    this.login = new LoginPage(ui);
    this.register = new RegisterPage(ui);
    this.settings = new SettingsPage(ui);
    this.profile = new ProfilePage(ui);
    this.editor = new EditorPage(ui);
    this.article = new ArticlePage(ui);
    this.pages = {
      home: this.home,
      login: this.login,
      register: this.register,
      editor: this.editor,
      settings: this.settings,
    };
    this.flows = { auth: new AuthFlow(this), article: new ArticleFlow(this) };
  }

  /** Goes to the settings page the way a user does: through the nav bar. */
  openSettings(overrides?: Partial<PageLoadSettings>) {
    return this.load(
      {
        name: this.settings.name,
        navigate: () => this.home.nav.settingsLink.click(),
        expectLoaded: (options) => this.settings.expectLoaded(options),
      },
      overrides,
    );
  }

  /** Opens the logged-in user's profile through the nav bar. */
  openProfile(username: string, overrides?: Partial<PageLoadSettings>) {
    return this.load(
      {
        name: this.profile.name,
        navigate: () => this.home.nav.userLink(username).click(),
        expectLoaded: (options) => this.profile.expectLoaded(options),
      },
      overrides,
    );
  }

  loadArticle(slug: string, overrides?: Partial<PageLoadSettings>) {
    return this.load(this.article.bySlug(slug), overrides);
  }

  /** Clicks an article in the home feed and waits for its page. */
  openArticleFromFeed(index: number, overrides?: Partial<PageLoadSettings>) {
    return this.load(
      {
        name: this.article.name,
        navigate: () => this.home.articles.link(index).click(),
        expectLoaded: (options) => this.article.expectLoaded(options),
      },
      overrides,
    );
  }
}
