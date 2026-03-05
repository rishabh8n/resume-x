import Redis from 'ioredis';
import { env } from './env';

let redisClient: Redis | null = null;

export async function connectRedis(): Promise<Redis> {
  if (redisClient) return redisClient; // Already connected
  redisClient = new Redis(env.REDIS_URL, {
    maxRetriesPerRequest: 3,
    enableReadyCheck: true,
    lazyConnect: true,
  });

  redisClient.on('connect', () => {
    console.log('✅  Connected to Redis');
  });

  redisClient.on('error', (err) => {
    console.error('❌  Redis connection error:', err);
  });

  try {
    await redisClient.connect();
    return redisClient;
  } catch (err) {
    console.error('❌  Failed to connect to Redis:', err);
    process.exit(1);
  }
}

export function getRedis(): Redis {
  if (!redisClient) {
    throw new Error('Redis client not initialized. Call connectRedis() first.');
  }
  return redisClient;
}
