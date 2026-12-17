import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim()
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim()

export const isDemoMode = !supabaseUrl || !supabaseAnonKey

export const supabase = !isDemoMode
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null

// Client แยกแบบไม่เก็บ session สำหรับให้ Admin สร้างบัญชีผู้เกษียณโดยไม่เด้งออกจากระบบ Admin
export const supabaseSignUpClient = !isDemoMode
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
    })
  : null

export const RETIREE_EMAIL_DOMAIN = 'retire.local'

export function usernameToEmail(username) {
  const clean = String(username || '').trim().toLowerCase()
  if (clean.includes('@')) return clean
  return `${clean}@${RETIREE_EMAIL_DOMAIN}`
}
