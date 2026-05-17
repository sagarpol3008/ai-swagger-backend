import type { Request, Response, NextFunction } from 'express';
import { BaseController } from '@controllers/base.controller';
import { authService } from './auth.service';
import type { RegisterDTO, LoginDTO } from './interfaces/auth.interface';

export class AuthController extends BaseController {
  /**
   * POST /auth/register
   * Body has already been validated + coerced by validateBody(registerSchema).
   */
  async register(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const dto = req.body as RegisterDTO;
      const result = await authService.register(dto);
      this.created(res, result, 'Account created successfully');
    } catch (err) {
      next(err);
    }
  }

  /**
   * POST /auth/login
   * Body has already been validated + coerced by validateBody(loginSchema).
   */
  async login(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const dto = req.body as LoginDTO;
      const result = await authService.login(dto);
      this.ok(res, result, 'Login successful');
    } catch (err) {
      next(err);
    }
  }

  /**
   * GET /auth/profile
   * `req.user` is guaranteed non-null — requireAuth throws 401 before reaching here.
   */
  profile(req: Request, res: Response, next: NextFunction): void {
    try {
      // req.user is set by requireAuth middleware; non-null assertion is safe here.
      // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
      const profile = authService.getProfile(req.user!.id);
      this.ok(res, profile);
    } catch (err) {
      next(err);
    }
  }
}

export const authController = new AuthController();
