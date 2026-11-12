import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const envSchema = z.object({
  PORT: z.coerce.number().default(Number(process.env.X_ZOHO_CATALYST_LISTEN_PORT || process.env.PORT) || 5000),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  JWT_SECRET: z.string().min(16).default('agroai-super-secret-jwt-key-for-development-2026'),
  DATABASE_URL: z.string().default('postgresql://agroai_user:agroai_password@localhost:5432/agroai_db'),
  DIRECT_URL: z.string().optional(),
  REDIS_URL: z.string().optional(),
  SUPABASE_URL: z.string().optional().default(''),
  SUPABASE_ANON_KEY: z.string().optional().default(''),
  SUPABASE_SERVICE_ROLE_KEY: z.string().optional().default(''),
  CORS_ORIGINS: z.string().default('http://localhost:3000,http://127.0.0.1:3000,http://localhost:3001'),
  WEATHER_API_KEY: z.string().default('25b689e9daf64ef2939164549260711'),
  RESEND_API_KEY: z.string().optional().default(''),
  EMAIL_FROM: z.string().default('AgroAI <onboarding@resend.dev>'),
  ELEVENLABS_API_KEY: z.string().optional().default(''),
  ELEVENLABS_MODEL_ID: z.string().default('eleven_multilingual_v2'),
  ELEVENLABS_VOICE_FEMALE: z.string().default('EXAVITQu4vr4xnSDxMaL'),
  ELEVENLABS_VOICE_MALE: z.string().default('JBFqnCBsd6RMkjVDRZzb'),
  MAX_PAGE_SIZE: z.coerce.number().default(100),
  DEFAULT_PAGE_SIZE: z.coerce.number().default(20),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('[AgroAI Configuration Error] Invalid environment variables:', parsed.error.format());
  if (process.env.NODE_ENV === 'production') {
    process.exit(1);
  }
}

const envValues = parsed.success ? parsed.data : envSchema.parse({});

export const config = {
  ...envValues,
  CORS_ORIGIN_LIST: envValues.CORS_ORIGINS.split(',').map((o) => o.trim()).filter(Boolean),
  isProduction: envValues.NODE_ENV === 'production',
  isDevelopment: envValues.NODE_ENV === 'development',
  isTest: envValues.NODE_ENV === 'test',
};
