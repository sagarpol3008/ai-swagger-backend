import swaggerJsdoc from 'swagger-jsdoc';
import { appConfig } from '@config/app.config';
import { globalSchemas } from './components/schemas';
import { globalResponses } from './components/responses';
import { globalParameters } from './components/parameters';
import { globalExamples } from './components/examples';

// ── API metadata ─────────────────────────────────────────────────────────────

const info: swaggerJsdoc.SwaggerDefinition['info'] = {
  title: 'AI Swagger Backend API',
  version: '1.0.0',
  description: `
## Quick Start

**1. Get a token** — register or log in:

\`\`\`http
POST /auth/register
Content-Type: application/json

{ "name": "Alice Smith", "email": "alice@example.com", "password": "Str0ng!Pass" }
\`\`\`

Copy \`data.tokens.accessToken\` from the response.

**2. Authorize** — click **🔓 Authorize** above, paste the token, click **Authorize**.

**3. Explore** — protected endpoints show a 🔒 lock icon.

---

## Response Envelope

Every response — success or error — uses the same JSON shape:

\`\`\`json
{
  "success": true,
  "message": "optional human-readable string",
  "data":    { ... } or [ ... ],
  "meta":    { "page": 1, "limit": 20, "total": 142, "totalPages": 8 },
  "errors":  [{ "field": "email", "message": "Must be a valid email" }]
}
\`\`\`

| Field | Present | Type |
|---|---|---|
| \`success\` | Always | boolean |
| \`message\` | Optional | string |
| \`data\` | All 2xx responses | object or array |
| \`meta\` | Paginated lists only | PaginationMeta |
| \`errors\` | 422 only | FieldError[] |

---

## Error Reference

| Status | Meaning | Common cause |
|---|---|---|
| 400 | Bad Request | Malformed JSON |
| 401 | Unauthorized | Missing, expired, or invalid Bearer token |
| 403 | Forbidden | Authenticated but lacks required role |
| 404 | Not Found | Resource ID does not exist |
| 409 | Conflict | Duplicate email address |
| 422 | Validation Error | Field failed schema validation |
| 429 | Too Many Requests | 100 req / 15 min per IP exceeded |
| 500 | Server Error | Unexpected crash |

---

## Pagination

| Param | Default | Max | Description |
|---|---|---|---|
| \`page\` | 1 | — | Page number, 1-based |
| \`limit\` | 20 | 100 | Items per page |
| \`sort\` | createdAt | — | Field to sort by |
| \`order\` | desc | — | \`asc\` or \`desc\` |

---

## Tracing

Every response includes **\`X-Correlation-ID\`** — a UUID linking the request to the server log entry. Include it in bug reports. You may also send your own ID in the request header; it will be echoed back unchanged.
`,
  termsOfService: 'https://example.com/terms',
  contact: {
    name: 'API Support',
    email: 'support@example.com',
    url: 'https://example.com/support',
  },
  license: {
    name: 'MIT',
    url: 'https://opensource.org/licenses/MIT',
  },
};

// ── Servers ───────────────────────────────────────────────────────────────────
// swagger-ui shows a dropdown so testers can hit different environments
// without changing the base URL manually.

const servers = [
  {
    url: `http://localhost:${appConfig.server.port}${appConfig.server.apiPrefix}/v1`,
    description: 'Local development server',
  },
  {
    url: `https://staging-api.example.com${appConfig.server.apiPrefix}/v1`,
    description: 'Staging environment',
  },
  {
    url: `https://api.example.com${appConfig.server.apiPrefix}/v1`,
    description: 'Production environment',
  },
];

// ── Security schemes ──────────────────────────────────────────────────────────
// Two schemes are registered so consumers can switch between JWT and API-key
// auth depending on whether they are a user-facing client or a service.

const securitySchemes = {
  BearerAuth: {
    type: 'http',
    scheme: 'bearer',
    bearerFormat: 'JWT',
    description:
      'Paste your **access_token** here (without the `Bearer` prefix — swagger-ui adds it automatically).',
  },
  ApiKeyAuth: {
    type: 'apiKey',
    in: 'header',
    name: 'X-API-Key',
    description: 'Service-to-service API key. Issued per integration, never expires.',
  },
} as const;

// ── Tags ──────────────────────────────────────────────────────────────────────
// Tags group operations in the sidebar. Order here controls sidebar order.
// Spec order is preserved in the UI (operationsSorter / tagsSorter set to null).

const tags = [
  {
    name: 'Health',
    description: `Liveness and readiness probes for Kubernetes, ECS, and load-balancer health checks.

| Probe | Endpoint | Purpose | k8s Probe Type |
|---|---|---|---|
| Liveness | \`GET /api/v1/health\` | Restart the container if it fails | livenessProbe |
| Readiness | \`GET /api/v1/health/ready\` | Remove from load-balancer if it fails | readinessProbe |

Neither endpoint requires authentication — add both to your firewall allowlist so the orchestrator can always reach them.`,
  },
  {
    name: 'Auth',
    description: `Register accounts, exchange credentials for JWT tokens, and access protected resources.

## Auth flow

\`\`\`
1. POST /auth/register  →  { user, tokens }
   or
   POST /auth/login     →  { user, tokens }

2. Copy accessToken from the response.

3. Click "Authorize 🔒" above, paste the token, click Authorize.

4. GET /auth/profile    →  your user profile (protected)
\`\`\`

Tokens expire after **1 hour** by default (\`JWT_EXPIRES_IN\` env var).`,
    externalDocs: {
      description: 'JWT RFC',
      url: 'https://datatracker.ietf.org/doc/html/rfc7519',
    },
  },
  {
    name: 'Users',
    description: `Create, read, update, and delete user accounts. All endpoints require a valid Bearer token.

Supports filtering by **role** (\`admin\`, \`user\`, \`moderator\`) and **status** (\`active\`, \`inactive\`, \`suspended\`), full-text **search** via \`q\` (matches name or email, case-insensitive), sorting by \`name\`, \`email\`, \`createdAt\`, or \`updatedAt\`, and **pagination** with \`page\` and \`limit\` (max 100 per page).`,
  },
];

// ── swagger-jsdoc options ─────────────────────────────────────────────────────
// `apis` is the glob list of source files swagger-jsdoc will scan for
// @openapi JSDoc comments. Keeping the glob at the module level means every
// new module is auto-discovered without touching this file.

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: '3.0.3',
    info,
    servers,
    // Global security: every operation requires BearerAuth unless it explicitly
    // sets `security: []` (empty array = no security, used on public endpoints).
    security: [{ BearerAuth: [] }],
    tags,
    components: {
      securitySchemes,
      schemas: globalSchemas,
      responses: globalResponses,
      parameters: globalParameters,
      examples: globalExamples,
    },
  },
  apis: ['./src/modules/**/*.ts'],
};

export const swaggerSpec = swaggerJsdoc(options);
