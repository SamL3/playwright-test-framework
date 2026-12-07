import { APIRequestContext } from '@playwright/test';
import { ApiClient, ApiClientOptions } from '@api/apiClient';
import { ConduitConfig } from '@conduit/conduit.config';
import { ArticlesApi } from '@conduit/api/services/articlesApi';
import { CommentsApi } from '@conduit/api/services/commentsApi';
import { ProfilesApi } from '@conduit/api/services/profilesApi';
import { TagsApi } from '@conduit/api/services/tagsApi';
import { UsersApi } from '@conduit/api/services/usersApi';

/**
 * Every Conduit service bound to one client (= one user, or anonymous when the token is empty).
 * Add a new API area here once and every test can reach it through `apiAs(role)`.
 */
export class ConduitApi {
  readonly client: ApiClient;
  readonly tags: TagsApi;
  readonly articles: ArticlesApi;
  readonly comments: CommentsApi;
  readonly users: UsersApi;
  readonly profiles: ProfilesApi;

  constructor(request: APIRequestContext, options: Partial<ApiClientOptions> = {}) {
    this.client = new ApiClient(request, { baseUrl: ConduitConfig.apiBaseUrl, ...options });
    this.tags = new TagsApi(this.client);
    this.articles = new ArticlesApi(this.client);
    this.comments = new CommentsApi(this.client);
    this.users = new UsersApi(this.client);
    this.profiles = new ProfilesApi(this.client);
  }
}
