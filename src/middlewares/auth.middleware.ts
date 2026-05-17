import jwt from 'jsonwebtoken';
import type { Request, Response, NextFunction, RequestHandler } from 'express';
import { AppError } from '@common/errors/AppError';
import { appConfig } from '@config/app.config';

// ── Internal JWT payload shape ────────────────────────────────────────────────

interface RawJwtPayload {
  sub: string;
  email: string;
  name: string;
  role?: string;
  iat?: number;
  exp?: number;
}

function isRawJwtPayload(value: unknown): value is RawJwtPayload {
  return (
    typeof value === 'object' &&
    value !== null &&
    typeof (value as Record<string, unknown>).sub === 'string' &&
    typeof (value as Record<string, unknown>).email === 'string' &&
    typeof (value as Record<string, unknown>).name === 'string'
  );
}

// ── Token helpers ─────────────────────────────────────────────────────────────

function extractBearerToken(authHeader: string | undefined): string {
  if (!authHeader?.startsWith('Bearer ')) {
    throw AppError.unauthorized(
      'Authorization header missing or malformed — expected: Bearer <token>',
    );
  }
  return authHeader.slice(7).trim();
}

function verifyJwt(token: string): RawJwtPayload {
  try {
    const decoded = jwt.verify(token, appConfig.jwt.secret);
    if (!isRawJwtPayload(decoded)) {
      throw AppError.unauthorized('Invalid token payload structure');
    }
    return decoded;
  } catch (err) {
    if (err instanceof AppError) throw err;
    if (err instanceof jwt.TokenExpiredError) {
      throw AppError.unauthorized('Access token has expired — please log in again');
    }
    throw AppError.unauthorized('Invalid or malformed access token');
  }
}

function payloadToUser(payload: RawJwtPayload): Request['user'] {
  return {
    id: payload.sub,
    email: payload.email,
    name: payload.name,
    ...(payload.role ? { role: payload.role } : {}),
  };
}

// ── Middleware ────────────────────────────────────────────────────────────────

/**
 * Requires a valid Bearer JWT in the Authorization header.
 *
 * On success  — sets req.user = { id, email, name, role? } and calls next().
 * On failure  — calls next(AppError.unauthorized()) → handled by errorHandler.
 *
 * Usage:
 *   router.get('/protected', requireAuth, controller.method);
 */
export function requireAuth(req: Request, _res: Response, next: NextFunction): void {
  try {
    const payload = verifyJwt(extractBearerToken(req.headers.authorization));
    req.user = payloadToUser(payload);
    next();
  } catch (err) {
    next(err);
  }
}

/**
 * Optionally reads a Bearer JWT if present, but does NOT reject the request
 * when the token is missing or invalid — it simply skips setting req.user.
 *
 * Use for endpoints that behave differently for authenticated vs anonymous users
 * but should not reject unauthenticated requests outright.
 *
 * Usage:
 *   router.get('/feed', optionalAuth, controller.feed);
 *   // controller can check: if (req.user) { ...personalized } else { ...public }
 */
export function optionalAuth(req: Request, _res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  if (!header) { next(); return; }

  try {
    const payload = verifyJwt(extractBearerToken(header));
    req.user = payloadToUser(payload);
  } catch {
    // Invalid / expired token on an optional-auth route is silently ignored.
    // The handler decides whether to require a user or fall back to anonymous.
  }

  next();
}

/**
 * Requires the authenticated user to have ALL of the specified roles.
 * Must be composed AFTER requireAuth so that req.user is guaranteed to exist.
 *
 * NOTE: role is only present on req.user when it is embedded in the JWT payload
 * at token issuance (auth.service.ts → issueTokens). Without that, role checks
 * will always fail. Wire up role in the token to activate this guard.
 *
 * Usage:
 *   router.delete('/users/:id', requireAuth, requireRole('admin'), controller.destroy);
 */
export function requireRole(...roles: string[]): RequestHandler {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(AppError.unauthorized('Authentication required'));
      return;
    }

    const userRole = req.user.role;
    if (!userRole || !roles.includes(userRole)) {
      next(
        AppError.forbidden(
          `Access denied — required role: ${roles.join(' or ')}`,
        ),
      );
      return;
    }

    next();
  };
}

/**
 * Like requireRole, but passes when the user has ANY ONE of the listed roles.
 *
 * Usage:
 *   router.patch('/posts/:id', requireAuth, requireAnyRole('admin', 'moderator'), controller.update);
 */
export function requireAnyRole(...roles: string[]): RequestHandler {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(AppError.unauthorized('Authentication required'));
      return;
    }

    const userRole = req.user.role;
    if (!userRole || !roles.includes(userRole)) {
      next(
        AppError.forbidden(
          `Access denied — required one of: ${roles.join(', ')}`,
        ),
      );
      return;
    }

    next();
  };
}
