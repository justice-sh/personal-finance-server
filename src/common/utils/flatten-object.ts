import { MetadataValue } from '@/types/utils';

type FlattenedObject = Record<string, MetadataValue>;

/**
 * Flattens a nested object or array into a single-level object.
 *
 * @param obj The object or array to flatten.
 * @param prefix The current key prefix (used for recursion).
 * @param separator The character used to join nested keys.
 * @returns A flattened object with index-based keys for arrays.
 */
export function flattenObject(obj: Record<string, any>, prefix: string = '', separator: string = '_'): FlattenedObject {
  const flattened: FlattenedObject = {};

  for (const key in obj) {
    if (!Object.prototype.hasOwnProperty.call(obj, key)) {
      continue;
    }

    const value = obj[key];
    const newKey = prefix ? `${prefix}${separator}${key}` : key;

    // Check if the value is a "nestable" structure (object or array)
    if (typeof value === 'object' && value !== null && value !== undefined) {
      // Recurse for both objects and arrays
      Object.assign(flattened, flattenObject(value, newKey, separator));
    } else {
      // Base case: primitive value
      flattened[newKey] = value;
    }
  }

  return flattened;
}
