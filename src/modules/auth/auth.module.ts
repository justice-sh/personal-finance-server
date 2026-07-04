import { AuthService } from './auth.service';
import { OtpModule } from '../otp/otp.module';
import { Global, Module } from '@nestjs/common';
import { UserModule } from '../user/user.module';
import { AuthController } from './auth.controller';
import { JwtModule } from '@/common/jwt/jwt.module';
import { OAuthService } from './oauth/oauth.service';
import { AuthSessionService } from './auth-session/auth-session.service';

@Global()
@Module({
  imports: [OtpModule, UserModule, JwtModule],
  controllers: [AuthController],
  providers: [AuthService, OAuthService, AuthSessionService],
  exports: [AuthService],
})
export class AuthModule {}
