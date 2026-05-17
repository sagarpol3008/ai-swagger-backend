import { appConfig } from '@config/app.config';

type LogLevel = 'debug' | 'info' | 'warn' | 'error';

const LEVELS: Record<LogLevel, number> = { debug: 0, info: 1, warn: 2, error: 3 };

const COLORS: Record<LogLevel, string> = {
  debug: '\x1b[36m',
  info: '\x1b[32m',
  warn: '\x1b[33m',
  error: '\x1b[31m',
};

const RESET = '\x1b[0m';
const BOLD = '\x1b[1m';

function stamp(level: LogLevel, message: string, meta?: unknown): string {
  const ts = new Date().toISOString();
  const label = `${BOLD}${COLORS[level]}[${level.toUpperCase()}]${RESET}`;
  const suffix = meta !== undefined ? ` ${JSON.stringify(meta)}` : '';
  return `${ts} ${label} ${message}${suffix}`;
}

function active(level: LogLevel): boolean {
  return LEVELS[level] >= LEVELS[appConfig.log.level as LogLevel];
}

export const logger = {
  debug: (msg: string, meta?: unknown): void => { if (active('debug')) console.info(stamp('debug', msg, meta)); },
  info:  (msg: string, meta?: unknown): void => { if (active('info'))  console.info(stamp('info',  msg, meta)); },
  warn:  (msg: string, meta?: unknown): void => { if (active('warn'))  console.warn(stamp('warn',  msg, meta)); },
  error: (msg: string, meta?: unknown): void => { if (active('error')) console.error(stamp('error', msg, meta)); },
};
