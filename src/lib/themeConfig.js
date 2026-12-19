/**
 * ค่าเริ่มต้นสำหรับการตั้งค่าหน้าตา ข้อความ โลโก้ สีธีม กราฟิกพื้นหลัง/ดอกไม้ ฟอนต์ และผู้ติดต่อ
 * แอดมินสามารถปรับแต่งทั้งหมดได้จากหน้า Admin Dashboard โดยไม่ต้องแก้โค้ด
 */
export const DEFAULT_FOOTER_CONTACTS = [
  { name: 'อ.ราเชน ชิ้นสวัสดิ์', role: 'ผู้ดูแลระบบ', phone: '086-856-7920' },
  { name: 'อ.วัฒนา ผิวดำ', role: 'ผู้ดูแลระบบ', phone: '087-947-1485' },
]

export const DEFAULT_UI_CONFIG = {
  // ข้อความหลัก
  site_badge: 'RETIREE TRIBUTE & VIDEO DATA SYSTEM',
  site_title: 'ระบบรวบรวมข้อมูลและภาพถ่าย',
  site_subtitle: 'สำหรับจัดทำวิดีโองานเกษียณอายุ',
  login_notice:
    'กรุณากรอก รหัสผู้ใช้ และ รหัส PIN 6 หลัก ที่ได้รับจากเจ้าหน้าที่ เพื่อเข้าสู่หน้ากรอกประวัติและอัปโหลดรูปภาพครับ',
  thankyou_message:
    'ทีมงานขอขอบพระคุณที่สละเวลาแบ่งปันเรื่องราวอันทรงคุณค่าและภาพความทรงจำที่แสนอบอุ่น ทางเราจะนำข้อมูลและภาพถ่ายของท่านไปจัดทำวิดีโอเชิดชูเกียรติอย่างงดงามและสมเกียรติที่สุดครับ',

  // โลโก้ (แยกอิสระระหว่างโลโก้ด้านบนและโลโก้ส่วน Footer)
  logo_url: '/logo-technic.png',
  footer_logo_url: '/logo-ct-01.png',

  // ธีมสี กราฟิกพื้นหลัง-ดอกไม้ด้านล่าง และตัวอักษร
  graphic_theme: 'banchiang', // 'banchiang' | 'orchid' | 'dokjan' | 'marigold'
  primary_color: '#1B365D', // Navy Blue
  accent_color: '#C59B38', // Soft Gold
  bg_color: '#FDFBF7', // Off-white
  font_preset: 'sarabun_prompt', // 'sarabun_prompt' | 'prompt' | 'kanit' | 'noto_thai'
  base_font_size: 18, // 16 | 18 | 20
  show_bg_pattern: true,

  // ข้อมูล Footer และรายชื่อผู้ดูแลระบบ (เพิ่ม/ลบได้ไม่จำกัด)
  footer_badge: 'Computer Technology',
  footer_developer:
    'พัฒนาระบบโดย แผนกวิชาเทคโนโลยีคอมพิวเตอร์ วิทยาลัยเทคนิคอุดรธานี',
  footer_contacts: DEFAULT_FOOTER_CONTACTS,
}

export const GRAPHIC_THEMES = [
  {
    id: 'banchiang',
    name: 'ลายก้นหอยบ้านเชียง & ทะเลบัวแดง',
    desc: 'น้ำเงินกรมท่า - ทองอ่อน (ค่าเริ่มต้นเอกลักษณ์อุดรธานี)',
    primary_color: '#1B365D',
    accent_color: '#C59B38',
    bg_color: '#FDFBF7',
    swatch: ['#1B365D', '#C59B38', '#D94B7A'],
  },
  {
    id: 'orchid',
    name: 'ดอกกล้วยไม้ (Orchid Elegance)',
    desc: 'ม่วงครามหรูหรา - ทองอ่อน ละมุนสง่างาม',
    primary_color: '#4A2366',
    accent_color: '#C89B3C',
    bg_color: '#FCF9FE',
    swatch: ['#4A2366', '#B84BB8', '#C89B3C'],
  },
  {
    id: 'dokjan',
    name: 'ดอกจาน / ทองกวาว (Isan Blossom)',
    desc: 'แดงอิฐอบอุ่น - ส้มทอง สดใสทรงคุณค่า',
    primary_color: '#7A2518',
    accent_color: '#D97706',
    bg_color: '#FEFBF6',
    swatch: ['#7A2518', '#EA580C', '#D97706'],
  },
  {
    id: 'marigold',
    name: 'ดอกดาวเรือง (Golden Marigold)',
    desc: 'เขียวมรกตเข้ม - เหลืองทอง รุ่งเรืองอบอุ่น',
    primary_color: '#164A3E',
    accent_color: '#D49B1A',
    bg_color: '#FFFDF5',
    swatch: ['#164A3E', '#F59E0B', '#D49B1A'],
  },
]

export const THEME_PRESETS = GRAPHIC_THEMES

export const FONT_PRESETS = [
  {
    id: 'sarabun_prompt',
    label: 'Sarabun + Prompt (อ่านง่าย สบายตา — แนะนำ)',
    body: "'Sarabun', 'Prompt', sans-serif",
    display: "'Prompt', 'Sarabun', sans-serif",
  },
  {
    id: 'prompt',
    label: 'Prompt ทั้งระบบ (ทันสมัย ไม่มีหัว)',
    body: "'Prompt', sans-serif",
    display: "'Prompt', sans-serif",
  },
  {
    id: 'kanit',
    label: 'Kanit (ตัวอักษรคมชัด โดดเด่น)',
    body: "'Kanit', 'Sarabun', sans-serif",
    display: "'Kanit', sans-serif",
  },
  {
    id: 'noto_thai',
    label: 'Noto Sans Thai (มาตรฐานทางการ)',
    body: "'Noto Sans Thai', 'Sarabun', sans-serif",
    display: "'Noto Sans Thai', 'Prompt', sans-serif",
  },
]

function hexToRgbTuple(hex) {
  const clean = String(hex || '').replace('#', '').trim()
  if (clean.length !== 6) return '27 54 93'
  const r = parseInt(clean.slice(0, 2), 16)
  const g = parseInt(clean.slice(2, 4), 16)
  const b = parseInt(clean.slice(4, 6), 16)
  if ([r, g, b].some(Number.isNaN)) return '27 54 93'
  return `${r} ${g} ${b}`
}

function shadeHex(hex, percent) {
  const clean = String(hex || '').replace('#', '').trim()
  if (clean.length !== 6) return hex
  const num = parseInt(clean, 16)
  const r = Math.min(255, Math.max(0, Math.round(((num >> 16) & 255) * (1 + percent))))
  const g = Math.min(255, Math.max(0, Math.round(((num >> 8) & 255) * (1 + percent))))
  const b = Math.min(255, Math.max(0, Math.round((num & 255) * (1 + percent))))
  return `#${[r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('')}`
}

export function mergeUiConfig(settings) {
  const saved = settings?.ui_config || {}

  // รองรับทั้งรูปแบบใหม่ footer_contacts[] และข้อมูลเดิม contact1_*/contact2_*
  let contacts = DEFAULT_FOOTER_CONTACTS
  if (Array.isArray(saved.footer_contacts) && saved.footer_contacts.length > 0) {
    contacts = saved.footer_contacts
  } else if (saved.contact1_name || saved.contact2_name) {
    contacts = []
    if (saved.contact1_name) {
      contacts.push({
        name: saved.contact1_name,
        role: saved.contact1_role || 'ผู้ดูแลระบบ',
        phone: saved.contact1_phone || '',
      })
    }
    if (saved.contact2_name) {
      contacts.push({
        name: saved.contact2_name,
        role: saved.contact2_role || 'ผู้ดูแลระบบ',
        phone: saved.contact2_phone || '',
      })
    }
  }

  return {
    ...DEFAULT_UI_CONFIG,
    ...saved,
    footer_contacts: contacts,
  }
}

export function applyThemeConfig(settings) {
  const cfg = mergeUiConfig(settings)
  const root = document.documentElement

  const primary = cfg.primary_color || DEFAULT_UI_CONFIG.primary_color
  const accent = cfg.accent_color || DEFAULT_UI_CONFIG.accent_color
  const bg = cfg.bg_color || DEFAULT_UI_CONFIG.bg_color

  root.style.setProperty('--theme-primary', primary)
  root.style.setProperty('--theme-primary-dark', shadeHex(primary, -0.25))
  root.style.setProperty('--theme-primary-light', shadeHex(primary, 0.2))
  root.style.setProperty('--theme-primary-rgb', hexToRgbTuple(primary))
  root.style.setProperty('--theme-accent', accent)
  root.style.setProperty('--theme-accent-dark', shadeHex(accent, -0.18))
  root.style.setProperty('--theme-bg', bg)

  const fontObj =
    FONT_PRESETS.find((f) => f.id === cfg.font_preset) || FONT_PRESETS[0]
  root.style.setProperty('--theme-font-body', fontObj.body)
  root.style.setProperty('--theme-font-display', fontObj.display)

  const fontSize = Number(cfg.base_font_size) || 18
  root.style.fontSize = `${Math.min(22, Math.max(15, fontSize))}px`
}
