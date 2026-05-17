import { z } from 'zod';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';

// ── Multi-file env loading ────────────────────────────────────────────────────
// Files are loaded in ascending priority order (later overrides earlier).
// This mirrors the convention used by Vite / Create React App:
//
//   Priority (lowest → highest)
//   .env                        — shared baseline, committed to git
//   .env.{NODE_ENV}             — environment-specific, committed to git
//   .env.local                  — local overrides,    git-ignored
//   .env.{NODE_ENV}.local       — local env-specific, git-ignored
//
// A value set in .env.local wins over .env, and a value set in
// .env.production wins over .env. Process env vars always win over
// file-loaded vars (the shell / container takes highest precedence).

const NODE_ENV_RAW = (process.env['NODE_ENV'] ?? 'development') as string;
const ROOT = path.resolve(process.cwd());

const envFiles = [
  '.env',
  `.env.${NODE_ENV_RAW}`,
  '.env.local',
  `.env.${NODE_ENV_RAW}.local`,
];

for (const file of envFiles) {
  const filePath = path.join(ROOT, file);
  if (fs.existsSync(filePath)) {
    dotenv.config({ path: filePath, override: true });
  }
}

// ── Schema ────────────────────────────────────────────────────────────────────

const envSchema = z
  .object({
    // ── Application ──────────────────────────────────────────────────────────
    NODE_ENV: z
      .enum(['development', 'staging', 'production', 'test'])
      .default('development'),

    APP_NAME: z.string().min(1).default('ai-swagger-backend'),

    /** Public URL of this API — used in Swagger servers list and email links. */
    APP_URL: z.url().optional(),

    PORT: z.coerce.number().int().positive().max(65535).default(3000),

    /** Mount prefix for all versioned routes, e.g. /api → /api/v1/... */
    API_PREFIX: z.string().startsWith('/').default('/api'),

    /** express.json() body size cap. Accepts bytes notation: "1mb", "500kb". */
    REQUEST_BODY_LIMIT: z.string().default('10mb'),

    // ── Swagger ──────────────────────────────────────────────────────────────
    SWAGGER_ENABLED: z
      .string()
      .default('true')
      .transform((v) => v === 'true'),

    SWAGGER_ROUTE: z.string().startsWith('/').default('/api/docs'),

    // ── CORS ─────────────────────────────────────────────────────────────────
    /**
     * Allowed origins. Use * only in development.
     * For multiple origins separate with a comma:  https://app.com,https://admin.app.com
     */
    CORS_ORIGIN: z.string().default('*'),

    // ── Logging ──────────────────────────────────────────────────────────────
    LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error']).default('debug'),

    // ── Rate limiting ─────────────────────────────────────────────────────────
    /** Rolling window in milliseconds.  Default: 15 minutes. */
    RATE_LIMIT_WINDOW_MS: z.coerce
      .number()
      .int()
      .positive()
      .default(15 * 60 * 1000),

    /** Max requests per IP per window. Default: 100. */
    RATE_LIMIT_MAX_REQUESTS: z.coerce.number().int().positive().default(100),

    // ── JWT / Auth ────────────────────────────────────────────────────────────
    /**
     * HMAC-SHA256 signing secret. Required to be non-empty at all times.
     * Production: min 32 random bytes — generate with `openssl rand -hex 32`.
     */
    JWT_SECRET: z.string().min(1, 'JWT_SECRET is required'),

    /** Access token lifetime in seconds. Default: 3600 (1 hour). */
    JWT_EXPIRES_IN: z.coerce.number().int().positive().default(3600),

    /** bcrypt cost factor. Allowed range: 8–14. Default: 10. */
    BCRYPT_ROUNDS: z.coerce.number().int().min(8).max(14).default(10),
  })

  // ── Production safety checks ────────────────────────────────────────────────
  // These run after all fields are coerced so we can cross-reference them.
  // We only enforce them in production to keep the dev loop frictionless.
  .superRefine((data, ctx) => {
    if (data.NODE_ENV !== 'production') return;

    // Strong JWT secret
    if (data.JWT_SECRET.length < 32) {
      ctx.addIssue({
        code: "custom",
        path: ['JWT_SECRET'],
        message:
          'JWT_SECRET must be at least 32 characters in production. ' +
          'Generate one with: openssl rand -hex 32',
      });
    }

    // Catch dev placeholder strings that leaked into production
    const devPatterns = ['dev', 'secret', 'replace', 'example', 'change', 'placeholder', 'test'];
    if (devPatterns.some((p) => data.JWT_SECRET.toLowerCase().includes(p))) {
      ctx.addIssue({
        code: "custom",
        path: ['JWT_SECRET'],
        message:
          'JWT_SECRET appears to be a placeholder. Use a cryptographically random secret in production.',
      });
    }

    // Adequate bcrypt cost
    if (data.BCRYPT_ROUNDS < 10) {
      ctx.addIssue({
        code: "custom",
        path: ['BCRYPT_ROUNDS'],
        message: 'BCRYPT_ROUNDS must be >= 10 in production.',
      });
    }

    // Disallow wildcard CORS in production
    if (data.CORS_ORIGIN === '*') {
      ctx.addIssue({
        code: "custom",
        path: ['CORS_ORIGIN'],
        message:
          'CORS_ORIGIN must not be * in production. Set it to your frontend origin(s), ' +
          'e.g. https://app.example.com',
      });
    }
  });

// ── Parse + validate ──────────────────────────────────────────────────────────

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  const lines = parsed.error.issues.map(
    (issue) => `  ✗  ${issue.path.join('.')}  —  ${issue.message}`,
  );

  console.error(
    [
      '',
      '╔══════════════════════════════════════════════════════════╗',
      '║           INVALID ENVIRONMENT CONFIGURATION              ║',
      '╚══════════════════════════════════════════════════════════╝',
      '',
      ...lines,
      '',
      '  → Copy .env.example to .env and fill in the required values.',
      '  → For JWT_SECRET run: openssl rand -hex 32',
      '',
    ].join('\n'),
  );

  process.exit(1);
}

// ── Exports ───────────────────────────────────────────────────────────────────

export const env = parsed.data;
export type Env = typeof env;

/** True when running in development mode. */
export const isDev = env.NODE_ENV === 'development';

/** True when running in production mode. */
export const isProd = env.NODE_ENV === 'production';

/** True when running under a test runner. */
export const isTest = env.NODE_ENV === 'test';

/** True when running in staging. */
export const isStaging = env.NODE_ENV === 'staging';
