import { createClient } from '@supabase/supabase-js';

import { getRequiredEnv } from './env';

export function createUserClient(authorization: string) {
  return createClient(
    getRequiredEnv('EXPO_PUBLIC_SUPABASE_URL'),
    getRequiredEnv('EXPO_PUBLIC_SUPABASE_ANON_KEY'),
    {
      auth: { persistSession: false },
      global: { headers: { Authorization: authorization } },
    },
  );
}

export function createAdminClient() {
  return createClient(
    getRequiredEnv('EXPO_PUBLIC_SUPABASE_URL'),
    getRequiredEnv('SUPABASE_SERVICE_ROLE_KEY'),
    {
      auth: { persistSession: false },
    },
  );
}
