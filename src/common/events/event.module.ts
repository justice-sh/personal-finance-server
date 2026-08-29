import { EventService } from './event.service';
import { Global, Module } from '@nestjs/common';
import { OtpModule } from '@/modules/otp/otp.module';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { OtpEventListener } from './listeners/otp-event.listener';
import { UserEventListener } from './listeners/user-event.listener';

@Global()
@Module({
  imports: [OtpModule, EventEmitterModule.forRoot({ wildcard: false, delimiter: '.', ignoreErrors: false })],
  providers: [EventService, OtpEventListener, UserEventListener],
  exports: [EventService],
})
export class EventModule {}
