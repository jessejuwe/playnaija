import { createClient, type SupabaseClient } from '@supabase/supabase-js'

/** Browser/client scaffolding — configure via VITE_SUPABASE_* env vars. */
export function getSupabase(): SupabaseClient | null {
  const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
  const anon = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined
  if (!url || !anon) return null
  return createClient(url, anon)
}
