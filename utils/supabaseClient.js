import { createClient } from '@supabase/supabase-js';

// Server‑side Supabase client – uses the service role key for full write access.
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

export const supabase = createClient(supabaseUrl, supabaseServiceKey);
