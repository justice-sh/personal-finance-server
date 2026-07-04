import { UserService } from './user.service';
import { OtpModule } from '../otp/otp.module';
import { UserController } from './user.controller';
import { Global, Module } from '@nestjs/common';

@Global()
@Module({
  imports: [OtpModule],
  controllers: [UserController],
  providers: [UserService],
  exports: [UserService],
})
export class UserModule {}
