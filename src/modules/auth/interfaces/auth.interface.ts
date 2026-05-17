// ── Input DTOs ─────────────────────────────────────────────────────────────────
// These shapes are derived from Zod schemas in auth.validator.ts.
// They are the *validated* payloads that reach the service layer.

export interface RegisterDTO {
  name: string;
  email: string;
  password: string;
}

export interface LoginDTO {
  email: string;
  password: string;
}

// ── Stored entity ──────────────────────────────────────────────────────────────
// Shape persisted in the data store (in-memory now, DB table later).
// Never sent to clients — password hash stays server-side.

export interface StoredUser {
  id: string;
  name: string;
  email: string;         // normalised to lowercase
  passwordHash: string;
  createdAt: Date;
}

// ── Public shapes ─────────────────────────────────────────────────────────────
// Safe to serialise and send to clients.

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  createdAt: string;     // ISO 8601
}

export interface AuthTokens {
  accessToken: string;
  tokenType: 'Bearer';
  /** Access-token lifetime in seconds */
  expiresIn: number;
}

/** Returned by register and login endpoints. */
export interface AuthResponse {
  user: UserProfile;
  tokens: AuthTokens;
}

// ── JWT payload ────────────────────────────────────────────────────────────────

export interface JwtPayload {
  /** Subject — the user's UUID */
  sub: string;
  email: string;
  name: string;
  iat?: number;
  exp?: number;
}

// ── Middleware contract ────────────────────────────────────────────────────────

/** Decoded token data attached to `req.user` by `requireAuth` middleware. */
export interface AuthenticatedUser {
  id: string;
  email: string;
  name: string;
}
