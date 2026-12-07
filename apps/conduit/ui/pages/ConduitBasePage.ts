import { BasePage } from '@ui/BasePage';
import { Ui } from '@ui/Ui';
import { NavBar } from '@conduit/ui/components/NavBar';

/** Base for every Conduit page: adds the nav bar that all of them share. */
export abstract class ConduitBasePage extends BasePage {
  readonly nav: NavBar;

  constructor(ui: Ui) {
    super(ui);
    this.nav = new NavBar(ui);
  }
}
