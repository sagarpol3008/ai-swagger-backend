import type { Request, Response, NextFunction, RequestHandler } from 'express';

type AsyncHandler = (req: Request, res: Response, next: NextFunction) => Promise<unknown>;

/**
 * Wraps an async route handler so that any rejected Promise is forwarded to
 * Express's error pipeline via next(err).
 *
 * Express 5 natively catches async rejections, but this wrapper:
 *   - Makes async intent explicit and self-documenting
 *   - Provides Express 4 backward compatibility for shared handler code
 *   - Allows mixing async handlers into middleware arrays without type gymnastics
 *
 * Usage:
 *   router.get('/users', asyncHandler(async (req, res) => {
 *     const users = await usersService.findAll();
 *     res.success(users);
 *   }));
 */
export function asyncHandler(fn: AsyncHandler): RequestHandler {
  return (req: Request, res: Response, next: NextFunction): void => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}
