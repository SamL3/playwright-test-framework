/**
 * Helpers for slicing and checking JSON responses.
 * Paths use dot notation with array indexes: "articles[0].author.username"
 */
export const JsonUtils = {
  /** Read a nested value safely. Returns `fallback` when the path is missing. */
  get<T = unknown>(obj: unknown, path: string, fallback?: T): T {
    const value = path
      .replace(/\[(\d+)\]/g, '.$1')
      .split('.')
      .filter(Boolean)
      .reduce<any>((acc, key) => (acc == null ? undefined : acc[key]), obj);
    return (value === undefined ? fallback : value) as T;
  },

  /** Keep only the listed paths: pick(user, ['id', 'profile.name']) */
  pick(obj: unknown, paths: string[]): Record<string, unknown> {
    const out: Record<string, unknown> = {};
    for (const p of paths) out[p] = JsonUtils.get(obj, p);
    return out;
  },

  /** Remove top-level keys (e.g. volatile ids / timestamps before comparing). */
  omit<T extends object>(obj: T, keys: string[]): Partial<T> {
    return Object.fromEntries(Object.entries(obj).filter(([k]) => !keys.includes(k))) as Partial<T>;
  },

  /** Filter an array of objects by field values: { 'author.username': 'bob' } */
  filterBy<T>(items: T[], criteria: Record<string, unknown>): T[] {
    return items.filter((item) =>
      Object.entries(criteria).every(([path, expected]) => JsonUtils.get(item, path) === expected),
    );
  },

  /** Filter with a custom predicate. */
  where<T>(items: T[], predicate: (item: T) => boolean): T[] {
    return items.filter(predicate);
  },

  /** Collect one field from every item: pluck(articles, 'title') */
  pluck<T, R = unknown>(items: T[], path: string): R[] {
    return items.map((i) => JsonUtils.get<R>(i, path));
  },

  /** Recursively remove null/undefined values. */
  compact<T>(value: T): T {
    if (Array.isArray(value)) return value.map(JsonUtils.compact) as unknown as T;
    if (value && typeof value === 'object') {
      return Object.fromEntries(
        Object.entries(value as object)
          .filter(([, v]) => v != null)
          .map(([k, v]) => [k, JsonUtils.compact(v)]),
      ) as T;
    }
    return value;
  },

  /** True when `actual` contains every field in `expected` (extra fields allowed). */
  matches(actual: unknown, expected: unknown): boolean {
    if (expected && typeof expected === 'object') {
      if (!actual || typeof actual !== 'object') return false;
      return Object.entries(expected).every(([k, v]) => JsonUtils.matches((actual as any)[k], v));
    }
    return actual === expected;
  },
};
