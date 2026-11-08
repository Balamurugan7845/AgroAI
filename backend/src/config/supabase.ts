import { createClient } from '@supabase/supabase-js';
import { config } from './env';

export const supabase = (config.SUPABASE_URL && config.SUPABASE_ANON_KEY && !config.SUPABASE_URL.includes('[YOUR-PROJECT-REF]'))
  ? createClient(config.SUPABASE_URL, config.SUPABASE_SERVICE_ROLE_KEY || config.SUPABASE_ANON_KEY)
  : null;

export const isSupabaseConfigured = (): boolean => {
  return Boolean(supabase);
};

