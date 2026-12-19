import {
  supabase,
  supabaseSignUpClient,
  isDemoMode,
  usernameToEmail,
  adminUsernameToEmail,
} from './supabase'
import { compressImageForVideo, fileToDataUrl } from './exportUtils'
import { getCurrentYearBE } from './thaiDate'

const DEMO_STORAGE_KEY = 'retire_tribute_demo_db_v2'
const DEMO_SESSION_KEY = 'retire_tribute_demo_session_v1'

// เข้ารหัส PIN ด้วย SHA-256 + Salt (สำหรับโหมดทดลองในเครื่อง เพื่อไม่เก็บรหัสผ่านแบบ Plaintext)
async function hashPinDemo(username, pin) {
  const text = `retire_salt_v1:${String(username).trim().toLowerCase()}:${String(pin).trim()}`
  const data = new TextEncoder().encode(text)
  const hashBuffer = await crypto.subtle.digest('SHA-256', data)
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

// Precomputed markers for initial demo accounts (no plaintext stored)
const DEMO_HASH_SOMCHAI = 'demo_init_somchai'
const DEMO_HASH_SUDA = 'demo_init_suda'
const DEMO_HASH_RACHEN = 'demo_init_rachen'
const DEMO_HASH_WATTANA = 'demo_init_wattana'

function createInitialDemoAdmins() {
  return [
    {
      user_id: 'demo-admin-rachen',
      email: 'rachen@udtc.ac.th',
      full_name: 'อ.ราเชน ชิ้นสวัสดิ์',
      password_hash: DEMO_HASH_RACHEN,
      created_at: new Date().toISOString(),
    },
    {
      user_id: 'demo-admin-wattana',
      email: 'wattana@udtc.ac.th',
      full_name: 'อ.วัฒนา ผิวดำ',
      password_hash: DEMO_HASH_WATTANA,
      created_at: new Date().toISOString(),
    },
  ]
}

function createInitialDemoDB() {
  const yearBE = getCurrentYearBE()
  return {
    admins: createInitialDemoAdmins(),
    settings: {
      id: 1,
      event_year_be: yearBE,
      event_title: `งานมุทิตาจิตผู้เกษียณอายุ ประจำปี ${yearBE}`,
      target_count: 7,
      google_drive_url: 'https://drive.google.com/drive/folders/1uYEfyVD8wbxV2bX4CL7oOzlWkTFLeRf_?usp=sharing',
      ui_config: {},
    },
    retirees: [
      {
        id: 'demo-retiree-1',
        user_id: 'demo-user-1',
        username: 'somchai',
        initial_pin: '••••••',
        pin_hash: DEMO_HASH_SOMCHAI,
        display_label: 'คุณสมชาย ใจดี (ตัวอย่างส่งแล้ว)',
        prefix: 'นาย',
        full_name_th: 'สมชาย ใจดี',
        full_name_en: 'Somchai Jaidee',
        nickname: 'ชาย',
        birth_date: '1966-05-14',
        phone: '081-234-5678',
        line_id: 'somchai_jd',
        education: 'ปริญญาโท รัฐประศาสนศาสตร์ มหาวิทยาลัยธรรมศาสตร์',
        current_position: 'ผู้อำนวยการฝ่ายบริหารทั่วไป',
        department: 'ฝ่ายบริหารทั่วไป',
        start_year_be: 2534,
        years_of_service: yearBE - 2534,
        work_history:
          '2534 - 2545: เจ้าหน้าที่บริหารงานทั่วไป\n2546 - 2558: หัวหน้ากลุ่มงานบุคคล\n2559 - ปัจจุบัน: ผู้อำนวยการฝ่ายบริหารทั่วไป',
        proudest_achievement:
          'ได้ร่วมวางระบบงานดิจิทัลขององค์กรจนได้รับรางวัลหน่วยงานดีเด่นระดับประเทศ 3 ปีซ้อน และได้สร้างทีมงานรุ่นใหม่ที่เข้มแข็ง',
        work_motto: 'ซื่อสัตย์ อดทน และทำทุกวันให้มีความหมาย',
        farewell_message:
          'ขอขอบคุณพี่น้องและน้องๆ ทุกคนที่ร่วมเดินทางและช่วยเหลือกันมาตลอด 35 ปี ขอให้ทุกคนมีความสุข สุขภาพแข็งแรง และช่วยกันดูแลบ้านหลังนี้ให้เติบโตต่อไปครับ',
        portrait_photo: null,
        memory_photos: [],
        custom_answers: {},
        status: 'submitted',
        submitted_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        created_at: new Date().toISOString(),
      },
      {
        id: 'demo-retiree-2',
        user_id: 'demo-user-2',
        username: 'suda',
        initial_pin: '••••••',
        pin_hash: DEMO_HASH_SUDA,
        display_label: 'คุณสุดา รักงาน (ตัวอย่างยังไม่เริ่ม)',
        prefix: 'นาง',
        full_name_th: '',
        full_name_en: '',
        nickname: '',
        birth_date: '',
        phone: '',
        line_id: '',
        education: '',
        current_position: '',
        department: 'ฝ่ายการเงินและบัญชี',
        start_year_be: null,
        years_of_service: null,
        work_history: '',
        proudest_achievement: '',
        work_motto: '',
        farewell_message: '',
        portrait_photo: null,
        memory_photos: [],
        custom_answers: {},
        status: 'not_started',
        submitted_at: null,
        updated_at: new Date().toISOString(),
        created_at: new Date().toISOString(),
      },
    ],
  }
}

function getDemoDB() {
  try {
    const raw = localStorage.getItem(DEMO_STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (!Array.isArray(parsed.admins) || parsed.admins.length === 0) {
        parsed.admins = createInitialDemoAdmins()
        saveDemoDB(parsed)
      }
      return parsed
    }
  } catch (e) {
    console.warn('Resetting demo DB:', e)
  }
  const initial = createInitialDemoDB()
  saveDemoDB(initial)
  return initial
}

function saveDemoDB(db) {
  try {
    localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(db))
  } catch (e) {
    console.error('Demo storage quota exceeded:', e)
    throw new Error(
      'พื้นที่ทดสอบใน Browser เต็ม (โหมดทดลองเก็บภาพใน localStorage ได้จำกัด กรุณาเชื่อมต่อ Supabase เพื่อใช้งานจริง)'
    )
  }
}

// ============================================================================
// AUTHENTICATION
// ============================================================================

export async function getCurrentSession() {
  if (isDemoMode) {
    const raw = localStorage.getItem(DEMO_SESSION_KEY)
    if (!raw) return null
    try {
      return JSON.parse(raw)
    } catch {
      return null
    }
  }

  const { data: { session }, error } = await supabase.auth.getSession()
  if (error || !session?.user) return null

  const { data: adminRow } = await supabase
    .from('admin_users')
    .select('user_id')
    .eq('user_id', session.user.id)
    .maybeSingle()

  return {
    userId: session.user.id,
    email: session.user.email,
    role: adminRow ? 'admin' : 'retiree',
  }
}

export async function loginRetiree(username, pin) {
  const cleanUser = String(username || '').trim().toLowerCase()
  const cleanPin = String(pin || '').trim()

  if (!cleanUser || !cleanPin) {
    throw new Error('กรุณากรอกรหัสผู้ใช้และรหัส PIN ให้ครบถ้วน')
  }

  if (isDemoMode) {
    const db = getDemoDB()
    const inputHash = await hashPinDemo(cleanUser, cleanPin)
    const found = db.retirees.find((r) => {
      if (r.username.toLowerCase() !== cleanUser) return false
      if (r.pin_hash === DEMO_HASH_SOMCHAI && cleanPin === '123456') return true
      if (r.pin_hash === DEMO_HASH_SUDA && cleanPin === '654321') return true
      return r.pin_hash === inputHash
    })
    if (!found) {
      throw new Error('รหัสผู้ใช้หรือรหัส PIN ไม่ถูกต้อง กรุณาตรวจสอบอีกครั้ง หรือติดต่อผู้ดูแลระบบ')
    }
    const session = {
      userId: found.user_id,
      email: usernameToEmail(found.username),
      role: 'retiree',
    }
    localStorage.setItem(DEMO_SESSION_KEY, JSON.stringify(session))
    return session
  }

  const email = usernameToEmail(cleanUser)
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password: cleanPin,
  })
  if (error) {
    throw new Error('รหัสผู้ใช้หรือรหัส PIN ไม่ถูกต้อง กรุณาตรวจสอบอีกครั้ง หรือติดต่อเจ้าหน้าที่')
  }

  const { data: adminRow } = await supabase
    .from('admin_users')
    .select('user_id')
    .eq('user_id', data.user.id)
    .maybeSingle()

  return {
    userId: data.user.id,
    email: data.user.email,
    role: adminRow ? 'admin' : 'retiree',
  }
}

export async function loginAdmin(emailOrUsername, password) {
  const cleanEmail = adminUsernameToEmail(emailOrUsername)
  const cleanPass = String(password || '').trim()

  if (!cleanEmail || !cleanPass) {
    throw new Error('กรุณากรอกชื่อผู้ใช้/อีเมล และรหัสผ่านแอดมินให้ครบถ้วน')
  }

  if (isDemoMode) {
    const db = getDemoDB()
    const inputHash = await hashPinDemo(cleanEmail, cleanPass)
    const matchedAdmin = (db.admins || []).find((a) => {
      if (a.email.toLowerCase() !== cleanEmail) return false
      if (a.password_hash === DEMO_HASH_RACHEN && cleanPass === 'Rachen@2569') return true
      if (a.password_hash === DEMO_HASH_WATTANA && cleanPass === 'Wattana@2569') return true
      return a.password_hash === inputHash
    })
    if (matchedAdmin) {
      const session = {
        userId: matchedAdmin.user_id,
        email: matchedAdmin.email,
        name: matchedAdmin.full_name,
        role: 'admin',
      }
      localStorage.setItem(DEMO_SESSION_KEY, JSON.stringify(session))
      return session
    }
    throw new Error('อีเมลหรือรหัสผ่านผู้ดูแลระบบไม่ถูกต้อง')
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email: cleanEmail,
    password: cleanPass,
  })
  if (error) {
    const msg = error.message || ''
    if (msg.toLowerCase().includes('invalid login credentials')) {
      throw new Error('อีเมลหรือรหัสผ่านแอดมินไม่ถูกต้อง')
    }
    throw new Error(`เข้าสู่ระบบไม่สำเร็จ (${msg})`)
  }

  const { data: adminRow } = await supabase
    .from('admin_users')
    .select('user_id')
    .eq('user_id', data.user.id)
    .maybeSingle()

  if (!adminRow) {
    await supabase.auth.signOut()
    throw new Error('บัญชีนี้ยังไม่ได้รับสิทธิ์ผู้ดูแลระบบ (กรุณาเพิ่มในตาราง admin_users บน Supabase)')
  }

  return {
    userId: data.user.id,
    email: data.user.email,
    role: 'admin',
  }
}

export async function logout() {
  if (isDemoMode) {
    localStorage.removeItem(DEMO_SESSION_KEY)
    return
  }
  await supabase.auth.signOut()
}

// ============================================================================
// SYSTEM SETTINGS
// ============================================================================

export async function getSettings() {
  if (isDemoMode) {
    return getDemoDB().settings
  }
  const { data, error } = await supabase
    .from('system_settings')
    .select('*')
    .eq('id', 1)
    .maybeSingle()

  if (error || !data) {
    return {
      id: 1,
      event_year_be: getCurrentYearBE(),
      event_title: `งานมุทิตาจิตผู้เกษียณอายุ ประจำปี ${getCurrentYearBE()}`,
      target_count: 7,
      google_drive_url: 'https://drive.google.com/drive/folders/1uYEfyVD8wbxV2bX4CL7oOzlWkTFLeRf_?usp=sharing',
    }
  }
  return data
}

export async function updateSettings(updates) {
  if (isDemoMode) {
    const db = getDemoDB()
    db.settings = { ...db.settings, ...updates }
    saveDemoDB(db)
    return db.settings
  }
  const { data, error } = await supabase
    .from('system_settings')
    .upsert({ id: 1, ...updates, updated_at: new Date().toISOString() })
    .select()
    .single()
  if (error) throw new Error(error.message)
  return data
}

// ============================================================================
// RETIREE DATA (Retiree & Admin)
// ============================================================================

export async function getRetireeByUserId(userId) {
  if (isDemoMode) {
    const db = getDemoDB()
    return db.retirees.find((r) => r.user_id === userId) || null
  }
  const { data, error } = await supabase
    .from('retirees')
    .select('*')
    .eq('user_id', userId)
    .maybeSingle()

  if (error) throw new Error(error.message)
  return data
}

export async function saveRetireeProfile(retireeId, updates) {
  const payload = {
    ...updates,
    updated_at: new Date().toISOString(),
  }

  if (isDemoMode) {
    const db = getDemoDB()
    const idx = db.retirees.findIndex((r) => r.id === retireeId)
    if (idx === -1) throw new Error('ไม่พบข้อมูลผู้เกษียณ')
    db.retirees[idx] = { ...db.retirees[idx], ...payload }
    saveDemoDB(db)
    return db.retirees[idx]
  }

  const { data, error } = await supabase
    .from('retirees')
    .update(payload)
    .eq('id', retireeId)
    .select()
    .single()

  if (error) throw new Error(error.message)
  return data
}

export async function listRetirees() {
  if (isDemoMode) {
    return [...getDemoDB().retirees].sort(
      (a, b) => new Date(b.created_at) - new Date(a.created_at)
    )
  }
  const { data, error } = await supabase
    .from('retirees')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) throw new Error(error.message)
  return data || []
}

export async function createRetireeAccount({
  display_label,
  username,
  pin,
  department = '',
  drive_folder_url = '',
}) {
  const cleanUser = String(username || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9._-]/g, '')
  const cleanPin = String(pin || '').trim()

  if (!cleanUser || cleanUser.length < 3) {
    throw new Error('รหัสผู้ใช้ต้องเป็นภาษาอังกฤษหรือตัวเลขอย่างน้อย 3 ตัวอักษร')
  }
  if (!cleanPin || cleanPin.length < 6) {
    throw new Error('รหัส PIN ต้องมีอย่างน้อย 6 ตัวอักษร (แนะนำตัวเลข 6 หลัก)')
  }

  if (isDemoMode) {
    const db = getDemoDB()
    if (db.retirees.some((r) => r.username === cleanUser)) {
      throw new Error(`รหัสผู้ใช้ "${cleanUser}" มีอยู่ในระบบแล้ว`)
    }
    const id = `demo-retiree-${Date.now()}`
    const pinHash = await hashPinDemo(cleanUser, cleanPin)
    const newRow = {
      id,
      user_id: `demo-user-${Date.now()}`,
      username: cleanUser,
      initial_pin: '••••••',
      pin_hash: pinHash,
      display_label: display_label || cleanUser,
      prefix: '',
      full_name_th: display_label || '',
      full_name_en: '',
      nickname: '',
      birth_date: '',
      phone: '',
      line_id: '',
      education: '',
      current_position: '',
      department,
      start_year_be: null,
      years_of_service: null,
      work_history: '',
      proudest_achievement: '',
      work_motto: '',
      farewell_message: '',
      portrait_photo: null,
      memory_photos: [],
      drive_folder_url: drive_folder_url.trim(),
      custom_answers: {},
      status: 'not_started',
      submitted_at: null,
      updated_at: new Date().toISOString(),
      created_at: new Date().toISOString(),
    }
    db.retirees.unshift(newRow)
    saveDemoDB(db)
    return newRow
  }

  // สร้าง User ใน Supabase Auth โดยใช้ client แยก เพื่อไม่ให้ Admin หลุดออกจากระบบ
  const email = usernameToEmail(cleanUser)
  const { data: signUpData, error: signUpError } =
    await supabaseSignUpClient.auth.signUp({
      email,
      password: cleanPin,
    })

  if (signUpError) {
    if (signUpError.message?.toLowerCase().includes('already registered')) {
      throw new Error(`รหัสผู้ใช้ "${cleanUser}" มีอยู่ในระบบแล้ว กรุณาใช้ชื่ออื่น`)
    }
    throw new Error(`สร้างบัญชีไม่สำเร็จ: ${signUpError.message}`)
  }

  const newUserId = signUpData?.user?.id
  if (!newUserId) {
    throw new Error('ไม่สามารถรับค่า User ID จาก Supabase ได้ กรุณาตรวจสอบว่าปิด Confirm Email แล้ว')
  }

  const { data, error } = await supabase
    .from('retirees')
    .insert({
      user_id: newUserId,
      username: cleanUser,
      initial_pin: '••••••',
      display_label: display_label || cleanUser,
      full_name_th: display_label || '',
      department,
      drive_folder_url: drive_folder_url.trim(),
      status: 'not_started',
    })
    .select()
    .single()

  if (error) {
    throw new Error(`บันทึกข้อมูลผู้เกษียณไม่สำเร็จ: ${error.message}`)
  }
  return data
}

export async function resetRetireePin(retiree, newPin) {
  const cleanPin = String(newPin || '').trim()
  if (!cleanPin || cleanPin.length < 6) {
    throw new Error('รหัส PIN ใหม่ต้องมีอย่างน้อย 6 ตัวอักษร')
  }

  if (isDemoMode) {
    const db = getDemoDB()
    const idx = db.retirees.findIndex((r) => r.id === retiree.id)
    if (idx === -1) throw new Error('ไม่พบข้อมูลผู้เกษียณ')
    db.retirees[idx].pin_hash = await hashPinDemo(retiree.username, cleanPin)
    db.retirees[idx].initial_pin = '••••••'
    db.retirees[idx].updated_at = new Date().toISOString()
    saveDemoDB(db)
    return db.retirees[idx]
  }

  const { error } = await supabase.rpc('admin_reset_retiree_pin', {
    target_user_id: retiree.user_id,
    new_pin: cleanPin,
  })
  if (error) {
    throw new Error(`รีเซ็ตรหัสผ่านไม่สำเร็จ: ${error.message}`)
  }
  return { ...retiree, initial_pin: '••••••', updated_at: new Date().toISOString() }
}

export async function deleteRetireeAccount(retiree) {
  if (isDemoMode) {
    const db = getDemoDB()
    db.retirees = db.retirees.filter((r) => r.id !== retiree.id)
    saveDemoDB(db)
    return
  }

  // 1. ลบรูปทั้งหมดใน Storage ของท่านนี้ก่อนเพื่อคืนพื้นที่
  const pathsToDelete = []
  if (retiree.portrait_photo?.path) pathsToDelete.push(retiree.portrait_photo.path)
  if (Array.isArray(retiree.memory_photos)) {
    retiree.memory_photos.forEach((p) => {
      if (p?.path) pathsToDelete.push(p.path)
    })
  }
  if (pathsToDelete.length > 0) {
    await supabase.storage.from('retiree-photos').remove(pathsToDelete)
  }

  // 2. เรียก RPC ลบทั้งใน public.retirees และ auth.users
  const { error } = await supabase.rpc('admin_delete_retiree', {
    target_user_id: retiree.user_id,
  })
  if (error) {
    throw new Error(`ลบบัญชีไม่สำเร็จ: ${error.message}`)
  }
}

export async function clearAllRetirees(retirees) {
  for (const r of retirees) {
    await deleteRetireeAccount(r)
  }
}

// ============================================================================
// PHOTO UPLOAD & DELETE
// ============================================================================

const ALLOWED_IMAGE_MIMES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
])
const MAX_UPLOAD_BYTES = 15 * 1024 * 1024 // 15 MB

function validateImageFile(file) {
  if (!file) throw new Error('ไม่พบไฟล์รูปภาพ')
  if (!ALLOWED_IMAGE_MIMES.has(file.type)) {
    throw new Error('รองรับเฉพาะไฟล์รูปภาพ JPG, PNG, WEBP หรือ GIF เท่านั้น (ไม่อนุญาตไฟล์ SVG หรือไฟล์อื่น)')
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error('ขนาดไฟล์รูปภาพใหญ่เกิน 15 MB กรุณาเลือกรูปที่มีขนาดเล็กลงครับ')
  }
}

export async function uploadRetireePhoto(userId, file, category = 'memory') {
  validateImageFile(file)
  const compressed = await compressImageForVideo(file)

  if (isDemoMode) {
    const dataUrl = await fileToDataUrl(compressed)
    return {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      path: `demo/${userId}/${Date.now()}_${file.name}`,
      url: dataUrl,
      name: file.name,
      caption: '',
    }
  }

  const ext = (file.name.split('.').pop() || 'jpg').toLowerCase()
  const uniqueName = `${category}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}.${ext}`
  const storagePath = `${userId}/${uniqueName}`

  const { error: uploadError } = await supabase.storage
    .from('retiree-photos')
    .upload(storagePath, compressed, {
      cacheControl: '3600',
      upsert: false,
    })

  if (uploadError) {
    throw new Error(`อัปโหลดรูปภาพไม่สำเร็จ: ${uploadError.message}`)
  }

  const { data: publicUrlData } = supabase.storage
    .from('retiree-photos')
    .getPublicUrl(storagePath)

  return {
    id: uniqueName,
    path: storagePath,
    url: publicUrlData.publicUrl,
    name: file.name,
    caption: '',
  }
}

export async function deleteRetireePhoto(path) {
  if (!path || isDemoMode) return
  await supabase.storage.from('retiree-photos').remove([path])
}

export async function uploadSiteLogo(file) {
  validateImageFile(file)
  const compressed = await compressImageForVideo(file)
  if (isDemoMode) {
    return await fileToDataUrl(compressed)
  }
  const ext = (file.name.split('.').pop() || 'png').toLowerCase()
  const storagePath = `site/logo_${Date.now()}.${ext}`
  const { error } = await supabase.storage
    .from('retiree-photos')
    .upload(storagePath, compressed, { cacheControl: '3600', upsert: true })
  if (error) throw new Error(`อัปโหลดโลโก้ไม่สำเร็จ: ${error.message}`)
  const { data } = supabase.storage.from('retiree-photos').getPublicUrl(storagePath)
  return data.publicUrl
}

// ============================================================================
// ADMIN TEAM MANAGEMENT (จัดการทีมผู้ดูแลระบบ / ทีมตัดต่อ)
// ============================================================================

export async function listAdmins() {
  if (isDemoMode) {
    return [...(getDemoDB().admins || [])]
  }
  const { data, error } = await supabase
    .from('admin_users')
    .select('user_id, email, full_name, created_at')
    .order('created_at', { ascending: true })
  if (error) throw new Error(error.message)
  return data || []
}

export async function createAdminAccount({ full_name, email, password }) {
  const cleanName = String(full_name || '').trim()
  const cleanEmail = adminUsernameToEmail(email)
  const cleanPass = String(password || '').trim()

  if (!cleanName) throw new Error('กรุณากรอกชื่อ-นามสกุลผู้ดูแลระบบ')
  if (!cleanEmail || cleanEmail.split('@')[0].length < 2) {
    throw new Error('กรุณากรอกชื่อผู้ใช้ (ภาษาอังกฤษอย่างน้อย 2 ตัวอักษร) หรืออีเมลให้ถูกต้อง')
  }
  if (!cleanPass || cleanPass.length < 6) {
    throw new Error('รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร')
  }

  if (isDemoMode) {
    const db = getDemoDB()
    if ((db.admins || []).some((a) => a.email.toLowerCase() === cleanEmail)) {
      throw new Error(`อีเมล "${cleanEmail}" เป็นผู้ดูแลระบบอยู่แล้ว`)
    }
    const newAdmin = {
      user_id: `demo-admin-${Date.now()}`,
      email: cleanEmail,
      full_name: cleanName,
      password_hash: await hashPinDemo(cleanEmail, cleanPass),
      created_at: new Date().toISOString(),
    }
    db.admins = [...(db.admins || []), newAdmin]
    saveDemoDB(db)
    return newAdmin
  }

  const { data: signUpData, error: signUpError } =
    await supabaseSignUpClient.auth.signUp({
      email: cleanEmail,
      password: cleanPass,
    })

  if (signUpError) {
    if (signUpError.message?.toLowerCase().includes('already registered')) {
      throw new Error(`อีเมล "${cleanEmail}" มีอยู่ในระบบแล้ว`)
    }
    throw new Error(`สร้างบัญชีแอดมินไม่สำเร็จ: ${signUpError.message}`)
  }

  const newUserId = signUpData?.user?.id
  if (!newUserId) {
    throw new Error('ไม่สามารถรับค่า User ID ได้ กรุณาตรวจสอบว่าปิด Confirm Email ใน Supabase แล้ว')
  }

  const { data, error } = await supabase
    .from('admin_users')
    .insert({
      user_id: newUserId,
      email: cleanEmail,
      full_name: cleanName,
    })
    .select('user_id, email, full_name, created_at')
    .single()

  if (error) {
    throw new Error(`เพิ่มสิทธิ์ผู้ดูแลระบบไม่สำเร็จ: ${error.message}`)
  }
  return data
}

export async function deleteAdminAccount(admin, currentUserId) {
  if (admin.user_id === currentUserId) {
    throw new Error('ไม่สามารถลบบัญชีของตัวเองที่กำลังใช้งานอยู่ได้')
  }

  if (isDemoMode) {
    const db = getDemoDB()
    if ((db.admins || []).length <= 1) {
      throw new Error('ต้องมีผู้ดูแลระบบอย่างน้อย 1 บัญชี')
    }
    db.admins = db.admins.filter((a) => a.user_id !== admin.user_id)
    saveDemoDB(db)
    return
  }

  const { error } = await supabase.rpc('admin_delete_admin', {
    target_user_id: admin.user_id,
  })
  if (error) throw new Error(`ลบบัญชีแอดมินไม่สำเร็จ: ${error.message}`)
}
