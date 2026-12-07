import { ConduitConfig } from '@conduit/conduit.config';

const { nav } = ConduitConfig.labels;

/** Static data used by the web UI tests. */
export const HomePageData = {
  titlePattern: /Conduit/,
  guestNavLinks: [nav.home, nav.signIn, nav.signUp],
  memberNavLinks: [nav.home, nav.newArticle, nav.settings],
  feedTabs: ['Your Feed', 'Global Feed'],
};

/** Response the app receives when we mock the tags and articles endpoints. */
export const MockedApi = {
  tags: ['mock-tag-one', 'mock-tag-two'],
  article: {
    slug: 'mocked-article-1',
    title: 'Mocked Article Title',
    description: 'Mocked description',
    body: 'Mocked body',
    tagList: ['mock-tag-one'],
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
    favorited: false,
    favoritesCount: 7,
    author: { username: 'mock-author', bio: null, image: '', following: false },
  },
};

/** Accessibility: fail only on these impact levels (others are attached to the report). */
export const A11yData = {
  failOnImpact: ['critical'] as string[],
  pages: ['home', 'login'] as const,
  /**
   * Known defects in the site, by page. They are still attached to the report but do not fail the run;
   * any OTHER blocking violation does. Remove an entry when the site fixes it.
   */
  knownIssues: {
    // Author avatar images in the article feed have no alt text (axe "image-alt", critical).
    home: ['image-alt'],
  } as Record<string, string[]>,
};
