import { randomUUID } from 'crypto';
import { getRedis } from '@/config/redis';

const STATE_TTL_SECONDS = 300; // 5 minutes
const KEY_PREFIX = 'oauth_state:';

export function generateState(): string {
  return randomUUID();
}

export async function storeState(state: string): Promise<void> {
  const redis = getRedis();
  await redis.setex(`${KEY_PREFIX}${state}`, STATE_TTL_SECONDS, '1');
}

export async function verifyAndConsumeState(state: string): Promise<boolean> {
  const redis = getRedis();
  const key = `${KEY_PREFIX}${state}`;
  const exists = await redis.get(key);
  if (!exists) return false;
  await redis.del(key); // one-time use
  return true;
}
