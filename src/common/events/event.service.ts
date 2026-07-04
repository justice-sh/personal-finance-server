import { Injectable, Logger } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { EventContract } from './contracts/base-event';

@Injectable()
export class EventService {
  private readonly logger = new Logger(EventService.name);

  constructor(private eventEmitter: EventEmitter2) {}

  /**
   * Type-Safe Emit Method:
   * 1. It accepts only an object (E) that implements EventContract.
   * 2. It returns the type of the EventEmitter2.emit method.
   *
   * @param event - An instance of the event class (e.g., new UserCreatedEvent(...))
   * @returns The result of the underlying EventEmitter2.emit call.
   */
  public emit<E extends EventContract>(event: E): boolean {
    // Check for the eventName property to ensure contract is met at runtime (belt-and-suspenders)
    if (!event.eventName) {
      throw new Error(`Event instance missing required 'eventName' property: ${event.constructor.name}`);
    }

    this.logger.verbose(`Emitting event: ${event.eventName}; Payload: ${JSON.stringify(event)}`);

    return this.eventEmitter.emit(event.eventName, event);
  }
}
