import { APIResponse, expect } from '@playwright/test';
import { ConduitApi } from '@conduit/api/conduitApi';
import { step } from '@conduit/checks/step';
import type { Role } from '@conduit/fixtures';
import { Article } from '@conduit/test-data/conduit.dataFactory';
import { AuthData } from '@conduit/test-data/users.data';

/** What someone without a valid login must not be able to do. */
export class AccessChecks {
  constructor(private readonly apiAs: (role: Role) => ConduitApi) {}

  profileNeedsLogin() {
    return step('Reading your own account without logging in is refused', async () => {
      this.expectUnauthenticated(await this.apiAs('anonymous').users.currentUserResponse());
    });
  }

  publishingNeedsLogin(article: Article) {
    return step('Publishing an article without logging in is refused', async () => {
      this.expectUnauthenticated(await this.apiAs('anonymous').articles.createArticleResponse(article));
    });
  }

  fakeTokenIsRefused(token = 'Token not-a-real-jwt') {
    return step('A made-up login token is refused', async () => {
      const visitor = this.apiAs('anonymous');
      visitor.client.setToken(token);
      const response = await visitor.users.currentUserResponse();
      expect(response.status()).toBeGreaterThanOrEqual(400);
      expect(response.status()).toBeLessThan(500);
    });
  }

  private expectUnauthenticated(response: APIResponse) {
    expect(response.status()).toBe(AuthData.unauthenticatedStatus);
  }
}
