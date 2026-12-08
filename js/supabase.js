
import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm'

const supabaseUrl = 'https://yciaifvzyoozmirtezgm.supabase.co'
const supabaseAnonKey = 'sb_publishable_CsvcSt4O9WYDVh8DC5Sdlg_BKjSEKbw'

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: window.localStorage, // ബ്രൗസർ localStorage ഉപയോഗിക്കുന്നുണ്ടെന്ന് ഉറപ്പാക്കുക
    persistSession: true,        // സെഷൻ പെർസിസ്റ്റൻസ് നിർബന്ധമായും ഓൺ ചെയ്യുക
    autoRefreshToken: true,
    detectSessionInUrl: true
  }
})
