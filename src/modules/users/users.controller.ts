import type { Request, Response, NextFunction } from 'express';
import { BaseController } from '@controllers/base.controller';
import { usersService } from './users.service';
import type { CreateUserInput, UpdateUserInput, UserQueryInput } from './users.validator';

export class UsersController extends BaseController {
  async list(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const query = req.query as unknown as UserQueryInput;
      const result = await usersService.findAll(query);
      this.ok(res, result.data, undefined, result.meta);
    } catch (err) {
      next(err);
    }
  }

  async show(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = await usersService.findById(String(req.params['id'] ?? ''));
      this.ok(res, user);
    } catch (err) {
      next(err);
    }
  }

  async store(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const dto = req.body as CreateUserInput;
      const user = await usersService.create(dto);
      this.created(res, user, 'User created successfully');
    } catch (err) {
      next(err);
    }
  }

  async update(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const dto = req.body as UpdateUserInput;
      const user = await usersService.update(String(req.params['id'] ?? ''), dto);
      this.ok(res, user, 'User updated successfully');
    } catch (err) {
      next(err);
    }
  }

  async destroy(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      await usersService.remove(String(req.params['id'] ?? ''));
      this.noContent(res);
    } catch (err) {
      next(err);
    }
  }
}

export const usersController = new UsersController();
