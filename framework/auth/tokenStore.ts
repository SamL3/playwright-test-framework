import fs from 'fs';
import path from 'path';
import { config } from '../config/env';

/** Persists the API auth header value between global setup and the tests. */
export const TokenStore = {
  save(token: string) {
    fs.mkdirSync(path.dirname(config.authFile), { recursive: true });
    fs.writeFileSync(config.authFile, JSON.stringify({ token }), 'utf-8');
  },

  /** Saved token (from login) first, then the static API_TOKEN, else empty. */
  read(): string {
    try {
      return JSON.parse(fs.readFileSync(config.authFile, 'utf-8')).token ?? config.apiToken;
    } catch {
      return config.apiToken;
    }
  },
};
