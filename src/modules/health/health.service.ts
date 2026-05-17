import { BaseService } from '@services/base.service';
import { appConfig } from '@config/app.config';
import type {
  HealthStatus,
  LivenessResult,
  ReadinessResult,
  MemoryStats,
  ProcessInfo,
} from './interfaces/health.interface';

// Memory usage above this threshold downgrades readiness status to `degraded`.
const MEMORY_DEGRADED_THRESHOLD_PERCENT = 90;

export class HealthService extends BaseService {
  /**
   * Liveness check — fast path.
   *
   * Only verifies the process is alive and the event loop is ticking.
   * Never performs I/O or checks external services.
   */
  liveness(): LivenessResult {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
      uptimeSeconds: this.roundTwoDp(process.uptime()),
      environment: appConfig.server.env,
      version: appConfig.server.version,
    };
  }

  /**
   * Readiness check — deeper diagnostic.
   *
   * Evaluates memory pressure and collects process metadata.
   * Returns `degraded` if heap usage exceeds the configured threshold.
   *
   * Extend this method to ping databases, caches, and external APIs before
   * returning `ok` — a failing dependency should set `status` to `degraded`
   * or `down` as appropriate.
   */
  readiness(): ReadinessResult {
    const memory = this.collectMemoryStats();
    const processInfo = this.collectProcessInfo();

    const status: HealthStatus =
      memory.usagePercent > MEMORY_DEGRADED_THRESHOLD_PERCENT ? 'degraded' : 'ok';

    return {
      ...this.liveness(),
      status,
      memory,
      process: processInfo,
    };
  }

  // ── Private helpers ─────────────────────────────────────────────────────────

  private collectMemoryStats(): MemoryStats {
    const mem = process.memoryUsage();
    const heapUsedMb = this.toMb(mem.heapUsed);
    const heapTotalMb = this.toMb(mem.heapTotal);

    return {
      heapUsedMb,
      heapTotalMb,
      rssMb: this.toMb(mem.rss),
      usagePercent: this.roundTwoDp((mem.heapUsed / mem.heapTotal) * 100),
    };
  }

  private collectProcessInfo(): ProcessInfo {
    return {
      pid: process.pid,
      nodeVersion: process.version,
      platform: process.platform,
      arch: process.arch,
    };
  }

  private toMb(bytes: number): number {
    return this.roundTwoDp(bytes / 1024 / 1024);
  }

  private roundTwoDp(n: number): number {
    return Math.round(n * 100) / 100;
  }
}

export const healthService = new HealthService();
