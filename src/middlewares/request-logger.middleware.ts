import { randomUUID } from 'crypto';
import type { Request, Response, NextFunction } from 'express';
import { logger } from '@utils/logger';

// Paths that generate too much noise in logs (probes, favicons, etc.)
const SILENT_PATHS = new Set(['/api/v1/health', '/api/v1/health/ready', '/favicon.ico']);

/**
 * Request logging + correlation ID middleware.
 *
 * On every inbound request:
 *   1. Reads X-Correlation-ID from the request header if sent by a gateway/proxy;
 *      otherwise generates a fresh UUID. Stored on req.correlationId.
 *   2. Echoes the correlation ID back in the X-Correlation-ID response header
 *      so clients can trace a request end-to-end.
 *   3. Logs the outbound response (status, duration, content-length) on res "finish".
 *      Response log level mirrors the status code: info / warn (4xx) / error (5xx).
 *
 * Health-check paths are silenced to avoid log spam from orchestrators.
 */
export function requestLogger(req: Request, res: Response, next: NextFunction): void {
  const correlationId =
    (req.headers['x-correlation-id'] as string | undefined) ?? randomUUID();

  req.correlationId = correlationId;
  res.setHeader('X-Correlation-ID', correlationId);

  const startNs = process.hrtime.bigint();
  const silent = SILENT_PATHS.has(req.path);

  if (!silent) {
    logger.debug('→ Request', {
      correlationId,
      method: req.method,
      url: req.originalUrl,
      ip: req.ip,
      userAgent: req.headers['user-agent'],
    });
  }

  res.on('finish', () => {
    if (silent) return;

    const durationMs =
      Math.round(Number(process.hrtime.bigint() - startNs) / 1_000_000 * 100) / 100;

    const meta = {
      correlationId,
      method: req.method,
      url: req.originalUrl,
      status: res.statusCode,
      durationMs,
      contentLength: res.getHeader('content-length') ?? '-',
      ...(req.user?.id ? { userId: req.user.id } : {}),
    };

    if (res.statusCode >= 500) logger.error('← Response', meta);
    else if (res.statusCode >= 400) logger.warn('← Response', meta);
    else logger.info('← Response', meta);
  });

  next();
}
