/**
 * ค่าเริ่มต้นสำหรับการตั้งค่าหน้าตา ข้อความ โลโก้ สีธีม ฟอนต์ และผู้ติดต่อ
 * แอดมินสามารถปรับแต่งทั้งหมดได้จากหน้า Admin Dashboard โดยไม่ต้องแก้โค้ด
 */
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

  // ธีมสีและตัวอักษร
  primary_color: '#1B365D', // Navy Blue
  accent_color: '#C59B38',  // Soft Gold
  bg_color: '#FDFBF7',      // Off-white
  font_preset: 'sarabun_prompt', // 'sarabun_prompt' | 'prompt' | 'kanit' | 'noto_thai'
  base_font_size: 18,       // 16 | 18 | 20
  show_bg_pattern: true,

  // ข้อมูล Footer และผู้ดูแลระบบ
  footer_badge: 'Computer Technology',
  footer_developer: 'พัฒนาระบบโดย แผนกวิชาเทคโนโลยีคอมพิวเตอร์ วิทยาลัยเทคนิคอุดรธานี',
  contact1_name: 'อ.ราเชน ชิ้นสวัสดิ์',
  contact1_role: 'ผู้ดูแลระบบ',
  contact1_phone: '086-856-7920',
  contact2_name: 'อ.วัฒนา ผิวดำ',
  contact2_role: 'ผู้ดูแลระบบ',
  contact2_phone: '087-947-1485',
}

export const THEME_PRESETS = [
  {
    id: 'navy_gold',
    name: 'น้ำเงินกรมท่า - ทอง (ค่าเริ่มต้น)',
    primary_color: '#1B365D',
    accent_color: '#C59B38',
    bg_color: '#FDFBF7',
  },
  {
    id: 'maroon_gold',
    name: 'แดงเลือดหมู - ทอง (วิทยาลัยเทคนิค)',
    primary_color: '#7A1C24',
    accent_color: '#C59B38',
    bg_color: '#FDFBF7',
  },
  {
    id: 'emerald_gold',
    name: 'เขียวมรกต - ทอง (อบอุ่น)',
    primary_color: '#144D3F',
    accent_color: '#C59B38',
    bg_color: '#FAFBF8',
  },
  {
    id: 'indigo_gold',
    name: 'ม่วงคราม - ทอง (สง่างาม)',
    primary_color: '#2D2A5E',
    accent_color: '#C89D3C',
    bg_color: '#FBF9FD',
  },
]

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
  return {
    ...DEFAULT_UI_CONFIG,
    ...(settings?.ui_config || {}),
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
