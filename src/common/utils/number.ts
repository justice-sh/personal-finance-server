export const numberUtil = {
  /**
   * Utility to convert a number to its ordinal representation
   * @param cardinal
   * @returns string
   * @example
   * 1 -> 1st
   * 2 -> 2nd
   * 3 -> 3rd
   */
  toOrdinal(cardinal: number) {
    if (isNaN(cardinal)) return String(cardinal);

    // Get the last two digits and the last single digit
    const lastTwo = cardinal % 100;
    const lastOne = cardinal % 10;

    // Rule for 11, 12, 13 (and 111, 112, 213, etc.)
    if (lastTwo >= 11 && lastTwo <= 13) {
      return `${cardinal}th`;
    }

    // Standard rules
    switch (lastOne) {
      case 1:
        return `${cardinal}st`;
      case 2:
        return `${cardinal}nd`;
      case 3:
        return `${cardinal}rd`;
      default:
        return `${cardinal}th`;
    }
  },
};
