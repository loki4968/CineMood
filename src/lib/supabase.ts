import { createClient, SupabaseClient } from '@supabase/supabase-js';
import type { Database } from './database.types';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY || import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

const hasValidEnv =
  typeof supabaseUrl === 'string' &&
  supabaseUrl.length > 0 &&
  supabaseUrl !== 'your_supabase_url' &&
  typeof supabaseKey === 'string' &&
  supabaseKey.length > 0 &&
  supabaseKey !== 'your_supabase_anon_key';

export const supabase: SupabaseClient<Database> | null = hasValidEnv
  ? createClient<Database>(supabaseUrl!, supabaseKey!)
  : null;
