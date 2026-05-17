import type { Request, Response } from 'express';
import { BaseController } from '@controllers/base.controller';
import { successResponse } from '@app-types/api.types';
import { healthService } from './health.service';

export class HealthController extends BaseController {
  /**
   * GET /health — liveness probe.
   * Always returns 200 when the process is alive.
   */
  check(_req: Request, res: Response): void {
    this.ok(res, healthService.liveness());
  }

  /**
   * GET /health/ready — readiness probe.
   * Returns 200 when status is `ok`, 503 when `degraded` or `down`.
   * The full diagnostic payload is included in both cases so ops teams
   * can inspect what triggered the non-ready state.
   */
  ready(_req: Request, res: Response): void {
    const result = healthService.readiness();
    const httpStatus = result.status === 'ok' ? 200 : 503;
    this.send(res, httpStatus, successResponse(result));
  }
}

export const healthController = new HealthController();
