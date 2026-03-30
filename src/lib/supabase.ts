import { createClient, SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

let supabase: SupabaseClient;

try {
  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error('Supabase env vars not set');
  }
  supabase = createClient(supabaseUrl, supabaseAnonKey);
} catch (e) {
  console.warn('Supabase not configured. Google login will not work until VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are set in .env');
  // Create a dummy client to prevent crashes
  supabase = {
    auth: {
      signInWithOAuth: async () => ({ data: null, error: new Error('Supabase not configured') }),
      signOut: async () => ({ error: null }),
      getSession: async () => ({ data: { session: null }, error: null }),
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }),
    }
  } as unknown as SupabaseClient;
}

export { supabase };

