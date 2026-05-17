import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { appConfig } from '@config/app.config';
import { setupSwagger } from '@swagger/swagger.setup';
import { v1Router } from '@routes/v1.routes';
import { requestLogger } from '@middlewares/request-logger.middleware';
import { responseFormatter } from '@middlewares/response-formatter.middleware';
import { errorHandler, notFoundHandler } from '@middlewares/error.middleware';

export function createApp(): express.Application {
  const app = express();

  // ── Security headers ──────────────────────────────────────────────────────
  app.use(helmet());
  app.use(cors(appConfig.cors));

  // ── Body parsers ──────────────────────────────────────────────────────────
  app.use(express.json({ limit: appConfig.request.bodyLimit }));
  app.use(express.urlencoded({ extended: true, limit: appConfig.request.bodyLimit }));

  // ── Correlation ID + structured request/response logging ─────────────────
  app.use(requestLogger);

  // ── Attach res.success() / res.error() to every response ─────────────────
  app.use(responseFormatter);

  // ── Swagger UI + spec endpoints ───────────────────────────────────────────
  // Disabled in production via SWAGGER_ENABLED=false
  setupSwagger(app);

  // ── Versioned API routes ───────────────────────────────────────────────────
  app.use(`${appConfig.server.apiPrefix}/v1`, v1Router);

  // ── 404 catch-all + global error handler ──────────────────────────────────
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
