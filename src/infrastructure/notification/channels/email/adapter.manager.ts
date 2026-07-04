import { Injectable } from '@nestjs/common';
import { ConfigService } from '@/config/config.service';
import { ResendAdapter } from './adapters/resend.adapter';
import { EmailAdapter } from './adapters/adapter.interface';
import { EmailAdapterEnum } from '@/common/enums/comm-adapter.enum';

@Injectable()
export class EmailAdapterManager {
  private readonly defaultAdapter: EmailAdapterEnum;

  constructor(
    private readonly resendAdapter: ResendAdapter,
    private readonly configService: ConfigService,
  ) {
    this.defaultAdapter = this.configService.get((env) => env.EMAIL_ADAPTER as EmailAdapterEnum);
  }

  getAdapter(): EmailAdapter {
    const adapter = this.defaultAdapter;

    switch (adapter) {
      case EmailAdapterEnum.RESEND:
        return this.resendAdapter;
      default:
        throw new Error(`Unsupported email adapter: ${adapter satisfies never}`);
    }
  }
}
