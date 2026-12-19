import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim()
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim()

// เปิดโหมดทดลองเฉพาะตอนรันพัฒนาในเครื่อง (DEV) เท่านั้น — ห้ามเปิดบน Production เด็ดขาด
export const isDemoMode =
  Boolean(import.meta.env.DEV) && (!supabaseUrl || !supabaseAnonKey)

export const isMissingProductionConfig =
  !import.meta.env.DEV && (!supabaseUrl || !supabaseAnonKey)

export const supabase =
  supabaseUrl && supabaseAnonKey
    ? createClient(supabaseUrl, supabaseAnonKey)
    : null

// Client แยกแบบไม่เก็บ session สำหรับให้ Admin สร้างบัญชีผู้เกษียณโดยไม่เด้งออกจากระบบ Admin
export const supabaseSignUpClient =
  supabaseUrl && supabaseAnonKey
    ? createClient(supabaseUrl, supabaseAnonKey, {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
          detectSessionInUrl: false,
        },
      })
    : null

export const RETIREE_EMAIL_DOMAIN = 'retire.local'
export const ADMIN_EMAIL_DOMAIN = 'admin.local'

export function usernameToEmail(username) {
  const clean = String(username || '').trim().toLowerCase()
  if (clean.includes('@')) return clean
  return `${clean}@${RETIREE_EMAIL_DOMAIN}`
}

export function adminUsernameToEmail(input) {
  const clean = String(input || '').trim().toLowerCase()
  if (!clean) return ''
  if (clean.includes('@')) return clean
  const safe = clean.replace(/[^a-z0-9._-]/g, '')
  return safe ? `${safe}@${ADMIN_EMAIL_DOMAIN}` : ''
}

export function formatAdminDisplayId(email) {
  const s = String(email || '')
  if (s.endsWith(`@${ADMIN_EMAIL_DOMAIN}`)) {
    return s.slice(0, -(`@${ADMIN_EMAIL_DOMAIN}`).length)
  }
  return s
}

/**
 * ตรวจสอบความปลอดภัยของลิงก์ภายนอก (ป้องกัน XSS ผ่าน javascript: หรือ data: URL)
 * อนุญาตเฉพาะลิงก์ที่ขึ้นต้นด้วย https:// หรือ http:// เท่านั้น
 */
export function sanitizeExternalUrl(rawUrl) {
  const str = String(rawUrl || '').trim()
  if (!str) return ''
  try {
    const parsed = new URL(str)
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.href
    }
    return ''
  } catch {
    return ''
  }
}
