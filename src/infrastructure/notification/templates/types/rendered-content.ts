import { SeverityLevel } from '@infra/notification/dto/severity-level';
import { MetadataValue, Prettify, RequiredKeys } from '@/types/utils';
import { NotificationEvent } from '@infra/notification/dto/notification-event';
import { NotificationChannel } from '@infra/notification/dto/notification-channel';

export type RenderedContent = FullPayload & Prettify<{ [key in NotificationChannel]?: ChannelContent | string }>;

export type ChannelContent = { subject?: string; html?: string; text?: string };

type FullPayload = Prettify<
  RequiredKeys<
    ChannelContent & {
      // eslint-disable-next-line
      event: NotificationEvent | ({} | '');
      metadata?: Record<string, MetadataValue>;
      severity?: SeverityLevel;
    },
    'subject'
  >
>;
