import { Global, Module } from '@nestjs/common';
import { SmsService } from './channels/sms/sms.service';
import { PushService } from './channels/push/push.service';
import { ChannelManager } from './channels/channel.manager';
import { EmailModule } from './channels/email/email.module';
import { NotificationService } from './notification.service';
import { TemplateModule } from './templates/template.module';
import { SlackService } from './channels/slack/slack.service';

@Global()
@Module({
  imports: [EmailModule, TemplateModule],
  providers: [SmsService, PushService, SlackService, ChannelManager, NotificationService],
  exports: [NotificationService, ChannelManager, TemplateModule],
})
export class NotificationModule {}
