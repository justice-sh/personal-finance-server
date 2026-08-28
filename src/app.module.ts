import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './modules/auth/auth.module';
import { UserModule } from './modules/user/user.module';
import { OtpModule } from './modules/otp/otp.module';
import { JwtModule } from './common/jwt/jwt.module';
import { EventModule } from './common/events/event.module';
import { ConfigModule } from './config/config.module';
import { CacheModule } from './infrastructure/cache/cache.module';
import { DatabaseModule } from './infrastructure/database/database.module';
import { NotificationModule } from './infrastructure/notification/notification.module';

@Module({
  imports: [
    ConfigModule,
    DatabaseModule,
    CacheModule,
    NotificationModule,
    EventModule,
    JwtModule,
    OtpModule,
    UserModule,
    AuthModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
