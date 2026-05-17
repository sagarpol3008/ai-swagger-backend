// ── Status literal ────────────────────────────────────────────────────────────

/**
 * Represents the operational health of the service or one of its dependencies.
 *
 * - `ok`       All systems nominal.
 * - `degraded` Operational but under stress (high memory, slow dependency, etc.).
 *              Traffic should still be routed but alerts should fire.
 * - `down`     Critical failure — cannot serve requests. Remove from load-balancer.
 */
export type HealthStatus = 'ok' | 'degraded' | 'down';

// ── Sub-structures ────────────────────────────────────────────────────────────

export interface MemoryStats {
  /** V8 heap currently in use (MB, 2 dp) */
  heapUsedMb: number;
  /** Total V8 heap allocated (MB, 2 dp) */
  heapTotalMb: number;
  /** Resident set size — total memory held by the OS process (MB, 2 dp) */
  rssMb: number;
  /** Heap used expressed as a percentage of total heap (0–100, 2 dp) */
  usagePercent: number;
}

export interface ProcessInfo {
  /** OS-level process identifier */
  pid: number;
  /** Node.js runtime version string (e.g. `v20.11.0`) */
  nodeVersion: string;
  /** Operating system platform (e.g. `linux`, `darwin`, `win32`) */
  platform: string;
  /** CPU architecture (e.g. `x64`, `arm64`) */
  arch: string;
}

// ── Result shapes ─────────────────────────────────────────────────────────────

/**
 * Returned by the liveness probe (`GET /health`).
 * Lightweight — only confirms the event loop is responsive.
 */
export interface LivenessResult {
  status: HealthStatus;
  /** ISO 8601 UTC timestamp captured at the moment of the check */
  timestamp: string;
  /** Seconds the process has been running (2 dp) */
  uptimeSeconds: number;
  /** Runtime environment name from `NODE_ENV` */
  environment: string;
  /** Semver version from `package.json` */
  version: string;
}

/**
 * Returned by the readiness probe (`GET /health/ready`).
 * Extends liveness with system-level diagnostics used to determine
 * whether the instance should receive production traffic.
 */
export interface ReadinessResult extends LivenessResult {
  memory: MemoryStats;
  process: ProcessInfo;
}
