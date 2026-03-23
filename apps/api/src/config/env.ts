import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'staging', 'production']).default('development'),
  PORT: z.coerce.number().default(4000),

  // MongoDB
  MONGO_URI: z.string().min(1, 'MONGO_URI is required'),
  MONGO_DB_NAME: z.string().default('resume_platform'),

  // Redis
  REDIS_URL: z.string().default('redis://localhost:6379'),

  // JWT
  JWT_ACCESS_SECRET: z.string().min(4, 'JWT_ACCESS_SECRET must be ≥ 4 chars'),
  JWT_REFRESH_SECRET: z.string().min(4, 'JWT_REFRESH_SECRET must be ≥ 4 chars'),
  JWT_ACCESS_EXPIRY: z.string().default('15m'),
  JWT_REFRESH_EXPIRY: z.string().default('7d'),
  MAX_REFRESH_TOKENS: z.coerce.number().default(5),
  EMAIL_TOKEN_EXPIRES_MS: z.coerce.number().default(15 * 60 * 1000), // 15 minutes
  RESET_TOKEN_EXPIRES_MS: z.coerce.number().default(15 * 60 * 1000), // 15 minutes

  // CORS
  CORS_ORIGIN: z.string().default('http://localhost:3000'),

  // Email (Resend)
  RESEND_API_KEY: z.string().optional(),
  RESEND_FROM: z.email().optional(),

  // AI
  OPENAI_API_KEY: z.string().optional(),
  ANTHROPIC_API_KEY: z.string().optional(),

  // S3 / Storage (optional for early phases)
  AWS_REGION: z.string().optional(),
  AWS_ACCESS_KEY_ID: z.string().optional(),
  AWS_SECRET_ACCESS_KEY: z.string().optional(),
  S3_BUCKET: z.string().optional(),

  // App
  APP_URL: z.string().default('http://localhost:5173'),
  API_BASE_URL: z.string().default('http://localhost:8000'),

  // Google OAuth
  GOOGLE_CLIENT_ID: z.string().optional(),
  GOOGLE_CLIENT_SECRET: z.string().optional(),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('❌  Invalid environment variables:');
  console.error(parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export const env = parsed.data;
export type Env = typeof env;
