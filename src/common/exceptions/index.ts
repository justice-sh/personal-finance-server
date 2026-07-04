import { HttpStatus } from '@nestjs/common';
import { ErrorMeta } from '@/types/api-response';
import { CustomError, EscalateToAdmin } from './base.exceptions';

export * from './base.exceptions';
export * from './file.exceptions';

export class BadRequestError extends CustomError {
  constructor(message: string, meta?: ErrorMeta, escalate?: EscalateToAdmin) {
    super(message, HttpStatus.BAD_REQUEST, meta, escalate);
    Object.setPrototypeOf(this, BadRequestError.prototype);
  }
}

export class OauthRequestError extends CustomError {
  constructor(message: string, meta?: ErrorMeta, escalate?: EscalateToAdmin) {
    super(message, HttpStatus.BAD_REQUEST, meta, escalate);
    Object.setPrototypeOf(this, OauthRequestError.prototype);
  }
}
