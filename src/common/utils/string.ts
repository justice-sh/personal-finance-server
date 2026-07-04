const capitalize = (str: string) => {
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
};

function parseFullName(data: { firstName: string; lastName: string; middleName?: string | null; title?: string | null }) {
  const { firstName, lastName, middleName, title } = data;

  return [title, firstName, middleName, lastName].filter(Boolean).join(' ');
}

/**
 * Converts a string from camelCase, PascalCase, or kebab-case to snake_case.
 * * Examples:
 * - 'maxClassCount' -> 'max_class_count'
 * - 'LevelGroupCode' -> 'level_group_code'
 * - 'some-kebab-string' -> 'some_kebab_string'
 * * @param str The input string to convert.
 * @returns The snake_case equivalent string.
 */
export function toSnakeCase(str: string): string {
  if (!str) {
    return str;
  }

  // 1. Replace all hyphens/spaces with underscores (handles kebab-case and spaces)
  let result = str.replace(/[-\s]+/g, '_');

  // 2. Insert an underscore before any capital letter followed by a lowercase letter
  // (handles cases like 'MaxClass')
  result = result.replace(/([A-Z])([a-z])/g, '_$1$2');

  // 3. Insert an underscore before a capital letter preceded by a non-capital letter
  // (handles cases like 'maxCount')
  result = result.replace(/([a-z0-9])([A-Z])/g, '$1_$2');

  // 4. Convert the entire string to lowercase and clean up multiple underscores
  // (which might occur from initial hyphens/spaces and capitalization rules)
  result = result.toLowerCase().replace(/_+/g, '_');

  // 5. Trim leading/trailing underscores
  return result.replace(/^_+|_+$/g, '');
}

export const stringUtil = { capitalize, parseFullName, toSnakeCase };
