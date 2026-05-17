/**
 * Global reusable component schemas.
 * ALL schemas live here — no @openapi components: blocks in controllers.
 * Route files reference these via $ref: '#/components/schemas/<Name>'.
 */

// Minimal structural type for OpenAPI 3 schema objects.
// Full spec: https://spec.openapis.org/oas/v3.0.3#schema-object
type Schema = Record<string, unknown>;

// ── Primitives ──────────────────────────────────────────────────────────────

const FieldError: Schema = {
  type: 'object',
  required: ['field', 'message'],
  properties: {
    field: {
      type: 'string',
      description: 'The request field that failed validation',
      example: 'email',
    },
    message: {
      type: 'string',
      description: 'Human-readable reason for the failure',
      example: 'Must be a valid email address',
    },
  },
};

// ── Error envelopes ──────────────────────────────────────────────────────────

const ErrorResponse: Schema = {
  type: 'object',
  required: ['success', 'message'],
  properties: {
    success: {
      type: 'boolean',
      enum: [false],
      description: 'Always false for error responses',
      example: false,
    },
    message: {
      type: 'string',
      description: 'Short, human-readable error summary',
      example: 'Resource not found',
    },
  },
};

const ValidationErrorResponse: Schema = {
  type: 'object',
  required: ['success', 'message', 'errors'],
  properties: {
    success: {
      type: 'boolean',
      enum: [false],
      description: 'Always false for error responses',
      example: false,
    },
    message: {
      type: 'string',
      description: 'High-level summary of the validation failure',
      example: 'Validation failed',
    },
    errors: {
      type: 'array',
      minItems: 1,
      description: 'List of individual field-level validation errors',
      items: { $ref: '#/components/schemas/FieldError' },
    },
  },
};

// ── Pagination ───────────────────────────────────────────────────────────────

const PaginationMeta: Schema = {
  type: 'object',
  required: ['page', 'limit', 'total', 'totalPages'],
  properties: {
    page: {
      type: 'integer',
      minimum: 1,
      description: 'Current page number (1-based)',
      example: 1,
    },
    limit: {
      type: 'integer',
      minimum: 1,
      maximum: 100,
      description: 'Number of items returned per page',
      example: 20,
    },
    total: {
      type: 'integer',
      minimum: 0,
      description: 'Total number of matching records across all pages',
      example: 142,
    },
    totalPages: {
      type: 'integer',
      minimum: 0,
      description: 'Total number of pages for the current limit',
      example: 8,
    },
  },
};

// ── Success envelopes ────────────────────────────────────────────────────────

const SuccessResponse: Schema = {
  type: 'object',
  required: ['success', 'data'],
  properties: {
    success: {
      type: 'boolean',
      enum: [true],
      description: 'Always true for successful responses',
      example: true,
    },
    message: {
      type: 'string',
      description: 'Optional human-readable confirmation message',
      example: 'Operation completed successfully',
    },
    data: {
      type: 'object',
      description: 'Response payload — shape varies by endpoint',
    },
  },
};

const PaginatedResponse: Schema = {
  type: 'object',
  required: ['success', 'data', 'meta'],
  properties: {
    success: {
      type: 'boolean',
      enum: [true],
      description: 'Always true for successful responses',
      example: true,
    },
    data: {
      type: 'array',
      items: { type: 'object' },
      description: 'Array of resource objects for the requested page',
    },
    meta: { $ref: '#/components/schemas/PaginationMeta' },
  },
};

// ── Auth schemas ─────────────────────────────────────────────────────────────

const RegisterRequestBody: Schema = {
  type: 'object',
  required: ['name', 'email', 'password'],
  properties: {
    name: {
      type: 'string',
      minLength: 2,
      maxLength: 100,
      description: 'Display name for the new account (trimmed of leading/trailing whitespace)',
      example: 'Alice Smith',
    },
    email: {
      type: 'string',
      format: 'email',
      description: 'Email address used to log in (normalised to lowercase on save)',
      example: 'alice@example.com',
    },
    password: {
      type: 'string',
      format: 'password',
      minLength: 8,
      maxLength: 128,
      description:
        'Account password. Must contain at least: 1 uppercase letter, 1 digit, 1 special character (e.g. ! @ # $ % ^)',
      example: 'Str0ng!Pass',
    },
  },
};

const LoginRequestBody: Schema = {
  type: 'object',
  required: ['email', 'password'],
  properties: {
    email: {
      type: 'string',
      format: 'email',
      description: 'Registered email address',
      example: 'alice@example.com',
    },
    password: {
      type: 'string',
      format: 'password',
      description: 'Account password',
      example: 'Str0ng!Pass',
    },
  },
};

const UserProfile: Schema = {
  type: 'object',
  required: ['id', 'name', 'email', 'createdAt'],
  properties: {
    id: {
      type: 'string',
      format: 'uuid',
      description: 'Unique account identifier (UUID v4)',
      example: '123e4567-e89b-12d3-a456-426614174000',
    },
    name: {
      type: 'string',
      description: 'Display name of the account holder',
      example: 'Alice Smith',
    },
    email: {
      type: 'string',
      format: 'email',
      description: 'Normalised (lowercase) email address',
      example: 'alice@example.com',
    },
    createdAt: {
      type: 'string',
      format: 'date-time',
      description: 'Account creation timestamp (ISO 8601 UTC)',
      example: '2026-05-17T12:00:00.000Z',
    },
  },
};

const AuthTokens: Schema = {
  type: 'object',
  required: ['accessToken', 'tokenType', 'expiresIn'],
  properties: {
    accessToken: {
      type: 'string',
      description:
        'Signed JWT. Include in the Authorization header of protected requests: `Authorization: Bearer <accessToken>`',
      example:
        'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjMiLCJlbWFpbCI6ImFsaWNlQGV4YW1wbGUuY29tIiwibmFtZSI6IkFsaWNlIFNtaXRoIiwiaWF0IjoxNzAwMDAwMDAwLCJleHAiOjE3MDAwMDM2MDB9.sig',
    },
    tokenType: {
      type: 'string',
      enum: ['Bearer'],
      description: 'Token scheme — always "Bearer" for use in Authorization header',
      example: 'Bearer',
    },
    expiresIn: {
      type: 'integer',
      description: 'Token lifetime in seconds (default: 3600 = 1 hour)',
      example: 3600,
    },
  },
};

const AuthResponse: Schema = {
  type: 'object',
  required: ['success', 'data'],
  properties: {
    success: {
      type: 'boolean',
      enum: [true],
      description: 'Always true for successful auth responses',
      example: true,
    },
    message: {
      type: 'string',
      description: 'Human-readable confirmation (e.g. "Account created successfully")',
      example: 'Account created successfully',
    },
    data: {
      type: 'object',
      required: ['user', 'tokens'],
      description: 'Authentication payload containing the user profile and access tokens',
      properties: {
        user: { $ref: '#/components/schemas/UserProfile' },
        tokens: { $ref: '#/components/schemas/AuthTokens' },
      },
    },
  },
};

const ProfileResponse: Schema = {
  type: 'object',
  required: ['success', 'data'],
  properties: {
    success: {
      type: 'boolean',
      enum: [true],
      description: 'Always true for successful responses',
      example: true,
    },
    data: { $ref: '#/components/schemas/UserProfile' },
  },
};

// ── Users schemas ─────────────────────────────────────────────────────────────

const User: Schema = {
  type: 'object',
  required: ['id', 'name', 'email', 'role', 'status', 'createdAt', 'updatedAt'],
  properties: {
    id: {
      type: 'string',
      format: 'uuid',
      description: 'Unique user identifier (UUID v4)',
      example: '550e8400-e29b-41d4-a716-446655440000',
    },
    name: {
      type: 'string',
      description: 'Display name of the user',
      example: 'Alice Admin',
    },
    email: {
      type: 'string',
      format: 'email',
      description: 'Normalised (lowercase) email address',
      example: 'alice@example.com',
    },
    role: {
      type: 'string',
      enum: ['admin', 'user', 'moderator'],
      description:
        'Access level: "admin" = full access, "moderator" = elevated read/write, "user" = standard access',
      example: 'admin',
    },
    status: {
      type: 'string',
      enum: ['active', 'inactive', 'suspended'],
      description:
        'Account status: "active" = can log in, "inactive" = soft-disabled, "suspended" = locked pending review',
      example: 'active',
    },
    createdAt: {
      type: 'string',
      format: 'date-time',
      description: 'ISO 8601 UTC timestamp when the account was created',
      example: '2026-04-17T12:00:00.000Z',
    },
    updatedAt: {
      type: 'string',
      format: 'date-time',
      description: 'ISO 8601 UTC timestamp of the most recent account update',
      example: '2026-05-17T09:30:00.000Z',
    },
  },
};

const CreateUserRequestBody: Schema = {
  type: 'object',
  required: ['name', 'email'],
  properties: {
    name: {
      type: 'string',
      minLength: 2,
      maxLength: 100,
      description: 'Display name for the new user',
      example: 'Carol Newuser',
    },
    email: {
      type: 'string',
      format: 'email',
      description: 'Email address (normalised to lowercase on save)',
      example: 'carol@example.com',
    },
    role: {
      type: 'string',
      enum: ['admin', 'user', 'moderator'],
      default: 'user',
      description: 'Access level — defaults to "user" if omitted',
      example: 'user',
    },
  },
};

const UpdateUserRequestBody: Schema = {
  type: 'object',
  description: 'Partial update payload. At least one field must be provided.',
  properties: {
    name: {
      type: 'string',
      minLength: 2,
      maxLength: 100,
      description: 'New display name',
      example: 'Carol Updated',
    },
    email: {
      type: 'string',
      format: 'email',
      description: 'New email address (must be unique)',
      example: 'carol.updated@example.com',
    },
    role: {
      type: 'string',
      enum: ['admin', 'user', 'moderator'],
      description: 'New access level',
      example: 'moderator',
    },
    status: {
      type: 'string',
      enum: ['active', 'inactive', 'suspended'],
      description: 'New account status',
      example: 'inactive',
    },
  },
};

const UserListResponse: Schema = {
  type: 'object',
  required: ['success', 'data', 'meta'],
  properties: {
    success: {
      type: 'boolean',
      enum: [true],
      description: 'Always true for successful responses',
      example: true,
    },
    data: {
      type: 'array',
      description: 'Array of user objects for the current page',
      items: { $ref: '#/components/schemas/User' },
    },
    meta: { $ref: '#/components/schemas/PaginationMeta' },
  },
};

const SingleUserResponse: Schema = {
  type: 'object',
  required: ['success', 'data'],
  properties: {
    success: {
      type: 'boolean',
      enum: [true],
      description: 'Always true for successful responses',
      example: true,
    },
    data: { $ref: '#/components/schemas/User' },
  },
};

// ── Health schemas ────────────────────────────────────────────────────────────

const HealthStatus: Schema = {
  type: 'string',
  enum: ['ok', 'degraded', 'down'],
  description:
    'Operational health level: "ok" = all systems nominal, "degraded" = running but under stress (alerts should fire), "down" = critical failure (remove from load-balancer)',
  example: 'ok',
};

const MemoryStats: Schema = {
  type: 'object',
  required: ['heapUsedMb', 'heapTotalMb', 'rssMb', 'usagePercent'],
  properties: {
    heapUsedMb: {
      type: 'number',
      description: 'V8 heap currently in use (megabytes)',
      example: 45.23,
    },
    heapTotalMb: {
      type: 'number',
      description: 'Total V8 heap allocated by the runtime (megabytes)',
      example: 67.1,
    },
    rssMb: {
      type: 'number',
      description: 'Resident set size — total memory held by the OS process (megabytes)',
      example: 89.34,
    },
    usagePercent: {
      type: 'number',
      minimum: 0,
      maximum: 100,
      description:
        'Heap used as a percentage of total heap. Values above 90% set status to "degraded".',
      example: 67.38,
    },
  },
};

const ProcessInfo: Schema = {
  type: 'object',
  required: ['pid', 'nodeVersion', 'platform', 'arch'],
  properties: {
    pid: {
      type: 'integer',
      description: 'OS process identifier assigned by the kernel',
      example: 31337,
    },
    nodeVersion: {
      type: 'string',
      description: 'Node.js runtime version string',
      example: 'v20.11.0',
    },
    platform: {
      type: 'string',
      description: 'Operating system platform identifier (e.g. linux, darwin, win32)',
      example: 'linux',
    },
    arch: {
      type: 'string',
      description: 'CPU architecture (e.g. x64, arm64)',
      example: 'x64',
    },
  },
};

const LivenessData: Schema = {
  type: 'object',
  required: ['status', 'timestamp', 'uptimeSeconds', 'environment', 'version'],
  properties: {
    status: { $ref: '#/components/schemas/HealthStatus' },
    timestamp: {
      type: 'string',
      format: 'date-time',
      description: 'Server time at the moment of the health check (ISO 8601 UTC)',
      example: '2026-05-17T12:00:00.000Z',
    },
    uptimeSeconds: {
      type: 'number',
      description: 'Seconds elapsed since the Node.js process started',
      example: 3600.42,
    },
    environment: {
      type: 'string',
      description: 'Runtime environment derived from the NODE_ENV variable',
      example: 'production',
    },
    version: {
      type: 'string',
      description: 'Application version string from package.json',
      example: '1.0.0',
    },
  },
};

const ReadinessData: Schema = {
  allOf: [
    { $ref: '#/components/schemas/LivenessData' },
    {
      type: 'object',
      required: ['memory', 'process'],
      properties: {
        memory: { $ref: '#/components/schemas/MemoryStats' },
        process: { $ref: '#/components/schemas/ProcessInfo' },
      },
    },
  ],
};

const LivenessResponse: Schema = {
  type: 'object',
  required: ['success', 'data'],
  properties: {
    success: {
      type: 'boolean',
      enum: [true],
      description: 'Always true for successful responses',
      example: true,
    },
    data: { $ref: '#/components/schemas/LivenessData' },
  },
};

const ReadinessResponse: Schema = {
  type: 'object',
  required: ['success', 'data'],
  properties: {
    success: {
      type: 'boolean',
      enum: [true],
      description: 'Always true for successful responses',
      example: true,
    },
    data: { $ref: '#/components/schemas/ReadinessData' },
  },
};

// ── Export ───────────────────────────────────────────────────────────────────

export const globalSchemas: Record<string, Schema> = {
  // Primitives
  FieldError,
  // Error envelopes
  ErrorResponse,
  ValidationErrorResponse,
  // Pagination
  PaginationMeta,
  // Success envelopes
  SuccessResponse,
  PaginatedResponse,
  // Auth schemas
  RegisterRequestBody,
  LoginRequestBody,
  UserProfile,
  AuthTokens,
  AuthResponse,
  ProfileResponse,
  // Users schemas
  User,
  CreateUserRequestBody,
  UpdateUserRequestBody,
  UserListResponse,
  SingleUserResponse,
  // Health schemas
  HealthStatus,
  MemoryStats,
  ProcessInfo,
  LivenessData,
  ReadinessData,
  LivenessResponse,
  ReadinessResponse,
};
