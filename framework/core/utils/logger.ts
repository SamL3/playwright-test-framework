import fs from 'fs';
import path from 'path';
import { config } from '@core/config/env';

const LEVELS = { debug: 0, info: 1, warn: 2, error: 3, silent: 4 } as const;
type Level = keyof typeof LEVELS;

/**
 * Small dependency-free logger: timestamped, levelled, optional file output.
 * Create one per test/component with a name so log lines are easy to trace:
 *   const log = new Logger('Articles API');
 */
export class Logger {
  private static logFile?: string;

  constructor(private readonly name = 'test') {}

  debug(msg: string, data?: unknown) {
    this.write('debug', msg, data);
  }
  info(msg: string, data?: unknown) {
    this.write('info', msg, data);
  }
  warn(msg: string, data?: unknown) {
    this.write('warn', msg, data);
  }
  error(msg: string, data?: unknown) {
    this.write('error', msg, data);
  }

  /** Logs a named step, handy for reading a test as a story. */
  step(msg: string) {
    this.write('info', `STEP: ${msg}`);
  }

  /** Child logger that keeps the parent name as a prefix. */
  child(name: string) {
    return new Logger(`${this.name}:${name}`);
  }

  private write(level: Level, msg: string, data?: unknown) {
    const threshold = LEVELS[config.logLevel as Level] ?? LEVELS.info;
    if (LEVELS[level] < threshold) return;

    const body = data === undefined ? '' : ' ' + Logger.safeStringify(data);
    const line = `${new Date().toISOString()} [${level.toUpperCase()}] [${this.name}] ${msg}${body}`;

    (level === 'error' ? console.error : level === 'warn' ? console.warn : console.log)(line);
    if (config.logToFile) Logger.appendToFile(line);
    Logger.listeners.forEach((fn) => fn(line));
  }

  private static listeners = new Set<(line: string) => void>();

  /** Receive every log line (used to attach the per-test log to the report). Returns an unsubscribe function. */
  static subscribe(fn: (line: string) => void): () => void {
    Logger.listeners.add(fn);
    return () => Logger.listeners.delete(fn);
  }

  private static appendToFile(line: string) {
    if (!Logger.logFile) {
      fs.mkdirSync(config.logDir, { recursive: true });
      Logger.logFile = path.join(config.logDir, `test-${new Date().toISOString().slice(0, 10)}.log`);
    }
    fs.appendFileSync(Logger.logFile, line + '\n');
  }

  /** Stringify that survives circular references and masks secrets. */
  private static safeStringify(data: unknown): string {
    const seen = new WeakSet();
    return JSON.stringify(data, (key, value) => {
      if (/token|password|authorization|secret/i.test(key)) return '***';
      if (typeof value === 'object' && value !== null) {
        if (seen.has(value)) return '[Circular]';
        seen.add(value);
      }
      return value;
    });
  }
}
