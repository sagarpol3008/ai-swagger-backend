// ── Domain enums ──────────────────────────────────────────────────────────────

export type UserRole = 'admin' | 'user' | 'moderator';

export type UserStatus = 'active' | 'inactive' | 'suspended';

// ── Internal model ────────────────────────────────────────────────────────────
// Shape stored in the data layer. Date fields are native Date objects.
// Never serialised directly to clients.

export interface IUser {
  id: string;
  name: string;
  email: string;         // always lowercase
  role: UserRole;
  status: UserStatus;
  createdAt: Date;
  updatedAt: Date;
}

// ── DTOs ──────────────────────────────────────────────────────────────────────
// Validated input shapes that reach the service after Zod parsing.
// Password intentionally absent — auth credentials live in the auth module.

export interface CreateUserDTO {
  name: string;
  email: string;
  role: UserRole;
}

export interface UpdateUserDTO {
  name?: string;
  email?: string;
  role?: UserRole;
  status?: UserStatus;
}

// ── Public response shape ─────────────────────────────────────────────────────
// Dates serialised to ISO strings; safe to send to any client.

export interface UserResponse {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  createdAt: string;
  updatedAt: string;
}

// ── Repository-level filter bag ───────────────────────────────────────────────

export interface UserFilters {
  role?: UserRole;
  status?: UserStatus;
  /** Full-text search across name and email (case-insensitive) */
  q?: string;
}
