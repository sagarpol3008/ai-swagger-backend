import { Router } from 'express';
import { healthController } from './health.controller';

const router = Router();

/**
 * @openapi
 * /health:
 *   get:
 *     tags: [Health]
 *     summary: Liveness probe
 *     description: |
 *       Confirms that the Node.js process is alive and the event loop is
 *       responsive. This is the **lightest** possible health check — no I/O,
 *       no dependency calls, no database pings.
 *
 *       **Kubernetes livenessProbe example**
 *       ```yaml
 *       livenessProbe:
 *         httpGet:
 *           path: /api/v1/health
 *           port: 3000
 *         initialDelaySeconds: 5
 *         periodSeconds: 10
 *         failureThreshold: 3
 *       ```
 *
 *       Always returns `200` while the process is running.
 *     security: []
 *     responses:
 *       200:
 *         description: Process is alive and event loop is responsive
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/LivenessResponse'
 *             examples:
 *               healthy:
 *                 summary: Healthy production instance
 *                 value:
 *                   success: true
 *                   data:
 *                     status: ok
 *                     timestamp: '2026-05-17T12:00:00.000Z'
 *                     uptimeSeconds: 3600.42
 *                     environment: production
 *                     version: 1.0.0
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
router.get('/', healthController.check.bind(healthController));

/**
 * @openapi
 * /health/ready:
 *   get:
 *     tags: [Health]
 *     summary: Readiness probe
 *     description: |
 *       Reports whether this instance is ready to receive production traffic.
 *       In addition to confirming liveness it evaluates:
 *
 *       - **Memory pressure** — heap usage above 90 % sets status to `degraded`
 *       - **Process diagnostics** — PID, Node version, platform, architecture
 *
 *       Extend `HealthService.readiness()` to also ping your database, Redis,
 *       or any downstream service that must be reachable before this instance
 *       can safely handle requests.
 *
 *       **Kubernetes readinessProbe example**
 *       ```yaml
 *       readinessProbe:
 *         httpGet:
 *           path: /api/v1/health/ready
 *           port: 3000
 *         initialDelaySeconds: 10
 *         periodSeconds: 15
 *         failureThreshold: 2
 *       ```
 *
 *       Returns `200` when `status` is `ok`.
 *       Returns `503` when `status` is `degraded` or `down` — the full payload
 *       is still included so on-call engineers can inspect what triggered it.
 *     security: []
 *     responses:
 *       200:
 *         description: Instance is ready to serve traffic
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ReadinessResponse'
 *             examples:
 *               ready:
 *                 summary: Healthy instance with normal memory
 *                 value:
 *                   success: true
 *                   data:
 *                     status: ok
 *                     timestamp: '2026-05-17T12:00:00.000Z'
 *                     uptimeSeconds: 3600.42
 *                     environment: production
 *                     version: 1.0.0
 *                     memory:
 *                       heapUsedMb: 45.23
 *                       heapTotalMb: 67.10
 *                       rssMb: 89.34
 *                       usagePercent: 67.38
 *                     process:
 *                       pid: 31337
 *                       nodeVersion: v20.11.0
 *                       platform: linux
 *                       arch: x64
 *       503:
 *         description: |
 *           Instance is **not** ready. The response body explains why
 *           (check `data.status` and `data.memory.usagePercent`).
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ReadinessResponse'
 *             examples:
 *               degraded:
 *                 summary: Memory pressure above 90 % threshold
 *                 value:
 *                   success: true
 *                   data:
 *                     status: degraded
 *                     timestamp: '2026-05-17T12:00:00.000Z'
 *                     uptimeSeconds: 7210.05
 *                     environment: production
 *                     version: 1.0.0
 *                     memory:
 *                       heapUsedMb: 62.10
 *                       heapTotalMb: 67.10
 *                       rssMb: 120.50
 *                       usagePercent: 92.55
 *                     process:
 *                       pid: 31337
 *                       nodeVersion: v20.11.0
 *                       platform: linux
 *                       arch: x64
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
router.get('/ready', healthController.ready.bind(healthController));

export { router as healthRouter };
