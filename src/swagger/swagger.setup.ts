import swaggerUi from 'swagger-ui-express';
import type { Application } from 'express';
import { appConfig } from '@config/app.config';
import { swaggerSpec } from './swagger.config';

// ── Custom CSS ────────────────────────────────────────────────────────────────
// Inlined so the UI works without any CDN or static-file server.
// Targets swagger-ui's own class names which are stable across minor versions.

const CUSTOM_CSS = `
  /* Header bar */
  .swagger-ui .topbar { background: #0f172a; padding: 10px 0; }
  .swagger-ui .topbar .download-url-wrapper { display: none; }

  /* Info block */
  .swagger-ui .info hgroup.main { margin: 0 0 16px; }
  .swagger-ui .info .title { color: #0f172a; font-size: 2rem; font-weight: 700; }
  .swagger-ui .info .description p { color: #334155; line-height: 1.7; }
  .swagger-ui .info pre { background: #f8fafc; border-radius: 6px; padding: 12px; }

  /* Tag group headers */
  .swagger-ui .opblock-tag { font-size: 1.05rem; font-weight: 600; border-bottom: 2px solid #e2e8f0; }

  /* Operation blocks */
  .swagger-ui .opblock .opblock-summary-method { border-radius: 4px; font-weight: 700; min-width: 70px; }
  .swagger-ui .opblock.opblock-get    { border-color: #3b82f6; background: #eff6ff; }
  .swagger-ui .opblock.opblock-post   { border-color: #22c55e; background: #f0fdf4; }
  .swagger-ui .opblock.opblock-patch  { border-color: #f59e0b; background: #fffbeb; }
  .swagger-ui .opblock.opblock-delete { border-color: #ef4444; background: #fef2f2; }

  /* Models section */
  .swagger-ui section.models { border: 1px solid #e2e8f0; border-radius: 8px; }
  .swagger-ui section.models .model-container { margin: 0; }

  /* Authorize button */
  .swagger-ui .btn.authorize { border-color: #6366f1; color: #6366f1; }
  .swagger-ui .btn.authorize svg { fill: #6366f1; }
  .swagger-ui .btn.authorize:hover { background: #6366f1; color: #fff; }

  /* Response codes */
  .swagger-ui .responses-inner h4, .swagger-ui .responses-inner h5 { font-weight: 600; }

  /* Code blocks inside descriptions */
  .swagger-ui .markdown code { background: #f1f5f9; border-radius: 3px; padding: 1px 5px; font-size: 0.85em; }
  .swagger-ui .renderedMarkdown code { background: #f1f5f9; padding: 2px 6px; border-radius: 3px; }

  /* PUT method */
  .swagger-ui .opblock.opblock-put { border-color: #8b5cf6; background: #f5f3ff; }
  /* Try it out button */
  .swagger-ui .btn.try-out__btn { background: #0f172a; color: #fff; border: none; border-radius: 4px; }
  /* Shadow on operation blocks */
  .swagger-ui .opblock { box-shadow: 0 1px 3px rgba(0,0,0,0.08); border-radius: 6px; margin-bottom: 8px; }
  /* Improve response section readability */
  .swagger-ui table.responses-table { font-size: 0.9rem; }
  /* Make required field indicators more visible */
  .swagger-ui .required { color: #ef4444; }
`;

// ── swagger-ui display options ────────────────────────────────────────────────
// See https://swagger.io/docs/open-source-tools/swagger-ui/usage/configuration/

const UI_OPTIONS: swaggerUi.SwaggerUiOptions = {
  customSiteTitle: 'AI Swagger Backend — API Docs',
  customCss: CUSTOM_CSS,
  swaggerOptions: {
    // Persist the JWT token across hard-reloads.
    persistAuthorization: true,

    // Show round-trip latency on each response.
    displayRequestDuration: true,

    // Enable the filter/search bar above the operation list.
    filter: true,

    // Show tags + operations expanded, but response models collapsed.
    docExpansion: 'list',
    defaultModelsExpandDepth: 2,
    defaultModelExpandDepth: 2,

    // Keep operation list readable at first glance.
    displayOperationId: false,

    // Sort operations: 'alpha' | 'method' | null (original spec order)
    operationsSorter: null,

    // Sort tags: 'alpha' | null (preserve spec order: Health → Auth → Users)
    tagsSorter: null,

    // Syntax-highlight response bodies.
    syntaxHighlight: { activate: true, theme: 'agate' },

    // Render example values by default in request bodies.
    requestSnippetsEnabled: true,
  },
};

// ── Route constants ───────────────────────────────────────────────────────────

const DOCS_ROUTE = appConfig.swagger.route;       // e.g. /api/docs
const SPEC_ROUTE = `${DOCS_ROUTE}.json`;           // e.g. /api/docs.json
const SPEC_YAML_ROUTE = `${DOCS_ROUTE}.yaml`;      // future: /api/docs.yaml

// ── Setup function ────────────────────────────────────────────────────────────

export function setupSwagger(app: Application): void {
  if (!appConfig.swagger.enabled) return;

  // 1. Serve the interactive Swagger UI.
  app.use(DOCS_ROUTE, swaggerUi.serve, swaggerUi.setup(swaggerSpec, UI_OPTIONS));

  // 2. Expose the raw OpenAPI JSON spec (useful for codegen tools like openapi-generator).
  app.get(SPEC_ROUTE, (_req, res) => {
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Cache-Control', 'no-store'); // spec changes on each deploy
    res.send(swaggerSpec);
  });

  // 3. Placeholder for YAML spec — handy for tools that prefer YAML.
  //    Uncomment and install `js-yaml` to activate.
  // app.get(SPEC_YAML_ROUTE, (_req, res) => {
  //   const yaml = require('js-yaml') as typeof import('js-yaml');
  //   res.setHeader('Content-Type', 'application/yaml');
  //   res.send(yaml.dump(swaggerSpec));
  // });

  // Satisfy the variable usage so TypeScript doesn't complain about the
  // SPEC_YAML_ROUTE constant until the YAML route is uncommented.
  void SPEC_YAML_ROUTE;
}
