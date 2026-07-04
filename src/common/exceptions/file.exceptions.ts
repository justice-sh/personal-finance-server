import { HttpStatus } from '@nestjs/common';
import { CustomError, EscalateToAdmin } from './base.exceptions';

export class FileNotFoundError extends CustomError {
  constructor(message: string, escalate?: EscalateToAdmin) {
    super(message, HttpStatus.NOT_FOUND, undefined, escalate);
    this.name = FileNotFoundError.name;
  }
}

export class FileReadError extends CustomError {
  constructor(filename: string, error: Error, escalate?: EscalateToAdmin) {
    const message = `Failed to read file: ${filename}. Error: ${error.message}`;
    super(message, HttpStatus.INTERNAL_SERVER_ERROR, undefined, escalate);
    this.name = FileReadError.name;
  }
}
