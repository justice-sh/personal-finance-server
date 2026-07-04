import { EventService } from './event.service';
import { Global, Module } from '@nestjs/common';
import { OtpService } from '@/modules/otp/otp.service';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { OtpEventListener } from './listeners/otp-event.listener';
import { UserEventListener } from './listeners/user-event.listener';

@Global()
@Module({
  imports: [EventEmitterModule.forRoot({ wildcard: false, delimiter: '.', ignoreErrors: false })],
  providers: [OtpService, EventService, OtpEventListener, UserEventListener],
  exports: [EventService],
})
export class EventModule {}
