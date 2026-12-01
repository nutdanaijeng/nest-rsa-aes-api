import { HttpException, HttpStatus } from '@nestjs/common';
import { fail } from './api-response';

/** Exception whose body already follows the API response spec. */
export class AppException extends HttpException {
  constructor(errorCode: string, status: HttpStatus) {
    super(fail(errorCode), status);
  }
}
