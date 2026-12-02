import { ApiClient } from '../apiClient';
import { Article } from '../../utils/dataFactory';

/**
 * Service object: one class per API area. Tests call business-level methods
 * and never repeat URLs or payload shapes.
 */
export class ArticlesApi {
  constructor(private readonly api: ApiClient) {}

  /** Raw response, for tests that check status codes or the schema. */
  getTagsResponse() {
    return this.api.get('/tags', { auth: false });
  }

  async getTags(): Promise<string[]> {
    const body = await this.api.json(await this.getTagsResponse());
    return body.tags;
  }

  /** Raw create response (body shape: { article: {...} }). */
  createArticleResponse(article: Article) {
    return this.api.post('/articles/', { data: { article } });
  }

  async createArticle(article: Article) {
    const body = await this.api.json(await this.createArticleResponse(article), 201);
    return body.article;
  }

  getArticleResponse(slug: string) {
    return this.api.get(`/articles/${slug}`);
  }

  async articleExists(slug: string): Promise<boolean> {
    return (await this.getArticleResponse(slug)).ok();
  }

  deleteArticle(slug: string) {
    return this.api.delete(`/articles/${slug}`);
  }
}
