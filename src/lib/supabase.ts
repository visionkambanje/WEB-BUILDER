import { createClient } from '@supabase/supabase-js';

// Supabase project URL and publishable key are intended for browser use.
// Access is governed by Supabase Auth and the database Row Level Security policies.
const supabaseUrl = 'https://rrupwrfqpvwjowezcqic.supabase.co';
const supabasePublishableKey = 'sb_publishable_vDLDBsHE-XdxcEbJTiZ4xQ__KDCt6jm';

export const supabase = createClient(supabaseUrl, supabasePublishableKey);
