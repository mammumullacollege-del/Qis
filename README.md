# Financial Manager

## Setup Steps

### 1. Supabase
1. supabase.com-ൽ ഫ്രീ അക്കൗണ്ട്
2. New Project → SQL Editor → `supabase_schema.sql` റൺ
3. Settings → API → Project URL + anon key കോപ്പി
4. Authentication → Providers → Email ON
5. Authentication → URL Configuration → GitHub Pages URL ചേർക്കുക

### 2. Edge Function
1. Supabase Dashboard → Edge Functions → Create `create-member`
2. `supabase/functions/create-member/index.ts` പേസ്റ്റ് ചെയ്ത് Deploy
3. Settings → Edge Functions → Secrets ഓട്ടോമാറ്റിക് ആയി ഉണ്ടാകും

### 3. Frontend
1. `js/supabase.js`-ൽ `YOUR_PROJECT_URL`, `YOUR_ANON_KEY` ചേർക്കുക
2. `js/dashboard.js`-ൽ `ADMIN_WA`, `UPI_ID` മാറ്റുക
3. GitHub-ൽ പുഷ് ചെയ്ത് Pages ON ചെയ്യുക

### 4. ആദ്യ അഡ്മിൻ
Supabase → Authentication → Add User → email: `ADMIN_MOBILE@member.local`, password: `ADMIN_MOBILE`
ശേഷം SQL Editor-ൽ:
```sql
UPDATE members SET is_admin = TRUE WHERE mobile = 'ADMIN_MOBILE';
