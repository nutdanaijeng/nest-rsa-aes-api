import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Response } from 'express';
import { fail } from './api-response';
import { ErrorCode } from './error-codes';

/** Makes every error response follow { successful, error_code, data }. */
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const res = host.switchToHttp().getResponse<Response>();

    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      const body = exception.getResponse();
      if (typeof body === 'object' && body !== null && 'successful' in body) {
        res.status(status).json(body);
        return;
      }
      const code =
        status === HttpStatus.NOT_FOUND
          ? ErrorCode.NOT_FOUND
          : status === HttpStatus.BAD_REQUEST
            ? ErrorCode.INVALID_REQUEST
            : ErrorCode.INTERNAL_ERROR;
      res.status(status).json(fail(code));
      return;
    }

    this.logger.error(exception);
    res.status(HttpStatus.INTERNAL_SERVER_ERROR).json(fail(ErrorCode.INTERNAL_ERROR));
  }
}
