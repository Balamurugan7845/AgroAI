import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const envSchema = z.object({
  PORT: z.coerce.number().default(Number(process.env.PORT) || 5000),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  FRONTEND_URL: z.string().default('http://localhost:3000'),
  BACKEND_URL: z.string().default('http://localhost:5000'),
  JWT_SECRET: z.string().min(16).default('agroai-super-secret-jwt-key-for-development-2026'),
  DATABASE_URL: z.string().default('postgresql://agroai_user:agroai_password@localhost:5432/agroai_db'),
  DIRECT_URL: z.string().optional(),
  REDIS_URL: z.string().optional(),
  SUPABASE_URL: z.string().optional().default(''),
  SUPABASE_ANON_KEY: z.string().optional().default(''),
  SUPABASE_SERVICE_ROLE_KEY: z.string().optional().default(''),
  GOOGLE_CLIENT_ID: z.string().optional().default(''),
  GOOGLE_CLIENT_SECRET: z.string().optional().default(''),
  CORS_ORIGINS: z.string().default('http://localhost:3000,http://127.0.0.1:3000,http://localhost:3001'),
  WEATHER_API_KEY: z.string().optional().default(''),
  RESEND_API_KEY: z.string().optional().default(''),
  EMAIL_FROM: z.string().default('AgroAI <onboarding@resend.dev>'),
  VERIFIED_ADMIN_EMAIL: z.string().optional().default(''),
  FALLBACK_SANDBOX_EMAIL: z.string().optional().default(''),
  ELEVENLABS_API_KEY: z.string().optional().default(''),
  ELEVENLABS_MODEL_ID: z.string().default('eleven_multilingual_v2'),
  ELEVENLABS_VOICE_FEMALE: z.string().default('EXAVITQu4vr4xnSDxMaL'),
  ELEVENLABS_VOICE_MALE: z.string().default('JBFqnCBsd6RMkjVDRZzb'),
  GEMINI_API_KEY: z.string().optional().default(''),
  GEMINI_MODEL: z.string().default('gemini-2.5-flash'),
  OLLAMA_URL: z.string().default('http://localhost:11434'),
  OLLAMA_MODEL: z.string().default('qwen3:8b'),
  ENABLE_OFFLINE_FALLBACK: z.coerce.boolean().default(true),
  MAX_PAGE_SIZE: z.coerce.number().default(100),
  DEFAULT_PAGE_SIZE: z.coerce.number().default(20),
  // Agricultural Data Sources & Live Sync Providers
  DATA_GOV_IN_API_KEY: z.string().optional().default(''),
  RAINFALL_DATA_API_KEY: z.string().optional().default(''),
  CROP_DATA_API_KEY: z.string().optional().default(''),
  IMD_API_KEY: z.string().optional().default(''),
  IMD_API_BASE_URL: z.string().default('https://api.imd.gov.in/public'),
  AGMARKNET_API_URL: z.string().default('https://agmarknet.gov.in/api'),
  SOIL_HEALTH_CARD_PORTAL_URL: z.string().default('https://soilhealth.dac.gov.in'),
  TNAU_AGRISNET_PORTAL_URL: z.string().default('https://www.tnagrisnet.tn.gov.in'),
  PLANT_VILLAGE_GITHUB_URL: z.string().default('https://github.com/spMohanty/PlantVillage-Dataset'),
  PLANT_VILLAGE_DATASET_URL: z.string().default('https://huggingface.co/datasets/mohanty/PlantVillage'),
  // Background Sync Intervals (Hours)
  WEATHER_SYNC_INTERVAL_HOURS: z.coerce.number().default(6),
  MARKET_SYNC_INTERVAL_HOURS: z.coerce.number().default(4),
  CROP_STATS_SYNC_INTERVAL_HOURS: z.coerce.number().default(24),
  SCHEMES_SYNC_INTERVAL_HOURS: z.coerce.number().default(12),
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
