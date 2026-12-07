import { DbSettings } from '@core/config/env';
import { Logger } from '@core/utils/logger';

/**
 * Database-agnostic contract. Tests depend on this interface, so swapping
 * Postgres for MySQL/SQL Server/SQLite only means writing a new adapter.
 */
export interface DbClient {
  connect(): Promise<void>;
  query<T = Record<string, unknown>>(sql: string, params?: unknown[]): Promise<T[]>;
  disconnect(): Promise<void>;
}

/**
 * PostgreSQL adapter. Requires:  npm i -D pg @types/pg
 * `pg` is loaded lazily so the framework works without it when no DB is used.
 */
export class PostgresClient implements DbClient {
  private pool: any;
  private readonly log = new Logger('DB');

  constructor(private readonly settings: DbSettings) {}

  async connect() {
    let pg: any;
    try {
      // Lazy load: the driver is optional and only needed when a DB test runs.
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      pg = require('pg');
    } catch {
      throw new Error('Postgres driver missing. Run: npm i -D pg @types/pg');
    }
    this.pool = new pg.Pool(this.settings);
    await this.pool.query('SELECT 1'); // fail fast on bad credentials
    this.log.info(`Connected to ${this.settings.host}:${this.settings.port}/${this.settings.database}`);
  }

  /** Always use parameters ($1, $2) instead of string concatenation to avoid SQL injection. */
  async query<T = Record<string, unknown>>(sql: string, params: unknown[] = []): Promise<T[]> {
    this.log.debug(`SQL: ${sql}`, params);
    const result = await this.pool.query(sql, params);
    return result.rows as T[];
  }

  async disconnect() {
    await this.pool?.end();
    this.log.info('Disconnected');
  }
}

/** Single place to switch database engines. */
export function createDbClient(settings: DbSettings): DbClient {
  return new PostgresClient(settings);
}
