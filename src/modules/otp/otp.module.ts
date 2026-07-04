import { Module } from '@nestjs/common';
import { OtpService } from './otp.service';
import { ConfigModule } from '@/config/config.module';
import { CacheModule } from '@/infrastructure/cache/cache.module';
import { NotificationModule } from '@/infrastructure/notification/notification.module';

@Module({
  imports: [ConfigModule, CacheModule, NotificationModule],
  providers: [OtpService],
  exports: [OtpService],
})
export class OtpModule {}
