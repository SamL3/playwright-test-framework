import { expect } from '@playwright/test';
import { CleanupRegistry } from '@core/cleanup/cleanupRegistry';
import { JsonUtils } from '@core/utils/jsonUtils';
import { expectSchema } from '@core/utils/schema';
import { ConduitApi } from '@conduit/api/conduitApi';
import { ProfileResponseSchema } from '@conduit/api/schemas/user.schema';
import { step } from '@conduit/checks/step';
import type { Role } from '@conduit/fixtures';

export class ProfileChecks {
  constructor(
    private readonly apiAs: (role: Role) => ConduitApi,
    private readonly cleanup: CleanupRegistry,
  ) {}

  isPublic() {
    return step("An author's profile is public and has the agreed shape", async () => {
      const visitor = this.apiAs('anonymous');
      const { articles } = await visitor.articles.list({ limit: 1 });
      const username = JsonUtils.get<string>(articles[0], 'author.username');
      const response = await visitor.profiles.getResponse(username);
      expect(response.status()).toBe(200);
      expectSchema(ProfileResponseSchema, await response.json(), 'GET /profiles/:username');
    });
  }

  /** The second user follows the first, then unfollows, which restores the state. */
  async canBeFollowedAndUnfollowed() {
    const second = this.apiAs('second');
    const { username } = await this.apiAs('user').users.currentUser();
    this.cleanup.add('unfollow', () => second.profiles.unfollowResponse(username));

    await step(`The second user can follow "${username}"`, async () => {
      const followed = await (await second.profiles.followResponse(username)).json();
      expect(followed.profile.following).toBe(true);
    });
    await step(`The second user can unfollow "${username}"`, async () => {
      const unfollowed = await (await second.profiles.unfollowResponse(username)).json();
      expect(unfollowed.profile.following).toBe(false);
    });
  }
}
