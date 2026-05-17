/**
 * Reusable OpenAPI parameter objects.
 * Reference with: $ref: '#/components/parameters/PathId'
 *
 * Centralising parameters means a change to (e.g.) the id format description
 * propagates to every endpoint that references it automatically.
 */

type ParameterObject = Record<string, unknown>;

// ── Path parameters ──────────────────────────────────────────────────────────

const PathId: ParameterObject = {
  name: 'id',
  in: 'path',
  required: true,
  description: 'Unique resource identifier (UUID v4)',
  schema: {
    type: 'string',
    format: 'uuid',
    example: '123e4567-e89b-12d3-a456-426614174000',
  },
};

// ── Pagination query parameters ──────────────────────────────────────────────

const PageQuery: ParameterObject = {
  name: 'page',
  in: 'query',
  required: false,
  description: 'Page number to retrieve (1-based index)',
  schema: {
    type: 'integer',
    minimum: 1,
    default: 1,
    example: 1,
  },
};

const LimitQuery: ParameterObject = {
  name: 'limit',
  in: 'query',
  required: false,
  description: 'Number of items per page (max 100)',
  schema: {
    type: 'integer',
    minimum: 1,
    maximum: 100,
    default: 20,
    example: 20,
  },
};

// ── Sorting query parameters ─────────────────────────────────────────────────

const SortQuery: ParameterObject = {
  name: 'sort',
  in: 'query',
  required: false,
  description: 'Field name to sort results by',
  schema: {
    type: 'string',
    example: 'createdAt',
  },
};

const OrderQuery: ParameterObject = {
  name: 'order',
  in: 'query',
  required: false,
  description: 'Sort direction',
  schema: {
    type: 'string',
    enum: ['asc', 'desc'],
    default: 'asc',
  },
};

// ── User-specific filter and sort parameters ─────────────────────────────────

const UserSortQuery: ParameterObject = {
  name: 'sort',
  in: 'query',
  required: false,
  description: 'Field to sort users by',
  schema: {
    type: 'string',
    enum: ['name', 'email', 'createdAt', 'updatedAt'],
    default: 'createdAt',
  },
};

const UserRoleFilter: ParameterObject = {
  name: 'role',
  in: 'query',
  required: false,
  description: 'Filter users by role',
  schema: {
    type: 'string',
    enum: ['admin', 'user', 'moderator'],
  },
};

const UserStatusFilter: ParameterObject = {
  name: 'status',
  in: 'query',
  required: false,
  description: 'Filter users by account status',
  schema: {
    type: 'string',
    enum: ['active', 'inactive', 'suspended'],
  },
};

const SearchQuery: ParameterObject = {
  name: 'q',
  in: 'query',
  required: false,
  description: 'Full-text search — matches name or email, case-insensitive',
  schema: {
    type: 'string',
    example: 'alice',
  },
};

// ── Export ───────────────────────────────────────────────────────────────────

export const globalParameters: Record<string, ParameterObject> = {
  PathId,
  PageQuery,
  LimitQuery,
  SortQuery,
  OrderQuery,
  UserSortQuery,
  UserRoleFilter,
  UserStatusFilter,
  SearchQuery,
};
