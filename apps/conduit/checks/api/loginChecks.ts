import { expect } from '@playwright/test';
import { expectSchema } from '@core/utils/schema';
import { UserResponseSchema } from '@conduit/api/schemas/user.schema';
import { UsersApi } from '@conduit/api/services/usersApi';
import { step } from '@conduit/checks/step';
import { conduitSessions } from '@conduit/conduit.auth';
import { AuthData } from '@conduit/test-data/users.data';

export class LoginChecks {
  constructor(
    private readonly visitor: UsersApi,
    private readonly member: UsersApi,
  ) {}

  isRejected({ email, password }: { email: string; password: string }) {
    return step(`Logging in as "${email}" is refused`, async () => {
      const response = await this.visitor.loginResponse(email, password);
      expect(response.status()).toBeGreaterThanOrEqual(AuthData.rejectedStatusMin);
      expect(response.status()).toBeLessThanOrEqual(AuthData.rejectedStatusMax);
    });
  }

  succeedsWithAccount() {
    return step('Logging in with a real account returns the user and a token', async () => {
      const { email, password } = conduitSessions.credentials('user');
      const response = await this.visitor.loginResponse(email, password);
      expect(response.status()).toBe(200);
      expectSchema(UserResponseSchema, await response.json(), 'POST /users/login');
    });
  }

  savedSessionKnowsTheUser() {
    return step('A saved login still knows who the user is', async () => {
      const user = await this.member.currentUser();
      expect(user.username).toBeTruthy();
    });
  }
}
