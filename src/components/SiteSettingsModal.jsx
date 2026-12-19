import React, { useState } from 'react'
import {
  ClipboardList,
  FileText,
  Image as ImageIcon,
  Palette,
  Plus,
  RotateCcw,
  Save,
  Trash2,
  Upload,
  X,
} from 'lucide-react'
import {
  DEFAULT_UI_CONFIG,
  FONT_PRESETS,
  GRAPHIC_THEMES,
  applyThemeConfig,
  mergeUiConfig,
} from '../lib/themeConfig'
import { getFormSchema } from '../lib/formSchema'
import { updateSettings, uploadSiteLogo } from '../lib/dataService'
import FormBuilderPanel from './FormBuilderPanel'

export default function SiteSettingsModal({ settings, onClose, onSaved }) {
  const [tab, setTab] = useState('general') // 'general' | 'form' | 'branding' | 'theme'
  const [eventTitle, setEventTitle] = useState(settings?.event_title || '')
  const [eventYear, setEventYear] = useState(settings?.event_year_be || 2569)
  const [targetCount, setTargetCount] = useState(settings?.target_count || 7)
  const [driveUrl, setDriveUrl] = useState(settings?.google_drive_url || '')
  const [ui, setUi] = useState(() => mergeUiConfig(settings))
  const [formSchema, setFormSchema] = useState(() => getFormSchema(settings))

  const [uploadingLogo, setUploadingLogo] = useState(false)
  const [uploadingFooterLogo, setUploadingFooterLogo] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const updateUi = (key, value) => {
    setUi((prev) => {
      const next = { ...prev, [key]: value }
      // แสดงตัวอย่างสี/ฟอนต์/ขนาดตัวอักษรแบบ Real-time ทันทีที่ปรับ
      applyThemeConfig({ ui_config: next })
      return next
    })
  }

  const applyGraphicTheme = (preset) => {
    setUi((prev) => {
      const next = {
        ...prev,
        graphic_theme: preset.id,
        primary_color: preset.primary_color,
        accent_color: preset.accent_color,
        bg_color: preset.bg_color,
      }
      applyThemeConfig({ ui_config: next })
      return next
    })
  }

  const updateContact = (index, field, value) => {
    setUi((prev) => {
      const nextList = [...(prev.footer_contacts || [])]
      nextList[index] = { ...nextList[index], [field]: value }
      return { ...prev, footer_contacts: nextList }
    })
  }

  const addContact = () => {
    setUi((prev) => ({
      ...prev,
      footer_contacts: [
        ...(prev.footer_contacts || []),
        { name: '', role: 'ผู้ดูแลระบบ', phone: '' },
      ],
    }))
  }

  const removeContact = (index) => {
    setUi((prev) => ({
      ...prev,
      footer_contacts: (prev.footer_contacts || []).filter((_, i) => i !== index),
    }))
  }

  const handleLogoUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploadingLogo(true)
    setError('')
    try {
      const url = await uploadSiteLogo(file)
      updateUi('logo_url', url)
    } catch (err) {
      setError(err.message || 'อัปโหลดโลโก้ด้านบนไม่สำเร็จ')
    } finally {
      setUploadingLogo(false)
      e.target.value = ''
    }
  }

  const handleFooterLogoUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploadingFooterLogo(true)
    setError('')
    try {
      const url = await uploadSiteLogo(file)
      updateUi('footer_logo_url', url)
    } catch (err) {
      setError(err.message || 'อัปโหลดโลโก้ด้านล่างไม่สำเร็จ')
    } finally {
      setUploadingFooterLogo(false)
      e.target.value = ''
    }
  }

  const handleResetTheme = () => {
    setUi((prev) => {
      const next = {
        ...prev,
        graphic_theme: DEFAULT_UI_CONFIG.graphic_theme,
        primary_color: DEFAULT_UI_CONFIG.primary_color,
        accent_color: DEFAULT_UI_CONFIG.accent_color,
        bg_color: DEFAULT_UI_CONFIG.bg_color,
        font_preset: DEFAULT_UI_CONFIG.font_preset,
        base_font_size: DEFAULT_UI_CONFIG.base_font_size,
        show_bg_pattern: DEFAULT_UI_CONFIG.show_bg_pattern,
      }
      applyThemeConfig({ ui_config: next })
      return next
    })
  }

  const handleCancel = () => {
    // คืนค่าธีมเดิมถ้ากดยกเลิก
    applyThemeConfig(settings)
    onClose()
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    try {
      const updated = await updateSettings({
        event_title: eventTitle.trim(),
        event_year_be: Number(eventYear) || 2569,
        target_count: Number(targetCount) || 7,
        google_drive_url: driveUrl.trim(),
        ui_config: {
          ...ui,
          form_schema: formSchema,
        },
      })
      applyThemeConfig(updated)
      onSaved(updated)
    } catch (err) {
      setError(err.message || 'บันทึกการตั้งค่าไม่สำเร็จ')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-navy-900/65 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
      <div className="w-full max-w-2xl max-h-[92vh] flex flex-col card-elegant shadow-2xl overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-navy-900 text-white border-b-4 border-gold-500">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-bold">
              ตั้งค่าระบบ ปรับแต่งข้อความ โลโก้ และธีมสี
            </h2>
            <p className="text-xs sm:text-sm text-gold-200">
              แก้ไขได้ทันทีโดยไม่ต้องแก้โค้ด (มีผลทันทีทั้งหน้าผู้เกษียณและหน้าแอดมิน)
            </p>
          </div>
          <button
            type="button"
            onClick={handleCancel}
            className="p-2 rounded-lg hover:bg-white/15 text-white"
            aria-label="ปิดหน้าต่าง"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-3 bg-cream-100 border-b border-gold-200">
          {[
            { id: 'general', label: 'ข้อความ & งาน', icon: FileText },
            { id: 'form', label: 'ฟอร์มคำถาม', icon: ClipboardList },
            { id: 'branding', label: 'โลโก้ & ติดต่อ', icon: ImageIcon },
            { id: 'theme', label: 'สีธีม & ฟอนต์', icon: Palette },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl font-display font-semibold text-sm sm:text-base transition-all ${
                tab === id
                  ? 'bg-navy-800 text-white shadow'
                  : 'bg-white text-navy-800 hover:bg-gold-50 border border-gold-200/70'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate">{label}</span>
            </button>
          ))}
        </div>

        {/* Scrollable Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
          {error && (
            <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-red-700 text-base">
              {error}
            </div>
          )}

          {/* TAB 1: ข้อมูลงาน & ข้อความ */}
          {tab === 'general' && (
            <div className="space-y-4">
              <div>
                <label className="label-senior">ชื่องานประจำปี</label>
                <input
                  type="text"
                  required
                  className="input-senior"
                  value={eventTitle}
                  onChange={(e) => setEventTitle(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label-senior">ปี พ.ศ. ของงาน</label>
                  <input
                    type="number"
                    required
                    className="input-senior"
                    value={eventYear}
                    onChange={(e) => setEventYear(e.target.value)}
                  />
                </div>
                <div>
                  <label className="label-senior">เป้าหมายผู้เกษียณ (คน)</label>
                  <input
                    type="number"
                    min={1}
                    max={500}
                    required
                    className="input-senior"
                    value={targetCount}
                    onChange={(e) => setTargetCount(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className="label-senior">
                  ลิงก์โฟลเดอร์ Google Drive หลัก (ค่าสำรองเมื่อไม่ได้ตั้งแยกคน)
                </label>
                <input
                  type="url"
                  className="input-senior text-base"
                  placeholder="https://drive.google.com/drive/folders/..."
                  value={driveUrl}
                  onChange={(e) => setDriveUrl(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-gold-200/70">
                <div>
                  <label className="label-senior">ชื่อระบบ (บรรทัดที่ 1)</label>
                  <input
                    type="text"
                    className="input-senior text-base"
                    value={ui.site_title}
                    onChange={(e) => updateUi('site_title', e.target.value)}
                  />
                </div>
                <div>
                  <label className="label-senior">ชื่อระบบ (บรรทัดที่ 2)</label>
                  <input
                    type="text"
                    className="input-senior text-base"
                    value={ui.site_subtitle}
                    onChange={(e) => updateUi('site_subtitle', e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className="label-senior">ข้อความแนะนำหน้าเข้าสู่ระบบ</label>
                <textarea
                  rows={2}
                  className="input-senior text-base"
                  value={ui.login_notice}
                  onChange={(e) => updateUi('login_notice', e.target.value)}
                />
              </div>

              <div>
                <label className="label-senior">ข้อความขอบคุณหลังผู้เกษียณส่งข้อมูล</label>
                <textarea
                  rows={3}
                  className="input-senior text-base"
                  value={ui.thankyou_message}
                  onChange={(e) => updateUi('thankyou_message', e.target.value)}
                />
              </div>
            </div>
          )}

          {/* TAB 2: จัดการฟอร์มคำถาม (Dynamic Form Builder) */}
          {tab === 'form' && (
            <FormBuilderPanel schema={formSchema} onChange={setFormSchema} />
          )}

          {/* TAB 3: โลโก้ & ผู้ดูแลระบบ */}
          {tab === 'branding' && (
            <div className="space-y-5">
              {/* โลโก้ด้านบน (หน่วยงานหลัก) */}
              <div className="rounded-2xl bg-cream-100 border border-gold-200 p-4 flex flex-col sm:flex-row items-center gap-4">
                <div className="w-24 h-24 rounded-full bg-white p-2 border-2 border-gold-400 shrink-0 shadow">
                  <img
                    src={ui.logo_url || '/logo-technic.png'}
                    alt="โลโก้ด้านบน"
                    className="w-full h-full object-contain rounded-full"
                  />
                </div>
                <div className="flex-1 space-y-2 text-center sm:text-left">
                  <p className="font-display font-bold text-navy-900 text-base">
                    โลโก้ด้านบน (แสดงหน้าแรก และแถบด้านบนของระบบ)
                  </p>
                  <div className="flex flex-wrap justify-center sm:justify-start gap-2">
                    <label className="btn-primary py-2 px-4 text-sm cursor-pointer">
                      <Upload className="w-4 h-4" />
                      {uploadingLogo ? 'กำลังอัปโหลด...' : 'เปลี่ยนโลโก้ด้านบน'}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleLogoUpload}
                        disabled={uploadingLogo}
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => updateUi('logo_url', '/logo-technic.png')}
                      className="btn-outline py-2 px-4 text-sm"
                    >
                      ใช้ค่าเริ่มต้น
                    </button>
                  </div>
                </div>
              </div>

              {/* โลโก้ด้านล่าง (Footer / แผนกผู้พัฒนา — แยกอิสระ) */}
              <div className="rounded-2xl bg-cream-100 border border-gold-200 p-4 flex flex-col sm:flex-row items-center gap-4">
                <div className="w-20 h-20 rounded-2xl bg-white p-2 border-2 border-gold-400 shrink-0 shadow flex items-center justify-center">
                  <img
                    src={ui.footer_logo_url || '/logo-ct-01.png'}
                    alt="โลโก้ด้านล่าง"
                    className="w-full h-full object-contain"
                  />
                </div>
                <div className="flex-1 space-y-2 text-center sm:text-left">
                  <p className="font-display font-bold text-navy-900 text-base">
                    โลโก้ด้านล่างส่วน Footer (แยกอิสระจากโลโก้ด้านบน)
                  </p>
                  <div className="flex flex-wrap justify-center sm:justify-start gap-2">
                    <label className="btn-primary py-2 px-4 text-sm cursor-pointer">
                      <Upload className="w-4 h-4" />
                      {uploadingFooterLogo ? 'กำลังอัปโหลด...' : 'เปลี่ยนโลโก้ด้านล่าง'}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleFooterLogoUpload}
                        disabled={uploadingFooterLogo}
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => updateUi('footer_logo_url', '/logo-ct-01.png')}
                      className="btn-outline py-2 px-4 text-sm"
                    >
                      ใช้ค่าเริ่มต้น (CT-01)
                    </button>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="label-senior">ป้ายชื่อใน Footer</label>
                  <input
                    type="text"
                    className="input-senior text-base"
                    value={ui.footer_badge}
                    onChange={(e) => updateUi('footer_badge', e.target.value)}
                  />
                </div>
                <div>
                  <label className="label-senior">ข้อความผู้พัฒนาใน Footer</label>
                  <input
                    type="text"
                    className="input-senior text-base"
                    value={ui.footer_developer}
                    onChange={(e) => updateUi('footer_developer', e.target.value)}
                  />
                </div>
              </div>

              {/* รายชื่อผู้ดูแลระบบใน Footer (เพิ่ม/ลบได้ไม่จำกัด) */}
              <div className="space-y-3 pt-2 border-t border-gold-200/70">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-display font-bold text-navy-900 text-base">
                    รายชื่อผู้ดูแลระบบที่แสดงด้านล่าง Footer ({(ui.footer_contacts || []).length} ท่าน)
                  </p>
                  <button
                    type="button"
                    onClick={addContact}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-navy-800 hover:bg-navy-700 text-white font-display font-semibold text-sm"
                  >
                    <Plus className="w-4 h-4" />
                    เพิ่มผู้ดูแลระบบ
                  </button>
                </div>

                {(ui.footer_contacts || []).map((c, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-gold-200 p-3.5 space-y-2.5 bg-cream-50/70"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-display font-semibold text-navy-800 text-sm">
                        ผู้ติดต่อท่านที่ {idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeContact(idx)}
                        className="inline-flex items-center gap-1 text-xs text-red-600 hover:text-red-800 font-semibold"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        ลบ
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      <input
                        type="text"
                        className="input-senior py-2 text-base"
                        placeholder="ชื่อ-นามสกุล"
                        value={c.name || ''}
                        onChange={(e) => updateContact(idx, 'name', e.target.value)}
                      />
                      <input
                        type="text"
                        className="input-senior py-2 text-base"
                        placeholder="ตำแหน่ง เช่น ผู้ดูแลระบบ"
                        value={c.role || ''}
                        onChange={(e) => updateContact(idx, 'role', e.target.value)}
                      />
                      <input
                        type="text"
                        className="input-senior py-2 text-base"
                        placeholder="เบอร์โทรศัพท์"
                        value={c.phone || ''}
                        onChange={(e) => updateContact(idx, 'phone', e.target.value)}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: สีธีม, ฟอนต์ & ขนาดตัวอักษร */}
          {tab === 'theme' && (
            <div className="space-y-5">
              <div>
                <label className="label-senior">
                  ธีมกราฟิกและดอกไม้ประจำปี (เปลี่ยนครบทั้งสีธีม + ลายพื้นหลัง + ดอกไม้ไหวด้านล่าง)
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {GRAPHIC_THEMES.map((p) => {
                    const selected = (ui.graphic_theme || 'banchiang') === p.id
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => applyGraphicTheme(p)}
                        className={`flex items-start gap-3 p-3.5 rounded-xl border-2 text-left transition-all ${
                          selected
                            ? 'border-gold-500 bg-gold-50/80 ring-2 ring-gold-200'
                            : 'border-cream-200 hover:border-gold-400 bg-white'
                        }`}
                      >
                        <div className="flex flex-col gap-1 shrink-0 pt-0.5">
                          <div className="flex items-center gap-1">
                            {p.swatch.map((hex, sIdx) => (
                              <span
                                key={sIdx}
                                className="w-5 h-5 rounded-full border border-slate-200"
                                style={{ backgroundColor: hex }}
                              />
                            ))}
                          </div>
                        </div>
                        <div className="min-w-0">
                          <p className="font-display text-sm font-bold text-navy-900 leading-snug">
                            {p.name}
                          </p>
                          <p className="text-xs text-slate-600 mt-0.5">{p.desc}</p>
                        </div>
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="rounded-xl border border-gold-200 p-3 bg-white">
                  <label className="block font-display text-sm font-semibold text-navy-800 mb-2">
                    สีหลัก (Primary)
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      className="w-10 h-10 rounded cursor-pointer border-0"
                      value={ui.primary_color}
                      onChange={(e) => updateUi('primary_color', e.target.value)}
                    />
                    <span className="font-mono text-xs text-slate-600">{ui.primary_color}</span>
                  </div>
                </div>

                <div className="rounded-xl border border-gold-200 p-3 bg-white">
                  <label className="block font-display text-sm font-semibold text-navy-800 mb-2">
                    สีเน้น (Accent)
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      className="w-10 h-10 rounded cursor-pointer border-0"
                      value={ui.accent_color}
                      onChange={(e) => updateUi('accent_color', e.target.value)}
                    />
                    <span className="font-mono text-xs text-slate-600">{ui.accent_color}</span>
                  </div>
                </div>

                <div className="rounded-xl border border-gold-200 p-3 bg-white">
                  <label className="block font-display text-sm font-semibold text-navy-800 mb-2">
                    สีพื้นหลัง
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      className="w-10 h-10 rounded cursor-pointer border-0"
                      value={ui.bg_color}
                      onChange={(e) => updateUi('bg_color', e.target.value)}
                    />
                    <span className="font-mono text-xs text-slate-600">{ui.bg_color}</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="label-senior">ฟอนต์ภาษาไทยทั้งระบบ</label>
                  <select
                    className="input-senior text-base"
                    value={ui.font_preset}
                    onChange={(e) => updateUi('font_preset', e.target.value)}
                  >
                    {FONT_PRESETS.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="label-senior">ขนาดตัวอักษรพื้นฐาน</label>
                  <select
                    className="input-senior text-base"
                    value={ui.base_font_size}
                    onChange={(e) => updateUi('base_font_size', Number(e.target.value))}
                  >
                    <option value={16}>16px (มาตรฐาน)</option>
                    <option value={18}>18px (อ่านสบาย — แนะนำสำหรับผู้สูงอายุ)</option>
                    <option value={20}>20px (ตัวอักษรใหญ่พิเศษ)</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-between rounded-xl border border-gold-200 bg-cream-50 p-4">
                <div>
                  <p className="font-display font-semibold text-navy-900 text-base">
                    แสดงลวดลายพื้นหลัง (ลายก้นหอยบ้านเชียง &amp; ลายขิด)
                  </p>
                  <p className="text-sm text-slate-600">
                    เปิดไว้เพื่อความสวยงามอบอุ่น หรือปิดเพื่อให้พื้นหลังเรียบสนิท
                  </p>
                </div>
                <input
                  type="checkbox"
                  className="w-6 h-6 accent-navy-800 cursor-pointer"
                  checked={Boolean(ui.show_bg_pattern)}
                  onChange={(e) => updateUi('show_bg_pattern', e.target.checked)}
                />
              </div>

              <div className="text-right">
                <button
                  type="button"
                  onClick={handleResetTheme}
                  className="inline-flex items-center gap-1.5 text-sm text-slate-600 hover:text-navy-900 underline"
                >
                  <RotateCcw className="w-4 h-4" />
                  คืนค่าสีธีมและฟอนต์เป็นค่าเริ่มต้น
                </button>
              </div>
            </div>
          )}

          {/* Footer Action Buttons */}
          <div className="flex justify-end gap-3 pt-4 border-t border-gold-200">
            <button
              type="button"
              onClick={handleCancel}
              className="btn-outline py-2.5 px-5 text-base"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              disabled={saving || uploadingLogo || uploadingFooterLogo}
              className="btn-primary py-2.5 px-6 text-base"
            >
              <Save className="w-5 h-5" />
              {saving ? 'กำลังบันทึก...' : 'บันทึกการตั้งค่าทั้งหมด'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
