import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';

export interface FieldError {
  field: string;
  message: string;
}

interface ErrorPayload {
  success: false;
  statusCode: number;
  message: string;
  errors?: FieldError[];
  timestamp: string;
  path: string;
}

interface ExtractedErrorDetails {
  message: string;
  errors?: FieldError[];
}

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();
    const status = this.resolveStatus(exception);
    const extracted = this.extractExceptionDetails(exception);

    this.logException(request, status, extracted.message, exception);
    response.status(status).json(this.buildPayload(status, extracted, request));
  }

  private resolveStatus(exception: unknown): number {
    return exception instanceof HttpException
      ? exception.getStatus()
      : HttpStatus.INTERNAL_SERVER_ERROR;
  }

  private logException(
    request: Request,
    status: number,
    message: string,
    exception: unknown,
  ): void {
    const logLine = `[${request.method}] ${request.url} -> ${status}: ${message}`;
    if (status >= 500) {
      const stack = exception instanceof Error ? exception.stack : undefined;
      this.logger.error(`🔴 ${logLine}`, stack);
      return;
    }
    this.logger.warn(`🟡 ${logLine}`);
  }

  private buildPayload(
    status: number,
    extracted: ExtractedErrorDetails,
    request: Request,
  ): ErrorPayload {
    return {
      success: false,
      statusCode: status,
      message: extracted.message,
      ...(extracted.errors ? { errors: extracted.errors } : {}),
      timestamp: new Date().toISOString(),
      path: request.url,
    };
  }

  private extractExceptionDetails(exception: unknown): ExtractedErrorDetails {
    if (!(exception instanceof HttpException)) {
      return { message: 'Internal server error' };
    }

    const res = exception.getResponse();
    if (typeof res === 'string') {
      return { message: res };
    }

    if (typeof res === 'object' && res !== null) {
      return this.parseObjectResponse(
        res as Record<string, unknown>,
        exception,
      );
    }

    return { message: exception.message };
  }

  private parseObjectResponse(
    record: Record<string, unknown>,
    exception: HttpException,
  ): ExtractedErrorDetails {
    const rawMessage = record.message;
    const message = Array.isArray(rawMessage)
      ? rawMessage.map(String).join(', ')
      : typeof rawMessage === 'string'
        ? rawMessage
        : exception.message;

    const errors = Array.isArray(record.errors)
      ? (record.errors as FieldError[])
      : undefined;

    return { message, errors };
  }
}
