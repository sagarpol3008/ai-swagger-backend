import type { Response } from 'express';
import type { ApiResponse, PaginationMeta } from '@app-types/api.types';
import { successResponse, errorResponse } from '@app-types/api.types';

export abstract class BaseController {
  protected send<T>(res: Response, statusCode: number, body: ApiResponse<T>): void {
    res.status(statusCode).json(body);
  }

  protected ok<T>(res: Response, data: T, message?: string, meta?: PaginationMeta): void {
    this.send(res, 200, successResponse(data, message, meta));
  }

  protected created<T>(res: Response, data: T, message?: string): void {
    this.send(res, 201, successResponse(data, message));
  }

  protected noContent(res: Response): void {
    res.status(204).send();
  }

  protected badRequest(res: Response, message: string): void {
    this.send(res, 400, errorResponse(message));
  }
}
