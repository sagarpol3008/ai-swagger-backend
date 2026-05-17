import { createApp } from './app';
import { appConfig } from '@config/app.config';
import { logger } from '@utils/logger';

const app = createApp();

const server = app.listen(appConfig.server.port, () => {
  logger.info('Server running', {
    env: appConfig.server.env,
    port: appConfig.server.port,
    api: `http://localhost:${appConfig.server.port}${appConfig.server.apiPrefix}/v1`,
    docs: appConfig.swagger.enabled
      ? `http://localhost:${appConfig.server.port}${appConfig.swagger.route}`
      : 'disabled',
  });
});

function shutdown(signal: string): void {
  logger.info(`${signal} received — shutting down`);
  server.close(() => {
    logger.info('HTTP server closed');
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 10_000);
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
process.on('uncaughtException', (err) => { logger.error('Uncaught exception', err); process.exit(1); });
process.on('unhandledRejection', (reason) => { logger.error('Unhandled rejection', { reason }); process.exit(1); });

export { server };
