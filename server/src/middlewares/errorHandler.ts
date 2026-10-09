import { NextFunction, Request, Response } from 'express';
import { ApiError } from '../utils/ApiError';
import { logger } from '../config/logger';

export function notFoundHandler(req: Request, _res: Response, next: NextFunction) {
  next(ApiError.notFound(`Route not found: ${req.method} ${req.originalUrl}`));
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function errorHandler(err: unknown, req: Request, res: Response, _next: NextFunction) {
  if (err instanceof ApiError) {
    if (err.statusCode >= 500) {
      logger.error({ err, requestId: req.id, path: req.originalUrl }, err.message);
    }
    return res.status(err.statusCode).json({
      error: {
        message: err.message,
        details: err.details,
        requestId: req.id,
      },
    });
  }

  const error = err as Error & { statusCode?: number; code?: number; keyValue?: unknown };

  if (error?.code === 11000) {
    return res.status(409).json({
      error: {
        message: 'Duplicate value',
        details: error.keyValue,
        requestId: req.id,
      },
    });
  }

  logger.error({ err, requestId: req.id, path: req.originalUrl }, 'Unhandled error');
  return res.status(500).json({
    error: {
      message: 'Internal server error',
      requestId: req.id,
    },
  });
}
