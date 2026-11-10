import { createClient, type SupabaseClient } from '@supabase/supabase-js'

/** Browser/client scaffolding — configure via VITE_SUPABASE_* env vars. */
export function getSupabase(): SupabaseClient | null {
  const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
  const key =
    (import.meta.env.VITE_SUPABASE_KEY as string | undefined) ||
    (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined) // legacy fallback
  if (!url || !key) return null
  return createClient(url, key)
}
