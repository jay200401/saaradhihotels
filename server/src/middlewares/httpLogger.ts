import { NextFunction, Request, Response } from 'express';
import { logger } from '../config/logger';

// Paths we don't want cluttering the terminal on every poll.
const IGNORE = ['/health', '/favicon.ico'];

/**
 * Logs one readable line per request when the response finishes:
 *   POST /api/v1/orders 201 - 34ms
 * Level (and pino-pretty colour) is chosen by status: 5xx=error, 4xx=warn, else info.
 */
export function httpLogger(req: Request, res: Response, next: NextFunction) {
  if (IGNORE.includes(req.path)) return next();

  const start = process.hrtime.bigint();

  res.on('finish', () => {
    const ms = Number(process.hrtime.bigint() - start) / 1e6;
    const line = `${req.method} ${req.originalUrl} ${res.statusCode} - ${ms.toFixed(1)}ms`;

    if (res.statusCode >= 500) logger.error(line);
    else if (res.statusCode >= 400) logger.warn(line);
    else logger.info(line);
  });

  next();
}
