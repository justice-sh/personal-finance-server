import { Injectable } from '@nestjs/common';
import { SmsService } from './sms/sms.service';
import { PushService } from './push/push.service';
import { EmailService } from './email/email.service';
import { SlackService } from './slack/slack.service';
import { ChannelAdapter } from '../interface/channel-adapter';
import { NotificationChannel } from '../dto/notification-channel';

@Injectable()
export class ChannelManager {
  constructor(
    private readonly smsService: SmsService,
    private readonly pushService: PushService,
    private readonly emailService: EmailService,
    private readonly slackService: SlackService,
  ) {}

  get(channel: NotificationChannel): ChannelAdapter {
    switch (channel) {
      case NotificationChannel.SMS:
        return this.smsService;
      case NotificationChannel.PUSH:
        return this.pushService;
      case NotificationChannel.EMAIL:
        return this.emailService;
      case NotificationChannel.SLACK:
        return this.slackService;
      default:
        throw new Error(`Unsupported channel: ${channel satisfies never}`);
    }
  }
}
