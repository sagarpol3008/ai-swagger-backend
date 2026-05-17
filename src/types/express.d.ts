/**
 * Global Express augmentations.
 *
 * Request:
 *   req.user          — populated by requireAuth / optionalAuth after JWT verification.
 *   req.correlationId — unique request ID set by requestLogger middleware; echoed
 *                       back in the X-Correlation-ID response header and every log line.
 *
 * Response:
 *   res.success()     — sends a typed ApiResponse envelope (2xx).
 *   res.error()       — sends an ApiResponse error envelope (4xx / 5xx).
 *
 * Both helpers are attached by responseFormatter middleware before any route runs.
 * Types are inlined here (no imports) so the file stays a pure ambient declaration.
 */
declare namespace Express {
  interface Request {
    user?: {
      id: string;
      email: string;
      name: string;
      /** Role is present when embedded in the JWT payload or populated post-auth. */
      role?: string;
    };
    /** RFC-4122 UUID assigned to every inbound request by requestLogger. */
    correlationId: string;
  }

  interface Response {
    /**
     * Send a successful ApiResponse envelope.
     * @param data     - Response payload
     * @param message  - Optional human-readable message
     * @param meta     - Pagination metadata (page, limit, total, totalPages)
     * @param statusCode - HTTP status (default 200)
     */
    success<T>(
      data: T,
      message?: string,
      meta?: { page: number; limit: number; total: number; totalPages: number },
      statusCode?: number,
    ): void;

    /**
     * Send an error ApiResponse envelope.
     * @param message    - Top-level error message
     * @param errors     - Per-field validation errors
     * @param statusCode - HTTP status (default 500)
     */
    error(
      message: string,
      errors?: Array<{ field: string; message: string }>,
      statusCode?: number,
    ): void;
  }
}
