import { APIRequestContext, APIResponse, expect } from '@playwright/test';
import { config } from '../config/env';
import { Logger } from '../utils/logger';

export interface RequestOptions {
  data?: unknown;
  params?: Record<string, string | number | boolean>;
  headers?: Record<string, string>;
  auth?: boolean; // attach the Authorization header (default true)
}

/** Summary of one request/response pair (no headers, so no secrets). */
export interface Exchange {
  method: string;
  url: string;
  requestBody?: unknown;
  status: number;
  durationMs: number;
  responseBody?: string;
}

export interface ApiClientOptions {
  token?: string;
  /** Called after every request, e.g. to attach the exchange to the report. */
  onExchange?: (exchange: Exchange) => void | Promise<void>;
}

/**
 * Thin wrapper over Playwright's request context that adds:
 * base URL, default headers, auth, request/response logging and report hooks.
 */
export class ApiClient {
  private readonly log = new Logger('API');
  private token: string;
  private readonly onExchange?: ApiClientOptions['onExchange'];

  constructor(private readonly request: APIRequestContext, options: ApiClientOptions = {}) {
    this.token = options.token ?? config.apiToken;
    this.onExchange = options.onExchange;
  }

  setToken(token: string) { this.token = token; }

  get(path: string, opts: RequestOptions = {}) { return this.send('GET', path, opts); }
  post(path: string, opts: RequestOptions = {}) { return this.send('POST', path, opts); }
  put(path: string, opts: RequestOptions = {}) { return this.send('PUT', path, opts); }
  delete(path: string, opts: RequestOptions = {}) { return this.send('DELETE', path, opts); }

  /** Assert the status code and return the parsed JSON body. */
  async json<T = any>(response: APIResponse, expectedStatus = 200): Promise<T> {
    expect(response.status(), `Unexpected status for ${response.url()}`).toBe(expectedStatus);
    return (await response.json()) as T;
  }

  private async send(method: string, path: string, opts: RequestOptions): Promise<APIResponse> {
    const url = `${config.apiBaseUrl}${path}`;
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(opts.auth !== false && this.token ? { Authorization: this.token } : {}),
      ...opts.headers,
    };

    this.log.info(`${method} ${url}`, { params: opts.params, body: opts.data });
    const started = Date.now();
    const response = await this.request.fetch(url, {
      method,
      headers,
      data: opts.data,
      params: opts.params,
    });
    const durationMs = Date.now() - started;
    this.log.info(`<- ${response.status()} ${response.statusText()} (${durationMs} ms)`);

    const responseBody = await response.text();
    if (!response.ok()) this.log.warn('Non-OK response', responseBody);

    await this.onExchange?.({ method, url, requestBody: opts.data, status: response.status(), durationMs, responseBody });
    return response;
  }
}
