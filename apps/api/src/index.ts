import { createApp } from './app';
import { connectDatabase } from './config/database';
import { connectRedis } from './config/redis';
import { env } from './config/env';

async function initServer() {
  await connectDatabase();
  await connectRedis();

  const app = createApp();

  app.listen(env.PORT, () => {
    console.log(`🚀  API server running on port ${env.PORT} in ${env.NODE_ENV} mode`);
  });
}

initServer().catch((error) => {
  console.error('Failed to start server:', error);
  process.exit(1);
});
