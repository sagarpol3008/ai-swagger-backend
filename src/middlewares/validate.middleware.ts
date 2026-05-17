import type { Request, Response, NextFunction } from 'express';
import type { ZodTypeAny, z } from 'zod';
import { AppError } from '@common/errors/AppError';

/**
 * Validates and coerces `req.body` against a Zod schema.
 *
 * On success  — replaces `req.body` with the typed, coerced Zod output.
 * On failure  — calls `next(AppError.validation([...]))` with per-field detail.
 */
export function validateBody<T extends ZodTypeAny>(schema: T) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      next(
        AppError.validation(
          result.error.issues.map((issue) => ({
            field: issue.path.join('.') || 'body',
            message: issue.message,
          })),
        ),
      );
      return;
    }

    req.body = result.data as z.infer<T>;
    next();
  };
}

/**
 * Validates and coerces `req.query` against a Zod schema.
 *
 * Zod's `z.coerce.*` transforms are applied, so numeric strings ('1', '20')
 * become actual numbers and enum strings are validated against allowed values.
 *
 * On success  — replaces `req.query` with the typed, coerced Zod output.
 * On failure  — calls `next(AppError.validation([...]))` with per-field detail.
 *
 * In controllers, cast the result back:
 *   const query = req.query as MyQueryInput;
 */
export function validateQuery<T extends ZodTypeAny>(schema: T) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.query);

    if (!result.success) {
      next(
        AppError.validation(
          result.error.issues.map((issue) => ({
            field: issue.path.join('.') || 'query',
            message: issue.message,
          })),
        ),
      );
      return;
    }

    // Express 5 makes req.query a getter-only property on the prototype.
    // Define an own property on the instance to shadow it with the coerced data.
    // Controllers cast back via `req.query as unknown as MyQueryType`.
    Object.defineProperty(req, 'query', {
      value: result.data,
      writable: true,
      enumerable: true,
      configurable: true,
    });
    next();
  };
}
