import { Logger } from '@core/utils/logger';

type Task = { name: string; run: () => Promise<unknown> };

/**
 * Tracks everything a test creates and removes it afterwards, even if the test
 * failed. Tasks run in reverse order (last created, first deleted) and one
 * failing task never stops the others.
 */
export class CleanupRegistry {
  private tasks: Task[] = [];

  constructor(private readonly log: Logger) {}

  add(name: string, run: () => Promise<unknown>) {
    this.tasks.push({ name, run });
  }

  async runAll() {
    for (const task of this.tasks.reverse()) {
      try {
        await task.run();
        this.log.info(`Cleanup ok: ${task.name}`);
      } catch (e) {
        this.log.warn(`Cleanup failed: ${task.name}`, String(e));
      }
    }
    this.tasks = [];
  }
}
