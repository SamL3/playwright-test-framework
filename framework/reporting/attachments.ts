import { TestInfo } from '@playwright/test';

/** Attach JSON to the HTML report so a failure shows exactly what was sent/received. */
export async function attachJson(testInfo: TestInfo, name: string, data: unknown) {
  await testInfo.attach(name, {
    body: JSON.stringify(data, null, 2),
    contentType: 'application/json',
  });
}

/** Attach plain text (e.g. the per-test log). */
export async function attachText(testInfo: TestInfo, name: string, text: string) {
  await testInfo.attach(name, { body: text, contentType: 'text/plain' });
}
