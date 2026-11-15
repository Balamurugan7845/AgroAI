import { createClient, SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

let client: SupabaseClient | null = null;

try {
  if (supabaseUrl && supabaseAnonKey && !supabaseUrl.includes('[YOUR-PROJECT-REF]')) {
    client = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        flowType: 'pkce',
        detectSessionInUrl: false,
      },
    });
  }
} catch (e) {
  console.warn('[AgroAI Supabase] Initializing client warning:', e);
}

export const supabase = client;

export const isSupabaseConfigured = (): boolean => {
  return Boolean(
    supabase &&
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    !process.env.NEXT_PUBLIC_SUPABASE_URL.includes('[YOUR-PROJECT-REF]')
  );
};

/**
 * Initiates Google OAuth Sign-In or Sign-Up via Supabase
 */
export const signInWithGoogle = async (redirectTo?: string) => {
  const defaultOrigin = typeof window !== 'undefined'
    ? window.location.origin
    : process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
  const targetRedirect = redirectTo || `${defaultOrigin}/auth/callback`;

  if (!supabase) {
    throw new Error('Supabase client is not configured. Please verify your Supabase environment variables.');
  }

  return supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: targetRedirect,
      queryParams: {
        access_type: 'offline',
        prompt: 'select_account',
      },
    },
  });
};
