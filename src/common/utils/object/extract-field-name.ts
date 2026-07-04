type FieldAccessor<T> = (obj: T) => any;

/**
 * Defines the format for the extracted field path.
 */
export type FieldExtractionType = 'tail' | 'path';

interface FieldExtractionOptions {
  /**
   * Specifies the format for the extracted field name:
   * - 'tail': Returns only the final segment of the path (e.g., 'name' from 'data.person.name'). (Default)
   * - 'path': Returns the path relative to the object argument (e.g., 'person.name' from 'data.person.name').
   */
  returnType?: FieldExtractionType;
}

/**
 * Extracts the property name string from a type-safe accessor function,
 * allowing control over whether the full path or just the tail field name is returned.
 *
 * * @param _data The data object, used only for type inference (ignored by the function logic).
 * @param accessor A function that accesses the desired property (e.g., (data) => data.name).
 * @param options Configuration for the returned path format.
 * @returns The extracted field name or path.
 * @throws {Error} if the function signature is complex or cannot be parsed.
 * * @example
 * // Setup
 * interface Data { user: { name: string } }
 * const obj: Data = {} as Data;
 * * // 1. Default (returnType: 'tail')
 * extractFieldName(obj, (d) => d.user.name); // returns 'name'
 * * // 2. path path (returnType: 'path')
 * extractFieldName(obj, (d) => d.user.name, { returnType: 'path' }); // returns 'user.name'
 */
export function extractFieldName<T>(_data: T, accessor: FieldAccessor<T>, options: FieldExtractionOptions = {}): string {
  const fnStr = accessor.toString();

  // Regex to get the full path (e.g., 'data.person.name')
  const match = fnStr.match(/^\s*(?:\(([^)]*)\)|(\w+))\s*=>\s*([\w.]+)/);

  if (!match || match.length < 4) {
    throw new Error('Invalid accessor function. Must be a simple arrow function like: (obj) => obj.fieldName');
  }

  // fullPathWithRoot is the entire access string (e.g., 'data.person.name')
  const fullPathWithRoot = match[3];

  // The argument name is the root accessor (e.g., 'data')
  const rootArgName = match[1] || match[2];

  if (!rootArgName) {
    throw new Error('Could not identify function argument name from accessor.');
  }

  // Path without the root argument name (e.g., 'person.name' from 'data.person.name')
  // We add 1 for the trailing dot.
  const pathWithoutRoot = fullPathWithRoot.substring(rootArgName.length + 1);

  // Apply logic based on the returnType:

  if (options.returnType === 'path') {
    return pathWithoutRoot; // e.g., 'person.name'
  }

  // Default behavior ('tail' or undefined)
  const parts = pathWithoutRoot.split('.');
  return parts[parts.length - 1]; // e.g., 'name'
}
