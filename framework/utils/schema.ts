import { ZodType } from 'zod';

/**
 * Validate data against a zod schema. Throws one readable error listing every
 * mismatch (path + message), so a failing contract is easy to diagnose.
 */
export function expectSchema<T>(schema: ZodType<T>, data: unknown, label = 'response'): T {
  const result = schema.safeParse(data);
  if (result.success) return result.data;

  const issues = result.error.issues
    .map((i) => `  - ${i.path.join('.') || '(root)'}: ${i.message}`)
    .join('\n');
  throw new Error(`Schema validation failed for ${label}:\n${issues}`);
}
