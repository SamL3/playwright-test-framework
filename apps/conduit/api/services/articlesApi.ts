import { BaseService } from '@api/baseService';
import { ConduitConfig } from '@conduit/conduit.config';
import { Article } from '@conduit/test-data/conduit.dataFactory';

const { endpoints } = ConduitConfig;

export interface ArticleListParams {
  limit?: number;
  offset?: number;
  tag?: string;
  author?: string;
  favorited?: string;
}

/**
 * Service object: one class per API area. Tests call business-level methods
 * and never repeat URLs or payload shapes.
 */
export class ArticlesApi extends BaseService {
  // ---- Read ----
  listResponse(params: ArticleListParams = {}) {
    return this.api.get(endpoints.articles, { params: params as Record<string, string | number>, auth: false });
  }

  async list(params: ArticleListParams = {}): Promise<{ articles: any[]; articlesCount: number }> {
    return this.json(await this.listResponse(params));
  }

  getArticleResponse(slug: string) {
    return this.api.get(endpoints.article(slug));
  }

  async getArticle(slug: string) {
    return (await this.json(await this.getArticleResponse(slug))).article;
  }

  async articleExists(slug: string): Promise<boolean> {
    return (await this.getArticleResponse(slug)).ok();
  }

  // ---- Write (needs auth) ----
  /** Raw create response (body shape: { article: {...} }). */
  createArticleResponse(article: Article) {
    return this.api.post(endpoints.createArticle, { data: { article } });
  }

  async createArticle(article: Article) {
    return (await this.json(await this.createArticleResponse(article), 201)).article;
  }

  updateArticleResponse(slug: string, changes: Partial<Article>) {
    return this.api.put(endpoints.article(slug), { data: { article: changes } });
  }

  async updateArticle(slug: string, changes: Partial<Article>) {
    return (await this.json(await this.updateArticleResponse(slug, changes))).article;
  }

  deleteArticle(slug: string) {
    return this.api.delete(endpoints.article(slug));
  }

  favoriteResponse(slug: string) {
    return this.api.post(endpoints.favorite(slug));
  }

  unfavoriteResponse(slug: string) {
    return this.api.delete(endpoints.favorite(slug));
  }
}
