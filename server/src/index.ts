import http from 'http';
import { createApp } from './app';
import { connectDB } from './config/db';
import { initSockets } from './sockets';
import { env } from './config/env';
import { logger } from './config/logger';

async function bootstrap() {
  await connectDB();

  const app = createApp();
  const httpServer = http.createServer(app);
  initSockets(httpServer);

  httpServer.listen(env.port, () => {
    logger.info(`Server listening on port ${env.port} [${env.nodeEnv}]`);
  });
}

bootstrap().catch((err) => {
  logger.error({ err }, 'Failed to start server');
  process.exit(1);
});
