import { Module } from '@nestjs/common';
import { EmailService } from './email.service';
import { EmailAdapterManager } from './adapter.manager';
import { ResendAdapter } from './adapters/resend.adapter';

@Module({
  providers: [EmailService, EmailAdapterManager, ResendAdapter],
  exports: [EmailService],
})
export class EmailModule {}
