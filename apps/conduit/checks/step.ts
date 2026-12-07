import { test } from '@playwright/test';
import { Logger } from '@core/utils/logger';

const log = new Logger('Check');

/** A step worded for a non-technical reader: it appears in the report and in the log. */
export function step<T>(title: string, body: () => T | Promise<T>): Promise<T> {
  return test.step(title, async () => {
    log.step(title);
    return body();
  });
}
