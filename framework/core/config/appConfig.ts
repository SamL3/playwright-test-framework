/**
 * What every application's config file (apps/<name>/<name>.config.ts) must provide.
 * The framework reads only these; everything else in that file is private to the app.
 */
export interface AppConfig {
  name: string;
  apiBaseUrl: string;
  webBaseUrl: string;
}
