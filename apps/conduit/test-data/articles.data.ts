import { Article } from '@conduit/test-data/conduit.dataFactory';

/** Fixed article used when a test needs exact, predictable values. */
export const STATIC_ARTICLE: Article = {
  title: 'Test Article',
  description: 'Test Description',
  body: 'Test Body',
};

export const ArticlesData = {
  createdStatus: 201,
  /** How long to wait for a new article to become readable. */
  availabilityTimeoutMs: 10_000,
  unknownSlug: 'this-article-does-not-exist-xyz',
  /** Default page size used by the web app's feed. */
  feedPageSize: 10,
};

/** Data-driven cases for GET /articles?limit=N */
export const LIST_LIMIT_CASES = [{ limit: 1 }, { limit: 3 }, { limit: 5 }];

export const CommentData = {
  text: 'Automated test comment',
};
