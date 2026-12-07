import { PageLoadSettings } from '@core/config/env';
import { PageLoadTracker } from './pageLoadTracker';
import { Ui } from './Ui';

/** What a page must offer so it can be loaded. */
export interface LoadablePage {
  /** Shown in the report. */
  readonly name: string;
  /** Goes to the page: an address or a click. */
  navigate(): Promise<unknown>;
  /** Proves this page is the one on screen. */
  expectLoaded(options: { timeout: number }): Promise<unknown>;
}

/** The facade each application extends: `await app.loadPage('trails')`. */
export abstract class BaseApp<Name extends string> {
  protected abstract readonly pages: Record<Name, LoadablePage>;

  constructor(
    readonly ui: Ui,
    private readonly loads: PageLoadTracker,
  ) {}

  get page() {
    return this.ui.page;
  }

  /** Navigates, waits for the complete page, validates and reports it. `overrides` apply to this load only. */
  loadPage(name: Name, overrides?: Partial<PageLoadSettings>) {
    return this.load(this.pages[name], overrides);
  }

  /** The same for a destination that has no fixed name, such as one article or the result of a click. */
  async load(destination: LoadablePage, overrides?: Partial<PageLoadSettings>) {
    await this.ui.step(`Load ${destination.name} page`, () =>
      this.loads.measure(
        this.ui.titled(destination.name),
        () => destination.navigate(),
        (options) => destination.expectLoaded(options),
        overrides,
      ),
    );
  }
}
