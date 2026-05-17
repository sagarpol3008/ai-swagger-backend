# ai-swagger-backend

A production-grade REST API built with **Node.js**, **Express 5**, **TypeScript 6**, and **OpenAPI 3**. Designed as a reference implementation of enterprise backend architecture — clean layers, typed configuration, JWT authentication, structured logging, and live interactive documentation.

---

## Table of Contents

- [Overview](#overview)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Folder Structure](#folder-structure)
- [API Endpoints](#api-endpoints)
- [Authentication Flow](#authentication-flow)
- [Response Envelope](#response-envelope)
- [Installation](#installation)
- [Environment Setup](#environment-setup)
- [Running Locally](#running-locally)
- [Swagger / API Docs](#swagger--api-docs)
- [Scripts](#scripts)
- [Path Aliases](#path-aliases)
- [Middleware Pipeline](#middleware-pipeline)
- [Best Practices](#best-practices)
- [Future Improvements](#future-improvements)

---

## Overview

This project demonstrates how to structure a Node.js backend that can scale from a single developer to a full engineering team. Every layer — configuration, validation, error handling, documentation — is explicit, typed, and testable.

**What it ships with out of the box:**

- JWT authentication with bcrypt password hashing and timing-safe login
- Request validation using Zod v4 schemas (body and query)
- Structured request/response logging with per-request correlation IDs
- Kubernetes-ready health and readiness probes
- Full OpenAPI 3.0 documentation with live Swagger UI
- Production safety checks that block startup on misconfigured secrets
- Consistent `{ success, data, meta, errors }` response envelope on every endpoint

---

## Tech Stack

| Layer | Technology |
|---|---|
| Runtime | Node.js ≥ 20 |
| Framework | Express 5 |
| Language | TypeScript 6 (strict mode) |
| Validation | Zod v4 |
| Authentication | jsonwebtoken + bcryptjs |
| API Docs | swagger-jsdoc + swagger-ui-express |
| Security headers | Helmet |
| CORS | cors |
| Logging | Custom structured logger |
| Config | dotenv + Zod |
| Dev server | ts-node-dev + tsconfig-paths |

---

## Architecture

The project follows **Clean Architecture** with a layered module system. Each module owns its own types, validation, business logic, data access, and HTTP routing. Shared concerns (errors, base classes, middleware) live outside the modules.

```
HTTP Request
     │
     ▼
┌─────────────────────────────────────────┐
│  Express Middleware Pipeline            │
│  helmet → cors → body-parser           │
│  → requestLogger (correlation ID)      │
│  → responseFormatter (res.success())   │
└───────────────────┬─────────────────────┘
                    │
                    ▼
┌─────────────────────────────────────────┐
│  Route Handler                          │
│  requireAuth → validateBody/Query       │
│  → Controller method                   │
└───────────────────┬─────────────────────┘
                    │
                    ▼
┌─────────────────────────────────────────┐
│  Service Layer                          │
│  Business rules, 404/409 guards        │
│  Domain → Response DTO mapping         │
└───────────────────┬─────────────────────┘
                    │
                    ▼
┌─────────────────────────────────────────┐
│  Repository Layer                       │
│  In-memory Map store (swap for ORM)    │
│  Filter / sort / paginate              │
└─────────────────────────────────────────┘
                    │
                    ▼
┌─────────────────────────────────────────┐
│  Error Handler (4-param middleware)    │
│  AppError → shaped JSON response       │
│  Unknown errors → masked in production │
└─────────────────────────────────────────┘
```

**Key design decisions:**

- **Repository pattern** — the service layer never touches the data store directly. Swap the in-memory Map for Prisma, TypeORM, or Mongoose by replacing only the repository implementation.
- **Fail-fast config** — environment variables are validated with Zod at startup. The process exits immediately on missing or invalid config, preventing silent misconfigurations.
- **Operational vs programming errors** — `AppError` (thrown deliberately) is surfaced to the client. Unknown errors are logged with full stack trace but shown only as a generic message in production.
- **Envelope consistency** — every response, including errors, uses the same `ApiResponse<T>` shape. Frontend error handling is deterministic and can be handled in a single interceptor.

---

## Folder Structure

```
src/
├── app.ts                        # Express app factory (no side effects)
├── server.ts                     # HTTP server, graceful shutdown, process signals
│
├── config/
│   ├── env.ts                    # Zod-validated env vars, multi-file .env loading
│   ├── app.config.ts             # Typed config object (server/cors/jwt/swagger/…)
│   └── index.ts                  # Barrel export
│
├── common/
│   └── errors/
│       └── AppError.ts           # Typed operational error with factory methods
│
├── middlewares/
│   ├── request-logger.middleware.ts   # Correlation ID + structured req/res logs
│   ├── response-formatter.middleware.ts # Attaches res.success() / res.error()
│   ├── auth.middleware.ts             # requireAuth / optionalAuth / requireRole
│   ├── validate.middleware.ts         # validateBody(schema) / validateQuery(schema)
│   ├── async-wrapper.middleware.ts    # asyncHandler HOF
│   ├── error.middleware.ts            # Global 4-param error handler + 404 handler
│   └── index.ts
│
├── modules/
│   ├── health/
│   │   ├── interfaces/health.interface.ts
│   │   ├── health.service.ts     # liveness() and readiness() checks
│   │   ├── health.controller.ts
│   │   ├── health.routes.ts
│   │   └── index.ts
│   │
│   ├── auth/
│   │   ├── interfaces/auth.interface.ts
│   │   ├── auth.validator.ts     # Zod schemas: registerSchema, loginSchema
│   │   ├── auth.service.ts       # register, login, getProfile + JWT issuance
│   │   ├── auth.controller.ts
│   │   ├── auth.routes.ts
│   │   └── index.ts
│   │
│   └── users/
│       ├── interfaces/user.interface.ts
│       ├── users.validator.ts    # createUserSchema, updateUserSchema, userQuerySchema
│       ├── users.repository.ts   # In-memory store with seed data
│       ├── users.service.ts      # findAll, findById, create, update, remove
│       ├── users.controller.ts
│       ├── users.routes.ts
│       └── index.ts
│
├── controllers/
│   └── base.controller.ts        # ok(), created(), noContent(), send()
│
├── services/
│   └── base.service.ts           # logger, paginate() helper
│
├── repositories/
│   └── base.repository.ts        # Abstract CRUD interface
│
├── interfaces/
│   ├── IRepository.interface.ts
│   └── IService.interface.ts
│
├── routes/
│   └── v1.routes.ts              # Mounts /health, /auth, /users under /api/v1
│
├── swagger/
│   ├── components/
│   │   ├── schemas.ts            # All 24 reusable OpenAPI schemas
│   │   ├── responses.ts          # Reusable HTTP responses (4xx / 5xx)
│   │   ├── parameters.ts         # Reusable query / path parameters
│   │   └── examples.ts           # Named request / response examples
│   ├── swagger.config.ts         # OpenAPI spec definition + swagger-jsdoc options
│   └── swagger.setup.ts          # swagger-ui-express setup + custom CSS
│
├── types/
│   ├── api.types.ts              # ApiResponse<T>, PaginationMeta, helpers
│   └── express.d.ts              # Global Express augmentation (req.user, res.success)
│
└── utils/
    └── logger.ts                 # Leveled, coloured console logger
```

---

## API Endpoints

Base URL: `http://localhost:3000/api/v1`

| Method | Path | Auth | Description |
|---|---|---|---|
| `GET` | `/health` | Public | Liveness probe — is the process alive? |
| `GET` | `/health/ready` | Public | Readiness probe — is the instance ready for traffic? |
| `POST` | `/auth/register` | Public | Create an account and receive a JWT |
| `POST` | `/auth/login` | Public | Exchange credentials for a JWT |
| `GET` | `/auth/profile` | Bearer | Get the authenticated user's profile |
| `GET` | `/users` | Bearer | List users with pagination, filters, and search |
| `POST` | `/users` | Bearer | Create a new user |
| `GET` | `/users/:id` | Bearer | Get a single user by UUID |
| `PATCH` | `/users/:id` | Bearer | Partially update a user |
| `DELETE` | `/users/:id` | Bearer | Permanently delete a user |

**Query parameters for `GET /users`:**

| Parameter | Type | Default | Description |
|---|---|---|---|
| `page` | integer | `1` | Page number (1-based) |
| `limit` | integer | `20` | Items per page (max 100) |
| `sort` | enum | `createdAt` | `name` \| `email` \| `createdAt` \| `updatedAt` |
| `order` | enum | `desc` | `asc` \| `desc` |
| `role` | enum | — | Filter by `admin` \| `user` \| `moderator` |
| `status` | enum | — | Filter by `active` \| `inactive` \| `suspended` |
| `q` | string | — | Full-text search across name and email |

---

## Authentication Flow

This API uses stateless **JWT Bearer authentication** (HMAC-SHA256 / HS256).

```
┌──────────────────────────────────────────────────────┐
│  1. Register or log in                               │
│                                                      │
│  POST /api/v1/auth/register                          │
│  POST /api/v1/auth/login                             │
│                                                      │
│  Response includes:                                  │
│    data.tokens.accessToken  ← copy this              │
│    data.tokens.expiresIn    ← seconds until expiry   │
└─────────────────────┬────────────────────────────────┘
                      │
                      ▼
┌──────────────────────────────────────────────────────┐
│  2. Include the token on protected requests          │
│                                                      │
│  Authorization: Bearer <accessToken>                 │
└─────────────────────┬────────────────────────────────┘
                      │
                      ▼
┌──────────────────────────────────────────────────────┐
│  3. Token expires after JWT_EXPIRES_IN seconds       │
│     (default: 3600 = 1 hour)                         │
│                                                      │
│  Re-authenticate via POST /auth/login                │
└──────────────────────────────────────────────────────┘
```

**Security properties:**

- Passwords are hashed with bcrypt (configurable cost factor, default 10 rounds)
- Login always runs `bcrypt.compare` even when the email does not exist, preventing timing-based email enumeration
- In production, the server refuses to start if `JWT_SECRET` is shorter than 32 characters or contains known placeholder strings

---

## Response Envelope

Every response — success or error — uses the same JSON shape:

```json
{
  "success": true,
  "message": "optional human-readable string",
  "data":    { } or [ ],
  "meta":    { "page": 1, "limit": 20, "total": 142, "totalPages": 8 },
  "errors":  [{ "field": "email", "message": "Must be a valid email" }]
}
```

| Field | Present | Notes |
|---|---|---|
| `success` | Always | `true` on 2xx, `false` on 4xx / 5xx |
| `message` | Optional | Human-readable confirmation or error summary |
| `data` | All 2xx | Shape varies by endpoint |
| `meta` | Paginated lists | Page, limit, total, totalPages |
| `errors` | 422 only | One entry per failing field |

Every response also carries an `X-Correlation-ID` header — a UUID that links the HTTP response to the server log entry. Send this UUID when reporting bugs.

---

## Installation

**Prerequisites:** Node.js ≥ 20, npm ≥ 10

```bash
# 1. Clone
git clone https://github.com/your-org/ai-swagger-backend.git
cd ai-swagger-backend

# 2. Install dependencies
npm install

# 3. Configure environment
cp .env.example .env
```

---

## Environment Setup

Open `.env` and fill in the required values:

```bash
# Generate a cryptographically random JWT secret (required)
openssl rand -hex 32
```

| Variable | Required | Default | Description |
|---|---|---|---|
| `NODE_ENV` | No | `development` | `development` \| `staging` \| `production` \| `test` |
| `APP_NAME` | No | `ai-swagger-backend` | Display name in logs and docs |
| `APP_URL` | Prod only | `http://localhost:{PORT}` | Public API base URL |
| `PORT` | No | `3000` | TCP port |
| `API_PREFIX` | No | `/api` | Route prefix (all routes at `{API_PREFIX}/v1/…`) |
| `REQUEST_BODY_LIMIT` | No | `10mb` | Max request body size |
| `SWAGGER_ENABLED` | No | `true` | Set to `false` in production |
| `SWAGGER_ROUTE` | No | `/api/docs` | Swagger UI path |
| `CORS_ORIGIN` | No | `*` | Comma-separated origins. **Never use `*` in production.** |
| `LOG_LEVEL` | No | `debug` | `debug` \| `info` \| `warn` \| `error` |
| `RATE_LIMIT_WINDOW_MS` | No | `900000` | Rate-limit window in ms (default: 15 min) |
| `RATE_LIMIT_MAX_REQUESTS` | No | `100` | Max requests per IP per window |
| `JWT_SECRET` | **Yes** | — | Min 32 chars in production. Generate with `openssl rand -hex 32` |
| `JWT_EXPIRES_IN` | No | `3600` | Access token lifetime in seconds |
| `BCRYPT_ROUNDS` | No | `10` | bcrypt cost factor (8–14). Min 10 in production. |

**Environment file loading order** (later files override earlier ones):

```
.env                   ← shared baseline, committed to git
.env.{NODE_ENV}        ← environment-specific, committed to git
.env.local             ← personal overrides, git-ignored
.env.{NODE_ENV}.local  ← personal + environment-specific, git-ignored
```

The server reads all files that exist and applies them in ascending priority. Shell / container environment variables always win over file-loaded values.

**Production startup validation:**

The server refuses to start in `NODE_ENV=production` if:
- `JWT_SECRET` is shorter than 32 characters
- `JWT_SECRET` contains placeholder patterns (`dev`, `secret`, `replace`, `example`, …)
- `BCRYPT_ROUNDS` is below 10
- `CORS_ORIGIN` is `*`

---

## Running Locally

```bash
# Development — hot-reload, source maps, verbose logging
npm run dev

# Production build
npm run build
npm start

# Type checking (no emit)
npm run type-check

# Lint and auto-fix
npm run lint

# Format with Prettier
npm run format
```

The server starts on `http://localhost:3000` by default.

**Verify it's running:**

```bash
curl http://localhost:3000/api/v1/health
# → { "success": true, "data": { "status": "ok", ... } }
```

---

## Swagger / API Docs

| URL | Description |
|---|---|
| `http://localhost:3000/api/docs` | Interactive Swagger UI |
| `http://localhost:3000/api/docs.json` | Raw OpenAPI 3.0 JSON spec (for codegen tools) |

**To try a protected endpoint in Swagger UI:**

1. Expand `POST /auth/register` and click **Try it out**
2. Fill in the request body and click **Execute**
3. Copy `data.tokens.accessToken` from the response
4. Click **Authorize 🔓** at the top of the page
5. Paste the token and click **Authorize**
6. All subsequent requests will include `Authorization: Bearer <token>`

The UI persists your token across page reloads (`persistAuthorization: true`).

---

## Scripts

| Script | Description |
|---|---|
| `npm run dev` | Start with ts-node-dev (hot-reload, path alias support) |
| `npm run build` | Compile TypeScript to `dist/` |
| `npm start` | Run the compiled build (`node dist/server.js`) |
| `npm run type-check` | Run `tsc --noEmit` — type errors with no output |
| `npm run lint` | ESLint with auto-fix |
| `npm run format` | Prettier format all TypeScript source files |
| `npm run clean` | Delete the `dist/` directory |

---

## Path Aliases

TypeScript path aliases eliminate deep relative imports. All aliases resolve through `tsconfig-paths` at runtime.

| Alias | Resolves to |
|---|---|
| `@config/*` | `src/config/*` |
| `@common/*` | `src/common/*` |
| `@controllers/*` | `src/controllers/*` |
| `@services/*` | `src/services/*` |
| `@repositories/*` | `src/repositories/*` |
| `@routes/*` | `src/routes/*` |
| `@middlewares/*` | `src/middlewares/*` |
| `@validators/*` | `src/validators/*` |
| `@interfaces/*` | `src/interfaces/*` |
| `@app-types/*` | `src/types/*` |
| `@utils/*` | `src/utils/*` |
| `@swagger/*` | `src/swagger/*` |
| `@modules/*` | `src/modules/*` |

---

## Middleware Pipeline

Every HTTP request passes through this sequence:

```
Inbound request
      │
      ├─ helmet()               Security headers (CSP, HSTS, X-Frame-Options, …)
      ├─ cors()                 CORS preflight + origin validation
      ├─ express.json()         JSON body parsing (configurable size limit)
      ├─ requestLogger          Assign/echo X-Correlation-ID, log req + res
      ├─ responseFormatter      Attach res.success() and res.error() helpers
      ├─ setupSwagger           Serve /api/docs and /api/docs.json
      │
      ├─ v1Router
      │    ├─ requireAuth        Verify Bearer JWT, set req.user
      │    ├─ optionalAuth       Set req.user if token present, skip if not
      │    ├─ requireRole(...)   Reject if req.user.role is not in allowed list
      │    ├─ validateBody(schema)  Zod body coercion; 422 on failure
      │    └─ validateQuery(schema) Zod query coercion; 422 on failure
      │
      ├─ notFoundHandler         Turns unmatched routes into 404 AppErrors
      └─ errorHandler            Global 4-param sink; formats AppError and unknowns
```

---

## Best Practices

**Configuration**
- Environment variables are validated at startup with Zod. The app never boots with missing or invalid config.
- Application code never reads `process.env` directly — it imports from `appConfig`.
- Secrets follow a strict minimum in production: 32-char JWT secret, 10 bcrypt rounds, no wildcard CORS.

**TypeScript**
- Strict mode is fully enabled (`strict: true` plus eight additional checks).
- `noUnusedLocals` and `noUnusedParameters` prevent dead code from accumulating.
- Express types are globally augmented (`req.user`, `req.correlationId`, `res.success()`) in a single ambient `.d.ts` file.

**Error handling**
- All errors flow to a single 4-parameter error handler. No middleware silently swallows errors.
- Operational errors (`AppError`) include a machine-readable `code` and HTTP status. Unknown errors are masked in production.
- Validation errors carry per-field detail (`errors: [{ field, message }]`) so frontends can map them directly to form fields.

**Security**
- Passwords are never stored in plaintext; they live only in the auth module's store as bcrypt hashes.
- Login timing is constant regardless of whether the email exists — `bcrypt.compare` always runs to prevent email enumeration.
- All routes require explicit opt-in or opt-out of authentication — the global default in the OpenAPI spec is `BearerAuth`.

**API design**
- All endpoints return the same `ApiResponse<T>` envelope. Frontends need one error-handling interceptor, not one per endpoint.
- Paginated list endpoints always include a `meta` block with `total` and `totalPages` so the client can render pagination controls without a second request.
- Delete operations return `204 No Content` (no body), consistent with REST conventions.

**Documentation**
- All 24 OpenAPI schemas are defined in a single TypeScript file (`swagger/components/schemas.ts`) — the single source of truth. No schemas are duplicated in JSDoc blocks.
- Every schema property has `description` and `example`. Enum values document what each member means.
- The Swagger `info.description` is a usable quick-start guide, not just a project description.

**Observability**
- Every request is assigned a UUID correlation ID that appears in logs and response headers. Include it in bug reports to locate the exact server log entry.
- Log levels are environment-aware (`debug` in dev, `warn` in production). Errors include stack traces only in development.
- Health probes are excluded from request logs to avoid orchestrator noise.

---

## Future Improvements

| Area | Description |
|---|---|
| **Database** | Replace in-memory Map stores with Prisma + PostgreSQL. The repository pattern means only repository files change. |
| **Refresh tokens** | Add a long-lived refresh token stored in `HttpOnly` cookies alongside the short-lived access token. |
| **Role-based access control** | Embed `role` in the JWT payload at registration. Wire `requireRole('admin')` onto admin-only endpoints. |
| **Rate limiting** | Add `express-rate-limit` middleware, reading `RATE_LIMIT_WINDOW_MS` and `RATE_LIMIT_MAX_REQUESTS` from `appConfig.rateLimiting` (already configured). |
| **Testing** | Add Vitest unit tests for services and repositories; Supertest integration tests for routes. Test files are already excluded from the TypeScript build. |
| **CI/CD** | GitHub Actions workflow: type-check → lint → test → build → Docker image → deploy. |
| **Docker** | Multi-stage `Dockerfile`: build stage compiles TypeScript, production stage runs `node dist/server.js` on a minimal image. |
| **Email verification** | Add `isVerified` flag to the auth store and send a verification link on registration. |
| **Password reset** | Time-limited signed reset tokens delivered by email. |
| **Audit logging** | Record who changed what and when for sensitive operations (user role changes, deletions). |
| **OpenTelemetry** | Replace the custom logger with OpenTelemetry traces and spans for distributed tracing in a microservice context. |
