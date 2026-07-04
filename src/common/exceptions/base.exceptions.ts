import { HttpStatus } from '@nestjs/common';
import { ErrorMeta, ErrorResponse } from '@/types/api-response';

export type EscalateToAdmin = {};

export class CustomError extends Error implements ErrorResponse {
  status: HttpStatus;
  meta?: ErrorMeta;
  timestamp?: string;
  path?: string;
  method?: string;
  escalate?: EscalateToAdmin;

  constructor(
    message: string,
    status?: HttpStatus,
    meta?: ErrorMeta,
    escalate?: EscalateToAdmin,
  ) {
    super(message);
    this.meta = meta;
    this.status = status || 500;
    this.escalate = escalate;
    Object.setPrototypeOf(this, new.target.prototype);

    // TODO: implement error escalation logic.
  }
}
