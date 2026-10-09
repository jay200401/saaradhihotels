import express, { Express } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import { env } from './config/env';
import { requestId } from './middlewares/requestId';
import { httpLogger } from './middlewares/httpLogger';
import { notFoundHandler, errorHandler } from './middlewares/errorHandler';
import { UPLOAD_DIR } from './middlewares/upload';
import apiRouter from './routes';

export function createApp(): Express {
  const app = express();

  // Allow uploaded images to be embedded from the client/admin origins.
  app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
  app.use(
    cors({
      origin: [env.cors.clientOrigin, env.cors.adminOrigin],
      credentials: true,
    }),
  );
  app.use(compression());
  app.use(cookieParser());
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true }));
  app.use(requestId);
  app.use(httpLogger);

  app.get('/health', (_req, res) => res.json({ status: 'ok', env: env.nodeEnv }));

  // Serve uploaded images (menu photos, etc.) with long-lived caching.
  app.use('/uploads', express.static(UPLOAD_DIR, { maxAge: '7d', immutable: true }));

  app.use('/api/v1', apiRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
