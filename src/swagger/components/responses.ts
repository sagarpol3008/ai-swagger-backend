/**
 * Reusable OpenAPI response objects.
 * Reference with: $ref: '#/components/responses/NotFound'
 *
 * Every response — success or error — uses the same JSON envelope so the client
 * always receives { success, message, data?, errors? } regardless of status code,
 * making front-end error handling deterministic.
 *
 * Every response also includes X-Correlation-ID so request traces can be linked
 * to server log entries.
 */

type ResponseObject = Record<string, unknown>;

// ── Shared header definitions ─────────────────────────────────────────────────

const correlationIdHeader = {
  'X-Correlation-ID': {
    description: 'Unique request trace identifier — include in bug reports',
    schema: {
      type: 'string',
      format: 'uuid',
      example: '550e8400-e29b-41d4-a716-446655440000',
    },
  },
};

// ── 4xx ─────────────────────────────────────────────────────────────────────

const BadRequest: ResponseObject = {
  description: '400 — Malformed request or failed schema validation',
  headers: correlationIdHeader,
  content: {
    'application/json': {
      schema: { $ref: '#/components/schemas/ValidationErrorResponse' },
      example: {
        success: false,
        message: 'Validation failed',
        errors: [
          { field: 'email', message: 'Must be a valid email address' },
          { field: 'password', message: 'Minimum 8 characters required' },
        ],
      },
    },
  },
};

const Unauthorized: ResponseObject = {
  description: '401 — Missing or invalid access token',
  headers: correlationIdHeader,
  content: {
    'application/json': {
      schema: { $ref: '#/components/schemas/ErrorResponse' },
      example: {
        success: false,
        message: 'Access token has expired — please log in again',
      },
    },
  },
};

const Forbidden: ResponseObject = {
  description: '403 — Authenticated but lacking required permissions',
  headers: correlationIdHeader,
  content: {
    'application/json': {
      schema: { $ref: '#/components/schemas/ErrorResponse' },
      example: {
        success: false,
        message: 'Access denied — required role: admin',
      },
    },
  },
};

const NotFound: ResponseObject = {
  description: '404 — Requested resource does not exist',
  headers: correlationIdHeader,
  content: {
    'application/json': {
      schema: { $ref: '#/components/schemas/ErrorResponse' },
      example: {
        success: false,
        message: 'User 550e8400-e29b-41d4-a716-446655440000 not found',
      },
    },
  },
};

const Conflict: ResponseObject = {
  description: '409 — Resource state conflict (e.g. duplicate email)',
  headers: correlationIdHeader,
  content: {
    'application/json': {
      schema: { $ref: '#/components/schemas/ErrorResponse' },
      example: {
        success: false,
        message: 'A user with this email address already exists',
      },
    },
  },
};

const UnprocessableEntity: ResponseObject = {
  description: '422 — Semantically invalid input (business-rule violation)',
  headers: correlationIdHeader,
  content: {
    'application/json': {
      schema: { $ref: '#/components/schemas/ErrorResponse' },
      example: {
        success: false,
        message: 'Cannot deactivate the last admin account',
      },
    },
  },
};

const TooManyRequests: ResponseObject = {
  description: '429 — Rate limit exceeded',
  headers: {
    ...correlationIdHeader,
    'Retry-After': {
      description: 'Seconds until the rate-limit window resets',
      schema: { type: 'integer', example: 30 },
    },
    'X-RateLimit-Limit': {
      description: 'Maximum number of requests allowed per window',
      schema: { type: 'integer', example: 100 },
    },
    'X-RateLimit-Remaining': {
      description: 'Number of requests remaining in the current window',
      schema: { type: 'integer', example: 0 },
    },
    'X-RateLimit-Reset': {
      description: 'Unix timestamp (seconds) when the rate-limit window resets',
      schema: { type: 'integer', example: 1716048000 },
    },
  },
  content: {
    'application/json': {
      schema: { $ref: '#/components/schemas/ErrorResponse' },
      example: { success: false, message: 'Too many requests — please slow down' },
    },
  },
};

// ── 5xx ─────────────────────────────────────────────────────────────────────

const InternalServerError: ResponseObject = {
  description: '500 — Unexpected server-side error',
  headers: correlationIdHeader,
  content: {
    'application/json': {
      schema: { $ref: '#/components/schemas/ErrorResponse' },
      example: { success: false, message: 'Internal server error' },
    },
  },
};

// ── 2xx (no-content) ─────────────────────────────────────────────────────────

const NoContent: ResponseObject = {
  description: '204 — Operation succeeded; no response body',
  headers: correlationIdHeader,
};

// ── Export ───────────────────────────────────────────────────────────────────

export const globalResponses: Record<string, ResponseObject> = {
  BadRequest,
  Unauthorized,
  Forbidden,
  NotFound,
  Conflict,
  UnprocessableEntity,
  TooManyRequests,
  InternalServerError,
  NoContent,
};
