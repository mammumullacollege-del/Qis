import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm'

export const SUPABASE_URL = 'https://yciaifvzyoozmirtezgm.supabase.co'
const SUPABASE_ANON_KEY = 'sb_publishable_CsvcSt4O9WYDVh8DC5Sdlg_BKjSEKbw'

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
