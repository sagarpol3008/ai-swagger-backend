/**
 * Reusable OpenAPI example objects.
 * Reference with: $ref: '#/components/examples/UserAdminFull'
 *
 * Separate examples from schema definitions so the same schema can be shown
 * with multiple real-world payloads (admin user vs guest user, etc.).
 * All examples use the complete ApiResponse envelope shape.
 */

type ExampleObject = {
  summary: string;
  description?: string;
  value: unknown;
};

// ── Error examples ───────────────────────────────────────────────────────────

const ErrorNotFound: ExampleObject = {
  summary: '404 Not Found',
  value: {
    success: false,
    message: 'User 550e8400-e29b-41d4-a716-446655440000 not found',
  },
};

const ErrorUnauthorized: ExampleObject = {
  summary: '401 Unauthorized',
  value: {
    success: false,
    message: 'Access token has expired — please log in again',
  },
};

const ErrorValidation: ExampleObject = {
  summary: '400 Validation failure',
  value: {
    success: false,
    message: 'Validation failed',
    errors: [
      { field: 'email', message: 'Must be a valid email address' },
      { field: 'password', message: 'Minimum 8 characters required' },
    ],
  },
};

// ── Pagination examples ──────────────────────────────────────────────────────

const PaginationMetaFirstPage: ExampleObject = {
  summary: 'First page of results',
  value: { page: 1, limit: 20, total: 142, totalPages: 8 },
};

const PaginationMetaLastPage: ExampleObject = {
  summary: 'Last (partial) page',
  value: { page: 8, limit: 20, total: 142, totalPages: 8 },
};

// ── User examples (complete with all 7 fields including status) ───────────────

const UserAdminFull: ExampleObject = {
  summary: 'Admin user — full object',
  description: 'A user with the admin role, active status, and all required fields',
  value: {
    success: true,
    data: {
      id: '123e4567-e89b-12d3-a456-426614174000',
      name: 'Alice Admin',
      email: 'alice@example.com',
      role: 'admin',
      status: 'active',
      createdAt: '2026-01-15T09:00:00.000Z',
      updatedAt: '2026-03-01T12:30:00.000Z',
    },
  },
};

const UserRegularFull: ExampleObject = {
  summary: 'Regular user — full object',
  description: 'A standard user with the user role and active status',
  value: {
    success: true,
    data: {
      id: '987fcdeb-51d4-4e3f-b2a1-234567890abc',
      name: 'Bob User',
      email: 'bob@example.com',
      role: 'user',
      status: 'active',
      createdAt: '2026-06-20T14:00:00.000Z',
      updatedAt: '2026-06-20T14:00:00.000Z',
    },
  },
};

const UserListFull: ExampleObject = {
  summary: 'Paginated user list — full envelope',
  description: 'Complete UserListResponse with data array and pagination meta',
  value: {
    success: true,
    data: [
      {
        id: '123e4567-e89b-12d3-a456-426614174000',
        name: 'Alice Admin',
        email: 'alice@example.com',
        role: 'admin',
        status: 'active',
        createdAt: '2026-01-15T09:00:00.000Z',
        updatedAt: '2026-03-01T12:30:00.000Z',
      },
      {
        id: '987fcdeb-51d4-4e3f-b2a1-234567890abc',
        name: 'Bob User',
        email: 'bob@example.com',
        role: 'user',
        status: 'active',
        createdAt: '2026-06-20T14:00:00.000Z',
        updatedAt: '2026-06-20T14:00:00.000Z',
      },
    ],
    meta: {
      page: 1,
      limit: 20,
      total: 2,
      totalPages: 1,
    },
  },
};

// ── Auth examples ────────────────────────────────────────────────────────────

const AuthResponseFull: ExampleObject = {
  summary: 'Successful auth — full envelope',
  description: 'Complete AuthResponse with user profile and access tokens',
  value: {
    success: true,
    message: 'Account created successfully',
    data: {
      user: {
        id: '123e4567-e89b-12d3-a456-426614174000',
        name: 'Alice Smith',
        email: 'alice@example.com',
        createdAt: '2026-05-17T12:00:00.000Z',
      },
      tokens: {
        accessToken:
          'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjNlNDU2Ny1lODliLTEyZDMtYTQ1Ni00MjY2MTQxNzQwMDAiLCJlbWFpbCI6ImFsaWNlQGV4YW1wbGUuY29tIiwibmFtZSI6IkFsaWNlIFNtaXRoIiwiaWF0IjoxNzE2MDQ4MDAwLCJleHAiOjE3MTYwNTE2MDB9.dGVzdF9zaWduYXR1cmVfbm90X3JlYWw',
        tokenType: 'Bearer',
        expiresIn: 3600,
      },
    },
  },
};

const ValidationErrorFull: ExampleObject = {
  summary: 'Validation error — full envelope',
  description: 'Complete ValidationErrorResponse with two field-level errors',
  value: {
    success: false,
    message: 'Validation failed',
    errors: [
      { field: 'email', message: 'Must be a valid email address' },
      {
        field: 'password',
        message: 'Password must contain at least one uppercase letter',
      },
    ],
  },
};

// ── Legacy examples (kept for backward compatibility) ─────────────────────────

const UserAdmin: ExampleObject = {
  summary: 'Admin user',
  description: 'A user with the admin role and full permissions',
  value: {
    id: '123e4567-e89b-12d3-a456-426614174000',
    name: 'Alice Admin',
    email: 'alice@example.com',
    role: 'admin',
    status: 'active',
    createdAt: '2026-01-15T09:00:00.000Z',
    updatedAt: '2026-03-01T12:30:00.000Z',
  },
};

const UserRegular: ExampleObject = {
  summary: 'Regular user',
  description: 'A standard user with read/write access to their own data',
  value: {
    id: '987fcdeb-51d4-4e3f-b2a1-234567890abc',
    name: 'Bob User',
    email: 'bob@example.com',
    role: 'user',
    status: 'active',
    createdAt: '2026-06-20T14:00:00.000Z',
    updatedAt: '2026-06-20T14:00:00.000Z',
  },
};

const AuthTokensExample: ExampleObject = {
  summary: 'Successful token pair',
  description: 'Short-lived access token',
  value: {
    accessToken:
      'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjMiLCJlbWFpbCI6ImFsaWNlQGV4YW1wbGUuY29tIiwicm9sZSI6ImFkbWluIiwiaWF0IjoxNzAwMDAwMDAwLCJleHAiOjE3MDAwMDM2MDB9.abc123',
    tokenType: 'Bearer',
    expiresIn: 3600,
  },
};

const LoginRequestExample: ExampleObject = {
  summary: 'Typical login payload',
  value: { email: 'alice@example.com', password: 'S3cur3P@ssw0rd!' },
};

const RegisterRequestExample: ExampleObject = {
  summary: 'New user registration',
  value: {
    name: 'Alice Admin',
    email: 'alice@example.com',
    password: 'S3cur3P@ssw0rd!',
  },
};

// ── Export ───────────────────────────────────────────────────────────────────

export const globalExamples: Record<string, ExampleObject> = {
  // Error examples
  ErrorNotFound,
  ErrorUnauthorized,
  ErrorValidation,
  // Pagination examples
  PaginationMetaFirstPage,
  PaginationMetaLastPage,
  // Full envelope examples
  UserAdminFull,
  UserRegularFull,
  UserListFull,
  AuthResponseFull,
  ValidationErrorFull,
  // Legacy examples
  UserAdmin,
  UserRegular,
  AuthTokensExample,
  LoginRequestExample,
  RegisterRequestExample,
};
