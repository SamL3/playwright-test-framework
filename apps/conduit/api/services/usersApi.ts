import { BaseService } from '@api/baseService';
import { ConduitConfig } from '@conduit/conduit.config';

const { endpoints } = ConduitConfig;

export class UsersApi extends BaseService {
  /** Login never needs an Authorization header. */
  loginResponse(email: string, password: string) {
    return this.api.post(endpoints.login, { data: { user: { email, password } }, auth: false });
  }

  registerResponse(username: string, email: string, password: string) {
    return this.api.post(endpoints.register, { data: { user: { username, email, password } }, auth: false });
  }

  currentUserResponse() {
    return this.api.get(endpoints.currentUser);
  }

  async currentUser() {
    return (await this.json(await this.currentUserResponse())).user;
  }
}
