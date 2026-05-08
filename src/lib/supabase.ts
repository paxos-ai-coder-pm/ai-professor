import { createClient } from "@supabase/supabase-js"

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

// Only create Supabase client if env vars are configured
const isSupabaseConfigured = !!supabaseUrl && !!supabaseAnonKey

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null

export type Conversation = {
  id: string
  student_name: string
  message: string
  role: "user" | "assistant"
  mode: string
  created_at: string
}

export type StudentProgress = {
  id: string
  student_name: string
  concepts_learned: string[]
  reflection_count: number
  streak_days: number
  last_active: string
}

/**
 * Check if Supabase is configured with env vars
 */
export function isSupabaseReady(): boolean {
  return isSupabaseConfigured
}
