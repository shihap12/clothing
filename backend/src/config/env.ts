import { z } from 'zod';

const bool = z
  .string()
  .optional()
  .transform((v) => v === 'true' || v === '1');

const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().default(4000),
  APP_ORIGINS: z.string().default('http://localhost:5173'),
  PUBLIC_API_URL: z.string().default(''),
  LOG_LEVEL: z.string().default('info'),

  DB_HOST: z.string().default('127.0.0.1'),
  DB_PORT: z.coerce.number().default(3306),
  DB_USER: z.string().default('store'),
  DB_PASSWORD: z.string().default(''),
  DB_NAME: z.string().default('store'),
  TEST_DB_NAME: z.string().default('store_test'),

  JWT_ACCESS_SECRET: z.string().min(16).default('dev-only-access-secret-change-me'),
  JWT_ACCESS_TTL_SEC: z.coerce.number().default(900),
  REFRESH_TTL_DAYS: z.coerce.number().default(30),
  COOKIE_SECURE: bool,
  LOGIN_MAX_ATTEMPTS: z.coerce.number().default(5),
  LOGIN_LOCKOUT_MIN: z.coerce.number().default(15),

  SEED_OWNER_EMAIL: z.string().default('owner@store.local'),
  SEED_OWNER_PASSWORD: z.string().default('ChangeMe123!'),

  UPLOAD_DIR: z.string().default('uploads'),
  MAX_UPLOAD_MB: z.coerce.number().default(10),
  MAX_IMAGE_PIXELS: z.coerce.number().default(40_000_000),

  PRUNA_API_KEY: z.string().default(''),
  PRUNA_TURBO: bool,
  PRUNA_TIMEOUT_MS: z.coerce.number().int().positive().default(90_000),
  TRYON_RESERVE_USD: z.coerce.number().positive().default(0.1),
  MOCK_TRYON: bool,
  TRYON_PROVIDER: z.enum(['auto', 'pruna']).default('auto'),

  MAIL_TRANSPORT: z.enum(['console', 'smtp']).default('console'),
  SMTP_URL: z.string().default(''),
  MAIL_FROM: z.string().default('Store <no-reply@store.local>'),
  OWNER_NOTIFY_EMAIL: z.string().default(''),
  APP_PUBLIC_URL: z.string().default('http://localhost:5173'),
});

export type Env = z.infer<typeof schema>;

export const env: Env = schema.parse(process.env);

export const isTest = env.NODE_ENV === 'test';
export const isProd = env.NODE_ENV === 'production';
export const allowedOrigins = env.APP_ORIGINS.split(',')
  .map((o) => o.trim())
  .filter(Boolean);
