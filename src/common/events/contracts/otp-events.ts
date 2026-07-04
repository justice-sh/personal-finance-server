import { EventContract } from './base-event';

export class InvalidOTPEvent implements EventContract {
  static readonly EventName = 'user.invalid_otp';
  readonly eventName = InvalidOTPEvent.EventName;

  constructor(public data: { identifier: string; operation: string; code: string }) {
    const { identifier, operation, code } = data;
    this.data = { identifier, operation, code };
  }
}
