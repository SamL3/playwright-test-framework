import { ApiClient } from './apiClient';

/** Base class for service objects: gives every service the same client + JSON helper. */
export abstract class BaseService {
  constructor(protected readonly api: ApiClient) {}

  /** Assert the status and parse the JSON body. */
  protected json<T = any>(response: Parameters<ApiClient['json']>[0], expectedStatus = 200): Promise<T> {
    return this.api.json<T>(response, expectedStatus);
  }
}
