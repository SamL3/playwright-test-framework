import { needsAccount, test } from '@conduit/fixtures';
import { PerfData } from '@conduit/test-data/perf.data';

// Small, polite concurrency checks. For real load use k6 (see /perf).
test.describe('Many users at once', () => {
  test('the tag list holds up', { tag: ['@perf', '@api'] }, async ({ check }) => {
    await check.load.tagsHoldUp(PerfData.tagsConcurrency);
  });

  test('an oversized run is blocked', { tag: ['@perf', '@security'] }, async ({ check }) => {
    await check.load.oversizedRunIsBlocked(PerfData.blockedRun);
  });

  test.describe('with an account', () => {
    needsAccount('user');

    test('articles created at once stay separate', { tag: ['@perf', '@api'] }, async ({ check }) => {
      await check.load.simultaneousArticlesStayUnique(PerfData.concurrentCreate);
    });
  });
});
