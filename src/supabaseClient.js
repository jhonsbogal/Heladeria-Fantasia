import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
    console.error("ERROR: Supabase URL o Anon Key no están definidas. Verifique su archivo .env y reinicie el servidor.");
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);