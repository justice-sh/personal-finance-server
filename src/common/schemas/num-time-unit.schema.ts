import { z } from 'zod';
import { StringValue } from '@/types/jwt';

// const timeUnits = new Set([
//   'Years',
//   'Year',
//   'Yrs',
//   'Yr',
//   'Y',
//   'Weeks',
//   'Week',
//   'W',
//   'Days',
//   'Day',
//   'D',
//   'Hours',
//   'Hour',
//   'Hrs',
//   'Hr',
//   'H',
//   'Minutes',
//   'Minute',
//   'Mins',
//   'Min',
//   'M',
//   'Seconds',
//   'Second',
//   'Secs',
//   'Sec',
//   'S',
//   'Milliseconds',
//   'Millisecond',
//   'Msecs',
//   'Msec',
//   'Ms',
// ]);

const unitRegex =
  /(?:Years|Year|Yrs|Yr|Y|Weeks|Week|W|Days|Day|D|Hours|Hour|Hrs|Hr|H|Minutes|Minute|Mins|Min|M|Milliseconds|Millisecond|Msecs|Msec|Ms|Seconds|Second|Secs|Sec|S)\b/i;

const stringValueRegex = new RegExp(`^(\\d+\\.?\\d*|\\.\\d+)(${unitRegex.source})?$`, 'i');

export const nNumTimeUnitSchema = () =>
  z.custom<StringValue>().refine((val) => stringValueRegex.test(val?.trim()), {
    message:
      'Invalid format. Must be a number (e.g., "123") or a number followed by a valid time unit (e.g., "10h", "5mins").',
  });
