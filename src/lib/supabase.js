import { createClient } from '@supabase/supabase-js';

export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY,
  { auth: { persistSession: true, autoRefreshToken: true } }
);

// User ID (A101) → internal email
export const codeToEmail = (code) =>
  `${code.trim().toLowerCase()}@kuwwathul.local`;
