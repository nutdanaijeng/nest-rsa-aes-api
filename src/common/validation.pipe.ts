import { HttpStatus, ValidationPipe } from '@nestjs/common';
import { AppException } from './app-exception';
import { ErrorCode } from './error-codes';

export const createValidationPipe = (): ValidationPipe =>
  new ValidationPipe({
    whitelist: true,
    transform: true,
    exceptionFactory: () =>
      new AppException(ErrorCode.INVALID_REQUEST, HttpStatus.BAD_REQUEST),
  });
