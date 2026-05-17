export interface FieldValidationError {
  field: string;
  message: string;
}

export class AppError extends Error {
  public readonly statusCode: number;
  public readonly isOperational: boolean;
  public readonly code?: string;
  /** Present on validation errors — one entry per failing field. */
  public readonly fieldErrors?: FieldValidationError[];

  constructor(
    message: string,
    statusCode: number,
    code?: string,
    isOperational = true,
    fieldErrors?: FieldValidationError[],
  ) {
    super(message);
    Object.setPrototypeOf(this, new.target.prototype);
    this.statusCode = statusCode;
    this.isOperational = isOperational;
    this.code = code;
    this.fieldErrors = fieldErrors;
    Error.captureStackTrace(this, this.constructor);
  }

  static badRequest(message: string, code?: string): AppError {
    return new AppError(message, 400, code);
  }

  static unauthorized(message = 'Unauthorized', code?: string): AppError {
    return new AppError(message, 401, code);
  }

  static forbidden(message = 'Forbidden', code?: string): AppError {
    return new AppError(message, 403, code);
  }

  static notFound(message = 'Resource not found', code?: string): AppError {
    return new AppError(message, 404, code);
  }

  static conflict(message: string, code?: string): AppError {
    return new AppError(message, 409, code);
  }

  static unprocessable(message: string, code?: string): AppError {
    return new AppError(message, 422, code);
  }

  /** Zod validation failure — carries per-field error details. */
  static validation(fieldErrors: FieldValidationError[], message = 'Validation failed'): AppError {
    return new AppError(message, 422, 'VALIDATION_ERROR', true, fieldErrors);
  }

  static internal(message = 'Internal server error', code?: string): AppError {
    return new AppError(message, 500, code, false);
  }
}
