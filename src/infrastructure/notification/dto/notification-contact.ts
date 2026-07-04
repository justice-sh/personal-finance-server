import { Prettify } from '@/types/utils';
import { UserPreferences } from './user-preferences';
import { NotificationChannel } from './notification-channel';

export type NotificationContact = Prettify<
  {
    [K in NotificationChannel]?: string;
  } & {
    preferences?: UserPreferences;
  }
>;
