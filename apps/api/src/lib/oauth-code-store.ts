import { randomUUID } from 'crypto';

import { getRedis } from '@/config/redis';

const CODE_TTL_SECONDS = 60; // 1 minute
const KEY_PREFIX = 'oauth_code:';

interface OAuthCodePayload {
  userId: string;
  accessToken: string;
  refreshToken: string;
}

export async function createOAuthCode(payload: OAuthCodePayload): Promise<string> {
  const code = randomUUID();
  const redis = getRedis();
  await redis.setex(KEY_PREFIX + code, CODE_TTL_SECONDS, JSON.stringify(payload));
  return code;
}

export async function consumeOAuthCode(code: string): Promise<OAuthCodePayload | null> {
  const redis = getRedis();
  const data = await redis.get(KEY_PREFIX + code);
  if (!data) return null;
  await redis.del(KEY_PREFIX + code); // Ensure one-time use
  return JSON.parse(data) as OAuthCodePayload;
}
