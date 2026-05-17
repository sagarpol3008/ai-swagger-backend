import type { Request, Response, NextFunction } from 'express';
import { successResponse, errorResponse } from '@app-types/api.types';
import type { PaginationMeta, FieldError } from '@app-types/api.types';

/**
 * Response formatter middleware.
 *
 * Attaches two typed helper methods to every Express Response object before any
 * route handler runs, so all handlers — class-based or plain functions — can
 * send consistently-shaped ApiResponse envelopes without importing helper functions:
 *
 *   res.success(data)                          → 200  { success: true, data }
 *   res.success(data, 'Created', undefined, 201) → 201  { success: true, message, data }
 *   res.success(list, undefined, meta)         → 200  { success: true, data, meta }
 *   res.error('Not found', undefined, 404)     → 404  { success: false, message }
 *   res.error('Bad input', fieldErrors, 422)   → 422  { success: false, message, errors }
 *
 * The matching TypeScript signatures live in src/types/express.d.ts so that
 * TypeScript can type-check callers without importing anything extra.
 */
export function responseFormatter(_req: Request, res: Response, next: NextFunction): void {
  res.success = function <T>(
    data: T,
    message?: string,
    meta?: PaginationMeta,
    statusCode = 200,
  ): void {
    res.status(statusCode).json(successResponse(data, message, meta));
  };

  res.error = function (
    message: string,
    errors?: FieldError[],
    statusCode = 500,
  ): void {
    res.status(statusCode).json(errorResponse(message, errors));
  };

  next();
}
