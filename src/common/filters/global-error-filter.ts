import { Request, Response } from 'express';
import { CustomError } from '../exceptions';
import { DrizzleQueryError } from 'drizzle-orm';
import { AlertType } from '@infra/notification/dto/alert-type';
import { ErrorMeta, ErrorResponse } from '@/types/api-response';
import { type NestExpressApplication } from '@nestjs/platform-express';
import { SeverityLevel } from '@infra/notification/dto/severity-level';
import { NotificationService } from '@infra/notification/notification.service';
import { Catch, ExceptionFilter, Logger, ArgumentsHost, HttpException, HttpStatus } from '@nestjs/common';

@Catch()
export class GlobalErrorFilter implements ExceptionFilter {
  private notificationSvc?: NotificationService;

  constructor(private app: NestExpressApplication<any>) {
    this.notificationSvc = this.app.get(NotificationService);
  }

  private readonly logger = new Logger(GlobalErrorFilter.name);

  async catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response: Response = ctx.getResponse<Response>();
    const request: Request = ctx.getRequest<Request>();

    let status: HttpStatus = HttpStatus.INTERNAL_SERVER_ERROR;
    let message: string = 'Internal server error';
    let meta: ErrorMeta | undefined;

    if (exception instanceof CustomError) {
      status = exception.status;
      message = exception.message;
      meta = exception.meta;
    } else if (exception instanceof HttpException) {
      status = exception.getStatus();
      const exceptionResponse = exception.getResponse();
      message =
        typeof exceptionResponse === 'string' ? exceptionResponse : (exceptionResponse as any).message || 'Error occured';
      meta =
        typeof exceptionResponse === 'object' && exceptionResponse !== null ? (exceptionResponse as any).error : undefined;
    } else if (exception instanceof DrizzleQueryError) {
      if (exception.cause instanceof Error) {
        message = exception.cause.message;
      } else {
        message = 'Database query error';
      }

      if (message.toLowerCase().includes('duplicate key value violates unique constraint')) {
        message = 'Duplicate entry error: A record with the same unique field already exists.';
        status = HttpStatus.BAD_REQUEST;
      }

      await this.notificationSvc?.notifyInternal({
        message,
        severity: SeverityLevel.CRITICAL,
        type: AlertType.DATABASE_HEALTH,
        metadata: {
          query: exception.message,
        },
      });
    }

    if (process.env.NODE_ENV !== 'test') {
      this.logger.error({
        exception,
        message,
        status,
        path: request.url,
        method: request.method,
        timestamp: new Date().toISOString(),
        body: request.body,
        query: request.query,
        params: request.params,
      });
    }

    const errorResponse: ErrorResponse = {
      status,
      message,
      ...(meta && { errors: meta }),
    };

    response.status(status).json(errorResponse);
  }
}
