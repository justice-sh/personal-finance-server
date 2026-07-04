import { ModuleRef } from '@nestjs/core';
import { ConfigService } from '@/config/config.service';
import { Prettify, RequiredKeys } from '@/types/utils';
import { NotificationService } from '@infra/notification/notification.service';
import { InternalServerErrorException } from '@nestjs/common/exceptions/internal-server-error.exception';

export type EmailPayload = {
  to: string[];
  subject: string;
  html?: string;
  text?: string;
};

export type DoSendPayload = Prettify<RequiredKeys<EmailPayload, 'html'>>;

export abstract class EmailAdapter {
  protected from: string;
  protected notificationService: NotificationService;

  constructor(
    protected readonly moduleRef: ModuleRef,
    protected readonly configService: ConfigService,
  ) {
    this.from = this.configService.get((env) => env.EMAIL_FROM);
  }

  onModuleInit() {
    this.notificationService = this.moduleRef.get(NotificationService, { strict: false });
  }

  async send(payload: EmailPayload): Promise<void> {
    const { html, text, subject, to } = payload;

    if (!html && !text) {
      throw new InternalServerErrorException('Either html or text content must be provided to send an email.');
    }

    await this.doSend({ subject, to, html: html || '', text });
  }

  protected abstract doSend(payload: DoSendPayload): Promise<void>;
}
