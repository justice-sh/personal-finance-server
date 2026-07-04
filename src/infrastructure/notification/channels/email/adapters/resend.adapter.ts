import { Resend } from 'resend';
import { ModuleRef } from '@nestjs/core';
import { Injectable } from '@nestjs/common';
import { type RequiredKeys } from '@/types/utils';
import { ConfigService } from '@/config/config.service';
import { EmailAdapter, EmailPayload } from './adapter.interface';

@Injectable()
export class ResendAdapter extends EmailAdapter {
  protected resend: Resend;

  constructor(
    protected readonly moduleRef: ModuleRef,
    protected readonly configService: ConfigService,
  ) {
    super(moduleRef, configService);

    this.resend = new Resend(this.configService.get((env) => env.RESEND_API_KEY));
  }

  protected async doSend(payload: RequiredKeys<EmailPayload, 'html'>): Promise<void> {
    await this.resend.emails.send({ ...payload, from: this.from });
  }
}
