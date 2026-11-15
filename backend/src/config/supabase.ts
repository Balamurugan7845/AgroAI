import { createClient } from '@supabase/supabase-js';
import WebSocket from 'ws';
import { config } from './env';

// Polyfill native WebSocket for Node.js environments (required for @supabase/supabase-js realtime in Node < 22)
if (typeof (globalThis as any).WebSocket === 'undefined') {
  (globalThis as any).WebSocket = WebSocket;
}

export const supabase = (config.SUPABASE_URL && config.SUPABASE_ANON_KEY && !config.SUPABASE_URL.includes('[YOUR-PROJECT-REF]'))
  ? createClient(config.SUPABASE_URL, config.SUPABASE_SERVICE_ROLE_KEY || config.SUPABASE_ANON_KEY, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    })
  : null;

export const isSupabaseConfigured = (): boolean => {
  return Boolean(supabase);
};

