import { numberUtil } from '@/common/utils/number';

export const DateUtil = {
  /**
   * Rolls a date forward to the nearest Monday if it falls on a weekend.
   */
  toNearestWorkingDate(date: Date): Date {
    const workingDate = new Date(date);
    const day = workingDate.getDay();

    // 0 = Sunday, 6 = Saturday
    if (day === 0) {
      workingDate.setDate(workingDate.getDate() + 1); // Move to Monday
    } else if (day === 6) {
      workingDate.setDate(workingDate.getDate() + 2); // Move to Monday
    }

    return workingDate;
  },

  /**
   * Returns: 23rd March 2026
   */
  toOrdinalLong(date: Date): string {
    const day = date.getDate();
    const month = date.toLocaleString('en-US', { month: 'long' });
    const year = date.getFullYear();

    return `${numberUtil.toOrdinal(day)} ${month} ${year}`;
  },

  /**
   * Returns: Monday, 23rd March 2026
   */
  toFullOrdinalWeekday(date?: Date | null): string {
    if (!date) return '';
    const weekday = date.toLocaleString('en-US', { weekday: 'long' });
    return `${weekday}, ${DateUtil.toOrdinalLong(date)}`;
  },
};
