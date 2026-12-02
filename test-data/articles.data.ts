import { Article } from '../framework/utils/dataFactory';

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
};
