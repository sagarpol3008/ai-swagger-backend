import { env, isDev, isProd, isTest, isStaging } from './env';
import packageJson from '../../package.json';

/**
 * Typed, immutable application configuration.
 *
 * Every consumer imports from here — never from env.ts directly.
 * This keeps the rest of the codebase decoupled from Zod and process.env,
 * and gives a single place to add derived / computed values.
 *
 * Sections:
 *   appConfig.server        Core server settings
 *   appConfig.cors          Cross-origin resource sharing
 *   appConfig.swagger       API docs
 *   appConfig.log           Logging level
 *   appConfig.jwt           Token signing and bcrypt
 *   appConfig.rateLimiting  Request-rate caps
 *   appConfig.request       HTTP body handling
 */
export const appConfig = {
  // ── Server ──────────────────────────────────────────────────────────────────
  server: {
    name: env.APP_NAME,
    version: packageJson.version as string,
    /** Public base URL of this API, e.g. https://api.example.com */
    url: env.APP_URL ?? `http://localhost:${env.PORT}`,
    port: env.PORT,
    env: env.NODE_ENV,
    apiPrefix: env.API_PREFIX,

    // Convenience booleans — use these instead of comparing env.NODE_ENV strings.
    isDev,
    isProd,
    isTest,
    isStaging,
  },

  // ── CORS ────────────────────────────────────────────────────────────────────
  cors: {
    /**
     * Allowed origin(s). A comma-separated string is split into an array so
     * Express CORS middleware can handle multiple origins:
     *   CORS_ORIGIN=https://app.com,https://admin.app.com
     */
    origin: env.CORS_ORIGIN.includes(',')
      ? env.CORS_ORIGIN.split(',').map((o) => o.trim())
      : env.CORS_ORIGIN,
    credentials: true,
  },

  // ── Swagger ─────────────────────────────────────────────────────────────────
  swagger: {
    enabled: env.SWAGGER_ENABLED,
    route: env.SWAGGER_ROUTE,
  },

  // ── Logging ──────────────────────────────────────────────────────────────────
  log: {
    level: env.LOG_LEVEL,
  },

  // ── JWT / Authentication ─────────────────────────────────────────────────────
  jwt: {
    secret: env.JWT_SECRET,
    /** Access-token lifetime in seconds (passed directly to jsonwebtoken expiresIn). */
    expiresIn: env.JWT_EXPIRES_IN,
    bcryptRounds: env.BCRYPT_ROUNDS,
  },

  // ── Rate limiting ────────────────────────────────────────────────────────────
  rateLimiting: {
    /** Sliding window duration in milliseconds. */
    windowMs: env.RATE_LIMIT_WINDOW_MS,
    /** Maximum requests allowed per IP per window. */
    maxRequests: env.RATE_LIMIT_MAX_REQUESTS,
  },

  // ── Request handling ──────────────────────────────────────────────────────────
  request: {
    /** Maximum allowed request body size. Passed to express.json() limit option. */
    bodyLimit: env.REQUEST_BODY_LIMIT,
  },
} as const;

export type AppConfig = typeof appConfig;

// Backwards-compat alias — avoids touching every existing import.
// Remove once all imports migrate to the sectioned shape above.
/** @deprecated Use appConfig.server.isDev */
export const isDevelopment = isDev;
