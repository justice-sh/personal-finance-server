type Value = string | number | boolean | Record<string, any>;

// TODO: Improve this to use `id` fields when available.

/**
 * Generates a deterministic cache key string from an object.
 * - Note: Only primitive values (string, number, boolean) are included in the key.
 *
 * @param {string} prefix The prefix for the cache key.
 * @param {Object<string, Value>} item The item to generate the key from.
 * @returns {string} The deterministic cache key.
 */
export function getDeterministicCacheKey(prefix: string, item: Record<string, Value> | Value): string {
  if (item === null || item === undefined) {
    throw new InvalidCacheKeyError('Cannot generate cache key from null or undefined');
  }

  if (typeof item !== 'object') {
    return `${prefix}:${item}`;
  }

  const sortedKeys = Object.keys(item).sort();

  const orderedPairs = sortedKeys
    .map((key) => {
      const value = (item as Record<string, Value>)[key];

      if (typeof value === 'object' || value === null || value === undefined) {
        return undefined;
      }

      return `${key}_${value}`;
    })
    .filter((pair) => pair !== undefined);

  return `${prefix}:${orderedPairs.join(':')}`;
}

class InvalidCacheKeyError extends Error {
  constructor(message: string) {
    super(message);
    this.name = InvalidCacheKeyError.name;
  }
}
