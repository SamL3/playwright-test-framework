import { BaseService } from '@api/baseService';
import { ConduitConfig } from '@conduit/conduit.config';

const { endpoints } = ConduitConfig;

export class ProfilesApi extends BaseService {
  getResponse(username: string) {
    return this.api.get(endpoints.profile(username), { auth: false });
  }

  followResponse(username: string) {
    return this.api.post(endpoints.follow(username));
  }

  unfollowResponse(username: string) {
    return this.api.delete(endpoints.follow(username));
  }
}
