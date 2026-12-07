import { test as base, expect } from '@fixtures/base';
import { WWPostsApp } from '@wwposts/ui/wwpostsApp';

interface WWPostsFixtures {
  /** Pages of the site, bound to the default browser page. */
  app: WWPostsApp;
}

/** The fixtures WWPosts tests import. Built on the generic ones (log, ui, loads, data, json, cleanup, db). */
export const test = base.extend<WWPostsFixtures>({
  app: async ({ ui, loads }, use) => use(new WWPostsApp(ui, loads)),
});

export { expect };
