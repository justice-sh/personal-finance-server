import { EventContract } from './base-event';
import { User } from '@infra/database/schemas';

export class UserCreatedEvent implements EventContract {
  static EventName = 'user.created';
  readonly eventName = UserCreatedEvent.EventName;

  constructor(public readonly user: Pick<User.Select, 'id' | 'email'>) {
    const { id, email } = user;
    this.user = { id, email };
  }
}

export class UserNotFoundEvent implements EventContract {
  static readonly EventName = 'user.not_found';
  readonly eventName = UserNotFoundEvent.EventName;

  constructor(public data: { identifier: string; operation: string }) {
    const { identifier, operation } = data;
    this.data = { identifier, operation };
  }
}

export class UserNotActiveEvent implements EventContract {
  static readonly EventName = 'user.not_active';
  readonly eventName = UserNotActiveEvent.EventName;

  constructor(public data: { identifier: string; operation: string }) {
    const { identifier, operation } = data;
    this.data = { identifier, operation };
  }
}
