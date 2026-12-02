import { config } from '../config/env';
import { Logger } from '../utils/logger';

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

  async connect() {
    let pg: any;
    try {
      pg = require('pg');
    } catch {
      throw new Error('Postgres driver missing. Run: npm i -D pg @types/pg');
    }
    this.pool = new pg.Pool(config.db);
    await this.pool.query('SELECT 1'); // fail fast on bad credentials
    this.log.info(`Connected to ${config.db.host}:${config.db.port}/${config.db.database}`);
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
export function createDbClient(): DbClient {
  return new PostgresClient();
}
