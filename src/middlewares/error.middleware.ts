import type { Request, Response, NextFunction } from 'express';
import { AppError } from '@common/errors/AppError';
import { errorResponse } from '@app-types/api.types';
import { logger } from '@utils/logger';
import { appConfig } from '@config/app.config';

/**
 * Global error handler — must be the LAST middleware registered in app.ts.
 *
 * Error classification:
 *
 *   AppError (isOperational = true)
 *     Errors we deliberately throw: 400 bad request, 401 unauthorized, 404 not
 *     found, 409 conflict, 422 validation, etc. Safe to surface to the client.
 *     Logged at WARN (< 500) or ERROR (≥ 500).
 *
 *   AppError (isOperational = false)   [e.g. AppError.internal()]
 *     Programming errors disguised as AppErrors. Logged at ERROR. Client sees
 *     a generic message in production.
 *
 *   Unknown Error
 *     Unexpected exceptions (null dereference, third-party library crash, etc.).
 *     Logged at ERROR with full stack trace. Client NEVER sees internal details
 *     in production.
 *
 * Every error response includes X-Correlation-ID so the client can cross-
 * reference a failed request with the server log.
 */
export function errorHandler(
  err: Error,
  req: Request,
  res: Response,
  // next must be declared even when unused — Express detects 4-param error handlers
  // by argument count. Removing it silently breaks the error pipeline.
  _next: NextFunction,
): void {
  const correlationId = req.correlationId ?? 'unknown';
  res.setHeader('X-Correlation-ID', correlationId);

  // ── Operational AppError ────────────────────────────────────────────────────
  if (err instanceof AppError && err.isOperational) {
    const logLevel = err.statusCode >= 500 ? 'error' : 'warn';
    logger[logLevel](`[AppError] ${err.message}`, {
      correlationId,
      statusCode: err.statusCode,
      code: err.code,
      ...(appConfig.server.isDev && err.stack ? { stack: err.stack } : {}),
    });

    res.status(err.statusCode).json(errorResponse(err.message, err.fieldErrors));
    return;
  }

  // ── Non-operational AppError or unknown Error ───────────────────────────────
  logger.error('[UnhandledError]', {
    correlationId,
    message: err.message,
    stack: err.stack,
    name: err.name,
  });

  const message = appConfig.server.isDev
    ? err.message
    : 'An unexpected error occurred. Please try again later.';

  res.status(500).json(errorResponse(message));
}

/**
 * 404 catch-all — placed after all routes so only truly unmatched requests reach it.
 * Delegates to errorHandler by calling next(AppError.notFound(...)).
 */
export function notFoundHandler(req: Request, _res: Response, next: NextFunction): void {
  next(AppError.notFound(`Route ${req.method} ${req.originalUrl} not found`));
}
