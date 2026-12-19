import React, { useEffect, useMemo, useRef, useState } from 'react'
import {
  Briefcase,
  Camera,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Edit3,
  ExternalLink,
  FolderUp,
  Heart,
  Image as ImageIcon,
  LogOut,
  Save,
  Sparkles,
  Trash2,
  Upload,
  User,
} from 'lucide-react'
import ThaiBirthDatePicker from './ThaiBirthDatePicker'
import AppFooter from './AppFooter'
import IsanBackgroundPattern from './IsanBackgroundPattern'
import { mergeUiConfig } from '../lib/themeConfig'
import { getFormSchema } from '../lib/formSchema'
import { sanitizeExternalUrl } from '../lib/supabase'
import {
  deleteRetireePhoto,
  saveRetireeProfile,
  uploadRetireePhoto,
} from '../lib/dataService'
import {
  calculateYearsOfService,
  formatThaiDate,
  getCurrentYearBE,
} from '../lib/thaiDate'

const PREFIX_OPTIONS = ['นาย', 'นาง', 'นางสาว', 'ดร.', 'ผศ.', 'รศ.', 'ศ.', 'ว่าที่ ร.ต.']
const STEP_ICON_MAP = {
  step1: User,
  step2: Briefcase,
  step3: Heart,
  photos: Camera,
}

export default function RetireeForm({
  retiree: initialRetiree,
  settings,
  onLogout,
  onUpdated,
}) {
  const ui = mergeUiConfig(settings)
  const schema = useMemo(() => getFormSchema(settings), [settings])

  // สร้างรายการขั้นตอนที่เปิดใช้งานจริงจาก Form Builder
  const activeSteps = useMemo(() => {
    const list = schema.steps
      .filter((s) => s.enabled !== false)
      .map((s) => ({ ...s, kind: 'fields' }))
    if (schema.photos?.enabled !== false) {
      list.push({
        id: 'photos',
        title: schema.photos.title || 'อัปโหลดรูปภาพ',
        short: schema.photos.short || 'รูปภาพ',
        kind: 'photos',
      })
    }
    return list
  }, [schema])

  const maxMemoryPhotos = schema.photos?.max_memory_photos || 10

  const [form, setForm] = useState(() => ({
    prefix: initialRetiree.prefix || '',
    full_name_th: initialRetiree.full_name_th || '',
    full_name_en: initialRetiree.full_name_en || '',
    nickname: initialRetiree.nickname || '',
    birth_date: initialRetiree.birth_date || '',
    phone: initialRetiree.phone || '',
    line_id: initialRetiree.line_id || '',
    education: initialRetiree.education || '',
    current_position: initialRetiree.current_position || '',
    department: initialRetiree.department || '',
    start_year_be: initialRetiree.start_year_be || '',
    work_history: initialRetiree.work_history || '',
    proudest_achievement: initialRetiree.proudest_achievement || '',
    work_motto: initialRetiree.work_motto || '',
    farewell_message: initialRetiree.farewell_message || '',
    portrait_photo: initialRetiree.portrait_photo || null,
    memory_photos: Array.isArray(initialRetiree.memory_photos)
      ? initialRetiree.memory_photos
      : [],
    custom_answers:
      initialRetiree.custom_answers && typeof initialRetiree.custom_answers === 'object'
        ? initialRetiree.custom_answers
        : {},
  }))

  const draftKey = `retire_draft_v2_${initialRetiree.id}`
  const stepScrollsRef = useRef({})
  const restoredOnceRef = useRef(false)

  // view: 'step' | 'review' | 'thankyou'
  const [view, setView] = useState(
    initialRetiree.status === 'submitted' ? 'thankyou' : 'step'
  )
  const [stepIndex, setStepIndex] = useState(0)
  const [pdpaAccepted, setPdpaAccepted] = useState(
    Boolean(initialRetiree.custom_answers?._pdpa_accepted) ||
      initialRetiree.status === 'submitted'
  )
  const [saving, setSaving] = useState(false)
  const [uploadingPortrait, setUploadingPortrait] = useState(false)
  const [uploadingMemories, setUploadingMemories] = useState(false)
  const [saveMessage, setSaveMessage] = useState('')
  const [draftSavedAt, setDraftSavedAt] = useState('')
  const [errorMessage, setErrorMessage] = useState('')

  const safeDriveUrl = sanitizeExternalUrl(
    initialRetiree.drive_folder_url || settings?.google_drive_url
  )
  const refYearBE = settings?.event_year_be || getCurrentYearBE()
  const computedYears = calculateYearsOfService(form.start_year_be, refYearBE)

  // กู้คืนข้อมูลที่กรอกค้างไว้ + ขั้นตอนล่าสุด + ตำแหน่ง Scroll ล่าสุดจาก localStorage (เหมือน Shopee/Lazada)
  useEffect(() => {
    if (restoredOnceRef.current) return
    restoredOnceRef.current = true
    try {
      const savedDraft = localStorage.getItem(draftKey)
      if (savedDraft && initialRetiree.status !== 'submitted') {
        const parsed = JSON.parse(savedDraft)
        if (parsed.form) {
          setForm((prev) => ({
            ...prev,
            ...parsed.form,
            custom_answers: {
              ...prev.custom_answers,
              ...(parsed.form.custom_answers || {}),
            },
            portrait_photo: prev.portrait_photo || parsed.form.portrait_photo,
          }))
        }
        if (parsed.stepScrolls && typeof parsed.stepScrolls === 'object') {
          stepScrollsRef.current = parsed.stepScrolls
        }
        if (parsed.view === 'review') {
          setView('review')
        } else if (
          typeof parsed.stepIndex === 'number' &&
          parsed.stepIndex >= 0 &&
          parsed.stepIndex < activeSteps.length
        ) {
          setStepIndex(parsed.stepIndex)
          const stepId = activeSteps[parsed.stepIndex]?.id
          const savedY = stepId ? stepScrollsRef.current[stepId] : 0
          if (savedY > 60) {
            setTimeout(() => {
              window.scrollTo({ top: savedY, behavior: 'smooth' })
            }, 150)
          }
        }
        setSaveMessage('กู้คืนข้อมูลและตำแหน่งที่ท่านกรอกค้างไว้เรียบร้อยแล้ว')
        setTimeout(() => setSaveMessage(''), 4000)
      }
    } catch {
      // ignore
    }
  }, [draftKey, initialRetiree.status, activeSteps])

  // บันทึกข้อมูล Draft + ขั้นตอนปัจจุบัน + ตำแหน่ง Scroll ลง localStorage อัตโนมัติทุกครั้งที่แก้ไข
  useEffect(() => {
    if (view === 'thankyou') return
    try {
      localStorage.setItem(
        draftKey,
        JSON.stringify({
          form,
          stepIndex,
          view,
          stepScrolls: stepScrollsRef.current,
          updatedAt: Date.now(),
        })
      )
      const now = new Date()
      setDraftSavedAt(
        `${String(now.getHours()).padStart(2, '0')}:${String(
          now.getMinutes()
        ).padStart(2, '0')} น.`
      )
    } catch {
      // ignore quota
    }
  }, [draftKey, form, stepIndex, view])

  // จำตำแหน่ง Scroll ของขั้นตอนที่กำลังดูอยู่แบบ Real-time
  useEffect(() => {
    if (view !== 'step') return
    const activeId = activeSteps[stepIndex]?.id
    if (!activeId) return

    const onScroll = () => {
      stepScrollsRef.current[activeId] = window.scrollY
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [view, stepIndex, activeSteps])

  const getFieldValue = (field) => {
    if (field.builtin) return form[field.key] ?? ''
    return form.custom_answers?.[field.id] ?? ''
  }

  const setFieldValue = (field, value) => {
    setErrorMessage('')
    if (field.builtin) {
      setForm((prev) => ({ ...prev, [field.key]: value }))
    } else {
      setForm((prev) => ({
        ...prev,
        custom_answers: {
          ...(prev.custom_answers || {}),
          [field.id]: value,
        },
      }))
    }
  }

  const persistProgress = async (nextStatus = 'in_progress') => {
    setSaving(true)
    setErrorMessage('')
    try {
      const payload = {
        ...form,
        start_year_be: form.start_year_be ? Number(form.start_year_be) : null,
        years_of_service: computedYears,
        status:
          nextStatus === 'submitted'
            ? 'submitted'
            : initialRetiree.status === 'submitted'
            ? 'submitted'
            : 'in_progress',
        ...(nextStatus === 'submitted'
          ? { submitted_at: new Date().toISOString() }
          : {}),
      }
      const updated = await saveRetireeProfile(initialRetiree.id, payload)
      onUpdated?.(updated)
      setSaveMessage('บันทึกข้อมูลเรียบร้อยแล้ว')
      setTimeout(() => setSaveMessage(''), 3000)
      if (nextStatus === 'submitted') {
        localStorage.removeItem(draftKey)
      }
      return true
    } catch (err) {
      setErrorMessage(err.message || 'บันทึกข้อมูลไม่สำเร็จ กรุณาลองใหม่อีกครั้ง')
      return false
    } finally {
      setSaving(false)
    }
  }

  const currentStep = activeSteps[stepIndex] || activeSteps[0]

  const validateCurrentStep = () => {
    if (!currentStep || currentStep.kind !== 'fields') return true
    const missing = (currentStep.fields || [])
      .filter((f) => f.enabled !== false && f.required)
      .filter((f) => !String(getFieldValue(f) || '').trim())
    if (missing.length > 0) {
      setErrorMessage(
        `กรุณากรอกข้อมูลที่จำเป็นให้ครบถ้วน: ${missing.map((m) => m.label).join(', ')}`
      )
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return false
    }
    return true
  }

  const jumpToStep = (targetIndex, restoreScroll = false) => {
    // บันทึกตำแหน่งปัจจุบันของขั้นตอนเดิมก่อนย้าย
    if (view === 'step' && currentStep?.id) {
      stepScrollsRef.current[currentStep.id] = window.scrollY
    }
    setErrorMessage('')
    setView('step')
    setStepIndex(targetIndex)
    const targetId = activeSteps[targetIndex]?.id
    const savedY = restoreScroll && targetId ? stepScrollsRef.current[targetId] || 0 : 0
    setTimeout(() => {
      window.scrollTo({ top: savedY, behavior: 'smooth' })
    }, 60)
  }

  const handleNext = async () => {
    if (!validateCurrentStep()) return
    if (currentStep?.id) {
      stepScrollsRef.current[currentStep.id] = window.scrollY
    }
    const ok = await persistProgress('in_progress')
    if (!ok) return
    if (stepIndex < activeSteps.length - 1) {
      // ไปขั้นตอนถัดไป -> เริ่มที่ด้านบนสุดของหน้านั้นเสมอ
      setStepIndex((i) => i + 1)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } else {
      setView('review')
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  const handlePrev = () => {
    setErrorMessage('')
    if (view === 'review') {
      const lastIdx = Math.max(0, activeSteps.length - 1)
      jumpToStep(lastIdx, true)
    } else if (stepIndex > 0) {
      // ย้อนกลับไปขั้นตอนก่อนหน้า -> กลับไปยังตำแหน่ง Scroll ล่าสุดของขั้นตอนนั้น
      jumpToStep(stepIndex - 1, true)
    }
  }

  const handleFinalSubmit = async () => {
    if (!pdpaAccepted) {
      setErrorMessage(
        'กรุณาติ๊กช่องยินยอมให้เก็บและใช้ข้อมูลเพื่อการจัดทำวิดีโองานเกษียณอายุ (PDPA) ก่อนกดยืนยันส่งครับ'
      )
      return
    }
    // บันทึกหลักฐานการยินยอม PDPA พร้อมวันเวลาลงใน custom_answers
    const nextForm = {
      ...form,
      custom_answers: {
        ...(form.custom_answers || {}),
        _pdpa_accepted: true,
        _pdpa_accepted_at: new Date().toISOString(),
      },
    }
    setForm(nextForm)
    setSaving(true)
    setErrorMessage('')
    try {
      const payload = {
        ...nextForm,
        start_year_be: nextForm.start_year_be ? Number(nextForm.start_year_be) : null,
        years_of_service: computedYears,
        status: 'submitted',
        submitted_at: new Date().toISOString(),
      }
      const updated = await saveRetireeProfile(initialRetiree.id, payload)
      onUpdated?.(updated)
      localStorage.removeItem(draftKey)
      setView('thankyou')
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (err) {
      setErrorMessage(err.message || 'ส่งข้อมูลไม่สำเร็จ กรุณาลองใหม่อีกครั้ง')
    } finally {
      setSaving(false)
    }
  }

  // อัปโหลดรูปหน้าตรง (1 รูป)
  const handlePortraitChange = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploadingPortrait(true)
    setErrorMessage('')
    try {
      if (form.portrait_photo?.path) {
        await deleteRetireePhoto(form.portrait_photo.path)
      }
      const uploaded = await uploadRetireePhoto(
        initialRetiree.user_id,
        file,
        'portrait'
      )
      setForm((prev) => ({ ...prev, portrait_photo: uploaded }))
      await saveRetireeProfile(initialRetiree.id, {
        portrait_photo: uploaded,
        status: initialRetiree.status === 'submitted' ? 'submitted' : 'in_progress',
      })
      setSaveMessage('อัปโหลดรูปหน้าตรงเรียบร้อยแล้ว')
      setTimeout(() => setSaveMessage(''), 3000)
    } catch (err) {
      setErrorMessage(err.message || 'อัปโหลดรูปหน้าตรงไม่สำเร็จ')
    } finally {
      setUploadingPortrait(false)
      e.target.value = ''
    }
  }

  const handleRemovePortrait = async () => {
    if (!form.portrait_photo) return
    try {
      await deleteRetireePhoto(form.portrait_photo.path)
      setForm((prev) => ({ ...prev, portrait_photo: null }))
      await saveRetireeProfile(initialRetiree.id, { portrait_photo: null })
    } catch (err) {
      setErrorMessage(err.message)
    }
  }

  // อัปโหลดรูปความทรงจำ (ตามจำนวนสูงสุดที่แอดมินตั้งไว้)
  const handleMemoriesChange = async (e) => {
    const files = Array.from(e.target.files || [])
    if (files.length === 0) return

    const remaining = maxMemoryPhotos - form.memory_photos.length
    if (remaining <= 0) {
      setErrorMessage(`อัปโหลดรูปความทรงจำครบสูงสุด ${maxMemoryPhotos} รูปแล้วครับ`)
      e.target.value = ''
      return
    }

    const toUpload = files.slice(0, remaining)
    setUploadingMemories(true)
    setErrorMessage('')
    try {
      const uploadedList = []
      for (const file of toUpload) {
        const uploaded = await uploadRetireePhoto(
          initialRetiree.user_id,
          file,
          'memory'
        )
        uploadedList.push(uploaded)
      }
      const updatedMemories = [...form.memory_photos, ...uploadedList]
      setForm((prev) => ({ ...prev, memory_photos: updatedMemories }))
      await saveRetireeProfile(initialRetiree.id, {
        memory_photos: updatedMemories,
        status: initialRetiree.status === 'submitted' ? 'submitted' : 'in_progress',
      })
      setSaveMessage(`อัปโหลดรูปความทรงจำเพิ่ม ${uploadedList.length} รูปเรียบร้อยแล้ว`)
      setTimeout(() => setSaveMessage(''), 3000)
    } catch (err) {
      setErrorMessage(err.message || 'อัปโหลดรูปความทรงจำไม่สำเร็จ')
    } finally {
      setUploadingMemories(false)
      e.target.value = ''
    }
  }

  const handleCaptionChange = (photoId, caption) => {
    setForm((prev) => ({
      ...prev,
      memory_photos: prev.memory_photos.map((p) =>
        p.id === photoId ? { ...p, caption } : p
      ),
    }))
  }

  const handleRemoveMemory = async (photo) => {
    try {
      await deleteRetireePhoto(photo.path)
      const next = form.memory_photos.filter((p) => p.id !== photo.id)
      setForm((prev) => ({ ...prev, memory_photos: next }))
      await saveRetireeProfile(initialRetiree.id, { memory_photos: next })
    } catch (err) {
      setErrorMessage(err.message)
    }
  }

  // เรนเดอร์แต่ละฟิลด์แบบ Dynamic
  const renderField = (field) => {
    const val = getFieldValue(field)

    if (field.type === 'prefix_select') {
      return (
        <div key={field.id}>
          <label className="label-senior" htmlFor={field.id}>
            {field.label} {field.required && <span className="text-red-600">*</span>}
          </label>
          {field.helper && <p className="helper-senior">{field.helper}</p>}
          <select
            id={field.id}
            className="input-senior"
            value={PREFIX_OPTIONS.includes(val) ? val : ''}
            onChange={(e) => setFieldValue(field, e.target.value)}
          >
            <option value="">-- เลือก --</option>
            {PREFIX_OPTIONS.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>
      )
    }

    if (field.type === 'thai_date') {
      return (
        <div key={field.id}>
          <label className="label-senior">
            {field.label} {field.required && <span className="text-red-600">*</span>}
          </label>
          {field.helper && <p className="helper-senior">{field.helper}</p>}
          <ThaiBirthDatePicker
            value={val}
            onChange={(v) => setFieldValue(field, v)}
          />
        </div>
      )
    }

    if (field.type === 'service_year') {
      return (
        <div key={field.id} className="rounded-2xl bg-gold-50 border-2 border-gold-200 p-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 items-center">
            <div>
              <label className="label-senior" htmlFor={field.id}>
                {field.label} {field.required && <span className="text-red-600">*</span>}
              </label>
              {field.helper && <p className="helper-senior">{field.helper}</p>}
              <input
                id={field.id}
                type="number"
                inputMode="numeric"
                min="2490"
                max={refYearBE}
                className="input-senior text-xl font-bold tracking-wider"
                placeholder={field.placeholder || 'เช่น 2534'}
                value={val}
                onChange={(e) => setFieldValue(field, e.target.value)}
              />
            </div>

            <div className="rounded-xl bg-white border border-gold-200 p-5 text-center shadow-sm">
              <p className="text-base text-slate-600 font-display">
                อายุงานรวมถึงปี พ.ศ. {refYearBE}
              </p>
              {computedYears !== null ? (
                <p className="font-display text-4xl font-bold text-navy-900 mt-1">
                  {computedYears} <span className="text-2xl text-gold-600">ปี</span>
                </p>
              ) : (
                <p className="font-display text-xl text-slate-400 mt-2">
                  กรอกปี พ.ศ. เพื่อคำนวณ
                </p>
              )}
            </div>
          </div>
        </div>
      )
    }

    if (field.type === 'textarea') {
      return (
        <div key={field.id}>
          <label className="label-senior" htmlFor={field.id}>
            {field.label} {field.required && <span className="text-red-600">*</span>}
          </label>
          {field.helper && <p className="helper-senior">{field.helper}</p>}
          <textarea
            id={field.id}
            rows={field.rows || 5}
            className="input-senior leading-relaxed"
            placeholder={field.placeholder || ''}
            value={val}
            onChange={(e) => setFieldValue(field, e.target.value)}
          />
        </div>
      )
    }

    if (field.type === 'select') {
      return (
        <div key={field.id}>
          <label className="label-senior" htmlFor={field.id}>
            {field.label} {field.required && <span className="text-red-600">*</span>}
          </label>
          {field.helper && <p className="helper-senior">{field.helper}</p>}
          <select
            id={field.id}
            className="input-senior"
            value={val}
            onChange={(e) => setFieldValue(field, e.target.value)}
          >
            <option value="">-- กรุณาเลือก --</option>
            {(field.options || []).map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>
      )
    }

    return (
      <div key={field.id}>
        <label className="label-senior" htmlFor={field.id}>
          {field.label} {field.required && <span className="text-red-600">*</span>}
        </label>
        {field.helper && <p className="helper-senior">{field.helper}</p>}
        <input
          id={field.id}
          type={field.type === 'number' ? 'number' : field.type === 'tel' ? 'tel' : 'text'}
          className="input-senior"
          placeholder={field.placeholder || ''}
          value={val}
          onChange={(e) => setFieldValue(field, e.target.value)}
        />
      </div>
    )
  }

  // =========================================================================
  // THANK YOU SCREEN
  // =========================================================================
  if (view === 'thankyou') {
    return (
      <div
        className="relative min-h-screen flex flex-col"
        style={{ backgroundColor: 'var(--theme-bg)' }}
      >
        {ui.show_bg_pattern && <IsanBackgroundPattern theme={ui.graphic_theme} />}
        <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 py-12">
          <div className="w-full max-w-2xl card-elegant p-8 sm:p-12 text-center shadow-xl border-2 border-gold-200">
            <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-gold-100 text-gold-600 mb-6 ring-8 ring-gold-50">
              <CheckCircle2 className="w-14 h-14" />
            </div>
            <p className="font-display text-gold-600 font-semibold text-lg mb-2">
              ได้รับข้อมูลของท่านเรียบร้อยแล้ว
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-navy-900 mb-4 leading-snug">
              ขอบพระคุณอย่างสูงครับ/ค่ะ
              <br />
              {form.prefix}
              {form.full_name_th || initialRetiree.display_label}
            </h1>
            <p className="text-xl text-slate-700 leading-relaxed mb-8">
              {ui.thankyou_message}
            </p>

            {schema.photos?.enabled !== false && (
              <div className="rounded-2xl bg-cream-100 border border-gold-200 p-5 mb-8 text-left space-y-2 text-lg">
                {schema.photos?.show_portrait !== false && (
                  <div className="flex justify-between">
                    <span className="text-slate-600">รูปหน้าตรงทางการ/กึ่งทางการ:</span>
                    <span className="font-semibold text-navy-900">
                      {form.portrait_photo ? 'อัปโหลดแล้ว (1/1 รูป)' : 'ยังไม่ได้อัปโหลด'}
                    </span>
                  </div>
                )}
                {schema.photos?.show_drive_card !== false && safeDriveUrl && (
                    <div className="flex justify-between">
                      <span className="text-slate-600">รูปภาพความทรงจำ:</span>
                      <span className="font-semibold text-navy-900">
                        อัปโหลดผ่านโฟลเดอร์ Google Drive
                      </span>
                    </div>
                  )}
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                type="button"
                onClick={() => {
                  setView('step')
                  setStepIndex(0)
                }}
                className="btn-outline px-8"
              >
                <Edit3 className="w-5 h-5" />
                กลับไปดูหรือแก้ไขข้อมูลเพิ่มเติม
              </button>
              <button type="button" onClick={onLogout} className="btn-primary px-8">
                <LogOut className="w-5 h-5" />
                ออกจากระบบ
              </button>
            </div>
          </div>
        </div>
        <AppFooter settings={settings} />
      </div>
    )
  }

  return (
    <div
      className="relative min-h-screen flex flex-col"
      style={{ backgroundColor: 'var(--theme-bg)' }}
    >
      {ui.show_bg_pattern && <IsanBackgroundPattern theme={ui.graphic_theme} />}

      {/* Sticky Top Navigation Bar */}
      <header className="theme-header sticky top-0 z-30 backdrop-blur-md text-white shadow-md">
        <div className="max-w-4xl mx-auto px-3 sm:px-4 py-3 sm:py-4 flex flex-wrap items-center justify-between gap-2.5">
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="flex items-center gap-2.5 sm:gap-3 text-left group"
            title="แตะเพื่อกลับขึ้นด้านบนสุด"
          >
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-white p-1 border-2 border-gold-400 flex items-center justify-center shrink-0 shadow group-hover:scale-105 transition-transform">
              <img
                src={ui.logo_url || '/logo-technic.png'}
                alt="ตราสัญลักษณ์หน่วยงาน"
                className="w-full h-full object-contain rounded-full"
              />
            </div>
            <div>
              <h1 className="font-display text-base sm:text-xl font-bold leading-tight">
                {ui.site_title}
              </h1>
              <p className="text-xs sm:text-base text-gold-200 line-clamp-1">
                สวัสดีครับ/ค่ะ {form.full_name_th || initialRetiree.display_label}
              </p>
            </div>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => persistProgress('in_progress')}
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-base font-medium transition-colors"
            >
              <Save className="w-4 h-4 text-gold-300" />
              {saving ? 'กำลังบันทึก...' : 'บันทึกร่าง'}
            </button>
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-base font-medium transition-colors"
            >
              <LogOut className="w-4 h-4" />
              ออก
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10 flex-1 w-full max-w-4xl mx-auto px-4 pt-6 pb-14">
        {/* Dynamic Progress Stepper */}
        <div className="card-elegant p-4 sm:p-6 mb-6">
          <div className="flex items-center justify-between relative">
            <div className="hidden sm:block absolute left-10 right-10 top-6 h-1 bg-cream-200 -z-0" />
            {activeSteps.map((s, idx) => {
              const Icon = STEP_ICON_MAP[s.id] || User
              const isActive = view === 'step' && stepIndex === idx
              const isDone = view === 'review' || stepIndex > idx
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    // ถ้าย้อนกลับไปขั้นก่อนหน้า ให้จำตำแหน่งล่าสุด; ถ้ากดไปขั้นถัดไป ให้เริ่มด้านบนสุด
                    const goingBack = view === 'review' || idx < stepIndex
                    jumpToStep(idx, goingBack)
                  }}
                  className="relative z-10 flex flex-col items-center gap-2 flex-1 group"
                >
                  <div
                    className={`w-12 h-12 rounded-full flex items-center justify-center font-display font-bold text-lg border-2 transition-all ${
                      isActive
                        ? 'bg-navy-800 text-white border-gold-500 ring-4 ring-gold-100 scale-105'
                        : isDone
                        ? 'bg-gold-500 text-white border-gold-500'
                        : 'bg-white text-slate-400 border-slate-300 group-hover:border-navy-600'
                    }`}
                  >
                    {isDone ? (
                      <CheckCircle2 className="w-6 h-6" />
                    ) : (
                      <Icon className="w-5 h-5" />
                    )}
                  </div>
                  <span
                    className={`font-display text-xs sm:text-base text-center leading-tight ${
                      isActive
                        ? 'font-bold text-navy-900'
                        : isDone
                        ? 'font-semibold text-gold-600'
                        : 'text-slate-500'
                    }`}
                  >
                    <span className="hidden sm:inline">
                      ขั้นที่ {idx + 1}: {s.title}
                    </span>
                    <span className="sm:hidden">
                      {idx + 1}. {s.short}
                    </span>
                  </span>
                </button>
              )
            })}
          </div>
          {view === 'review' && (
            <div className="mt-4 text-center rounded-xl bg-gold-50 border border-gold-200 py-2 px-4 font-display font-semibold text-navy-900">
              ขั้นตอนสุดท้าย: ตรวจสอบความถูกต้องของข้อมูลทั้งหมดก่อนกดยืนยันส่ง
            </div>
          )}
          {draftSavedAt && view !== 'review' && (
            <div className="mt-3 flex items-center justify-center gap-1.5 text-xs sm:text-sm text-emerald-700 font-medium">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>
                ระบบบันทึกข้อมูลอัตโนมัติลงเครื่องไว้แล้ว ({draftSavedAt}) — หากมีสายเข้าหรือเผลอปิดหน้าจอ ข้อมูลจะไม่หายครับ
              </span>
            </div>
          )}
        </div>

        {/* Status Messages */}
        {saveMessage && (
          <div className="mb-5 rounded-xl bg-emerald-50 border-2 border-emerald-200 px-5 py-3.5 text-emerald-800 font-medium flex items-center gap-2">
            <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
            {saveMessage}
          </div>
        )}
        {errorMessage && (
          <div className="mb-5 rounded-xl bg-red-50 border-2 border-red-200 px-5 py-3.5 text-red-700 font-medium">
            {errorMessage}
          </div>
        )}

        {/* ===================================================================
            DYNAMIC FIELD STEPS (Steps 1..N)
        =================================================================== */}
        {view === 'step' && currentStep?.kind === 'fields' && (
          <section className="card-elegant p-6 sm:p-8 space-y-6">
            <div className="border-b border-gold-200 pb-4">
              <span className="inline-block px-3 py-1 rounded-full bg-gold-100 text-gold-600 font-display font-semibold text-sm mb-2">
                ขั้นตอนที่ {stepIndex + 1} จาก {activeSteps.length}
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-navy-900">
                {currentStep.title}
              </h2>
              {currentStep.description && (
                <p className="text-lg text-slate-600 mt-1">
                  {currentStep.description}
                </p>
              )}
              {stepIndex === 0 && (
                <p className="mt-2 inline-block rounded-lg bg-gold-50 border border-gold-200 px-3.5 py-1.5 text-base text-navy-800">
                  * ช่องที่มีเครื่องหมายดอกจันสีแดงคือข้อมูลที่จำเป็น ส่วนช่องอื่นหากยังไม่มีข้อมูล สามารถเว้นว่างไว้หรือกลับมาเติมภายหลังได้ครับ
                </p>
              )}
            </div>

            <div className="space-y-6">
              {(currentStep.fields || [])
                .filter((f) => f.enabled !== false)
                .map((field) => renderField(field))}
              {/* กล่องยินยอม PDPA ก่อนกดยืนยันส่งข้อมูล */}
              <div className="mt-6 rounded-2xl border-2 border-navy-200 bg-navy-50/70 p-5">
                <label className="flex items-start gap-3.5 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={pdpaAccepted}
                    onChange={(e) => {
                      setPdpaAccepted(e.target.checked)
                      setErrorMessage('')
                    }}
                    className="w-6 h-6 mt-1 accent-navy-800 rounded cursor-pointer shrink-0"
                  />
                  <div className="text-base sm:text-lg text-navy-900 leading-relaxed">
                    <span className="font-display font-bold block mb-1">
                      การยินยอมให้เก็บรวบรวมและใช้ข้อมูลส่วนบุคคล (PDPA) <span className="text-red-600">*</span>
                    </span>
                    ข้าพเจ้ายินยอมให้ผู้ดูแลระบบและทีมงานจัดทำวิดีโองานเกษียณอายุ
                    เก็บรวบรวม ใช้ และเผยแพร่ข้อมูลประวัติ ข้อความ และภาพถ่ายที่ส่งในระบบนี้
                    เพื่อการจัดทำวิดีโอมุทิตาจิตและสื่อเชิดชูเกียรติในงานเกษียณอายุเท่านั้น
                    โดยรับทราบว่าข้อมูลจะถูกลบออกจากระบบเมื่อเสร็จสิ้นการจัดงานประจำปี
                  </div>
                </label>
              </div>
            </div>
          </section>
        )}

        {/* ===================================================================
            PHOTOS STEP
        =================================================================== */}
        {view === 'step' && currentStep?.kind === 'photos' && (
          <section className="space-y-6">
            {/* รูปหน้าตรง */}
            {schema.photos?.show_portrait !== false && (
              <div className="card-elegant p-6 sm:p-8 space-y-5">
                <div className="border-b border-gold-200 pb-4">
                  <span className="inline-block px-3 py-1 rounded-full bg-gold-100 text-gold-600 font-display font-semibold text-sm mb-2">
                    ขั้นตอนที่ {stepIndex + 1} จาก {activeSteps.length} • ส่วนที่ 1
                  </span>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-navy-900">
                    รูปภาพหน้าตรงทางการ / กึ่งทางการ (1 รูป)
                  </h2>
                  <p className="text-lg text-slate-600 mt-1">
                    ใช้เป็นภาพหลักสำหรับขึ้นหน้าปกและแนะนำประวัติของท่านในวิดีโอครับ
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
                  <div className="rounded-2xl bg-cream-100 border border-gold-200 p-5">
                    <p className="font-display font-semibold text-navy-900 text-lg mb-3 flex items-center gap-2">
                      <Sparkles className="w-5 h-5 text-gold-600" />
                      ตัวอย่างลักษณะภาพที่แนะนำ
                    </p>
                    <div className="flex gap-4 items-center">
                      <div className="w-28 h-36 rounded-xl bg-gradient-to-b from-navy-100 to-navy-50 border-2 border-gold-400 flex flex-col items-center justify-end overflow-hidden shrink-0 shadow-inner">
                        <svg viewBox="0 0 120 150" className="w-full h-full">
                          <rect width="120" height="150" fill="#E8EEF6" />
                          <circle cx="60" cy="54" r="24" fill="#1B365D" opacity="0.85" />
                          <path
                            d="M22 145 C22 104 98 104 98 145 Z"
                            fill="#1B365D"
                            opacity="0.9"
                          />
                          <path d="M50 96 L60 112 L70 96 Z" fill="#D4B059" />
                        </svg>
                      </div>
                      <ul className="text-base text-slate-700 space-y-1.5 list-disc list-inside">
                        <li>ภาพหน้าตรง ครึ่งตัว เห็นใบหน้าชัดเจน</li>
                        <li>แต่งกายชุดสูท ชุดสุภาพ หรือชุดเครื่องแบบ</li>
                        <li>แสงสว่างเพียงพอ ไม่ย้อนแสง ไม่เบลอ</li>
                        <li>พื้นหลังเรียบๆ ยิ้มแย้มอย่างอบอุ่น</li>
                      </ul>
                    </div>
                  </div>

                  <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-navy-200 bg-white p-5 min-h-[220px]">
                    {form.portrait_photo?.url ? (
                      <div className="w-full text-center space-y-4">
                        <img
                          src={form.portrait_photo.url}
                          alt="รูปหน้าตรงผู้เกษียณ"
                          className="mx-auto max-h-64 rounded-xl object-cover shadow-md border-2 border-gold-200"
                        />
                        <div className="flex flex-wrap justify-center gap-3">
                          <label className="btn-outline py-2.5 px-4 text-base cursor-pointer">
                            <Upload className="w-5 h-5" />
                            เปลี่ยนรูปใหม่
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={handlePortraitChange}
                              disabled={uploadingPortrait}
                            />
                          </label>
                          <button
                            type="button"
                            onClick={handleRemovePortrait}
                            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border-2 border-red-200 text-red-700 hover:bg-red-50 font-display font-semibold text-base"
                          >
                            <Trash2 className="w-5 h-5" />
                            ลบรูป
                          </button>
                        </div>
                      </div>
                    ) : (
                      <label className="w-full flex flex-col items-center justify-center py-6 cursor-pointer text-center hover:bg-cream-50 rounded-xl transition-colors">
                        <div className="w-16 h-16 rounded-full bg-navy-50 text-navy-800 flex items-center justify-center mb-3">
                          <Upload className="w-8 h-8" />
                        </div>
                        <span className="font-display text-xl font-semibold text-navy-900">
                          {uploadingPortrait
                            ? 'กำลังอัปโหลดและปรับขนาดรูป...'
                            : 'กดที่นี่เพื่อเลือกรูปหน้าตรง (1 รูป)'}
                        </span>
                        <span className="text-base text-slate-500 mt-1">
                          รองรับไฟล์ภาพจากมือถือและคอมพิวเตอร์ (JPG, PNG)
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={handlePortraitChange}
                          disabled={uploadingPortrait}
                        />
                      </label>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* ขั้นตอนที่ 4 ส่วนที่ 2: รูปภาพความทรงจำผ่าน Google Drive (ไม่กินพื้นที่ Supabase) */}
            {schema.photos?.show_drive_card !== false && safeDriveUrl && (
                <div className="card-elegant p-6 sm:p-8 bg-gradient-to-br from-gold-50/80 via-white to-navy-50/40 border-2 border-gold-300 space-y-5">
                  <div className="border-b border-gold-200 pb-4 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-navy-800 text-gold-200 font-display font-semibold text-sm mb-2">
                        <FolderUp className="w-4 h-4" />
                        ขั้นตอนที่ {stepIndex + 1} จาก {activeSteps.length} • ส่วนที่ 2 (ไม่จำกัดจำนวนภาพ)
                      </span>
                      <h2 className="font-display text-2xl sm:text-3xl font-bold text-navy-900">
                        รูปภาพความทรงจำสำหรับจัดทำวิดีโอ (ผ่าน Google Drive)
                      </h2>
                      <p className="text-lg text-slate-700 mt-1">
                        {initialRetiree.drive_folder_url
                          ? 'ทีมงานได้เตรียมโฟลเดอร์ Google Drive ส่วนตัวสำหรับท่านไว้เรียบร้อยแล้วครับ สามารถอัปโหลดภาพความทรงจำได้ไม่จำกัดจำนวนและคงความคมชัดสูงสุด โดยรูปจะไม่ปนกับท่านอื่นครับ'
                          : 'สามารถอัปโหลดภาพความทรงจำเพิ่มเติมได้ไม่จำกัดจำนวนผ่าน Google Drive เพื่อให้ทีมตัดต่อมีภาพที่หลากหลายและคมชัดสำหรับจัดทำวิดีโอครับ'}
                      </p>
                    </div>
                  </div>

                  {/* ตัวอย่างไอเดียภาพความทรงจำ เพื่อให้ผู้เกษียณนึกออกได้ง่าย */}
                  <div className="rounded-2xl bg-white/90 border border-gold-200 p-5">
                    <p className="font-display font-bold text-navy-900 text-lg mb-3 flex items-center gap-2">
                      <ImageIcon className="w-5 h-5 text-gold-600" />
                      ตัวอย่างภาพความทรงจำที่แนะนำให้เลือกอัปโหลด (เลือกได้ตามความสะดวกครับ)
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-base text-slate-700">
                      <div className="flex items-start gap-2">
                        <span className="text-gold-600 font-bold">•</span>
                        <span>ภาพสมัยเริ่มบรรจุ / เริ่มทำงานใหม่ๆ</span>
                      </div>
                      <div className="flex items-start gap-2">
                        <span className="text-gold-600 font-bold">•</span>
                        <span>ภาพบรรยากาศการทำงาน หรือการสอน/ดูแลลูกศิษย์</span>
                      </div>
                      <div className="flex items-start gap-2">
                        <span className="text-gold-600 font-bold">•</span>
                        <span>ภาพกิจกรรม สัมมนา หรือท่องเที่ยวกับเพื่อนร่วมงาน</span>
                      </div>
                      <div className="flex items-start gap-2">
                        <span className="text-gold-600 font-bold">•</span>
                        <span>ภาพรับรางวัล เกียรติบัตร หรือความภาคภูมิใจในงาน</span>
                      </div>
                      <div className="flex items-start gap-2">
                        <span className="text-gold-600 font-bold">•</span>
                        <span>ภาพครอบครัว หรือภาพพักผ่อนในวันสบายๆ</span>
                      </div>
                      <div className="flex items-start gap-2">
                        <span className="text-gold-600 font-bold">•</span>
                        <span>ภาพความทรงจำประทับใจอื่นๆ ที่อยากให้อยู่ในวิดีโอ</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 pt-1">
                    <p className="text-base text-slate-600">
                      กดปุ่มด้านข้างเพื่อเปิดโฟลเดอร์ Google Drive แล้วเลือกอัปโหลดรูปภาพได้เลยครับ (อัปโหลดเสร็จแล้วกลับมาหน้านี้เพื่อกดไปขั้นตอนถัดไป)
                    </p>
                    <a
                      href={safeDriveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-gold shrink-0 py-4 px-7 text-lg shadow-lg whitespace-nowrap"
                    >
                      <FolderUp className="w-6 h-6" />
                      เปิดโฟลเดอร์อัปโหลดรูปภาพ (Google Drive)
                      <ExternalLink className="w-5 h-5" />
                    </a>
                  </div>
                </div>
              )}
          </section>
        )}

        {/* ===================================================================
            REVIEW & CONFIRM VIEW
        =================================================================== */}
        {view === 'review' && (
          <section className="space-y-6">
            <div className="card-elegant p-6 sm:p-8 border-2 border-gold-300">
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-navy-900 mb-2">
                ตรวจสอบข้อมูลทั้งหมดก่อนกดยืนยันส่ง
              </h2>
              <p className="text-lg text-slate-600 mb-6">
                หากพบจุดที่ต้องการแก้ไข สามารถกดปุ่ม "แก้ไข" ในแต่ละหัวข้อได้ทันทีครับ
              </p>

              {activeSteps.map((s, idx) => {
                if (s.kind === 'fields') {
                  return (
                    <ReviewSection
                      key={s.id}
                      title={`${idx + 1}. ${s.title}`}
                      onEdit={() => {
                        setView('step')
                        setStepIndex(idx)
                      }}
                    >
                      {(s.fields || [])
                        .filter((f) => f.enabled !== false)
                        .map((f) => {
                          let displayVal = getFieldValue(f)
                          if (f.type === 'thai_date') {
                            displayVal = formatThaiDate(displayVal)
                          } else if (f.type === 'service_year' && displayVal) {
                            displayVal = `พ.ศ. ${displayVal}${
                              computedYears !== null
                                ? ` (อายุงานรวม ${computedYears} ปี)`
                                : ''
                            }`
                          }
                          return (
                            <InfoRow
                              key={f.id}
                              label={f.label}
                              value={displayVal}
                              multiline={f.type === 'textarea'}
                            />
                          )
                        })}
                    </ReviewSection>
                  )
                }

                return (
                  <ReviewSection
                    key={s.id}
                    title={`${idx + 1}. ${s.title}`}
                    onEdit={() => {
                      setView('step')
                      setStepIndex(idx)
                    }}
                  >
                    <div className="space-y-4">
                      {schema.photos?.show_portrait !== false && (
                        <div>
                          <p className="font-display font-semibold text-navy-800 mb-2">
                            รูปหน้าตรงทางการ / กึ่งทางการ:
                          </p>
                          {form.portrait_photo?.url ? (
                            <img
                              src={form.portrait_photo.url}
                              alt="รูปหน้าตรง"
                              className="w-36 h-44 object-cover rounded-xl border-2 border-gold-200"
                            />
                          ) : (
                            <p className="text-amber-700">ยังไม่ได้อัปโหลดรูปหน้าตรง</p>
                          )}
                        </div>
                      )}

                      {schema.photos?.show_drive_card !== false && safeDriveUrl && (
                          <div className="rounded-xl bg-white border border-gold-200 p-4 flex flex-wrap items-center justify-between gap-3">
                            <div>
                              <p className="font-display font-semibold text-navy-900 text-base">
                                รูปภาพความทรงจำ (ผ่าน Google Drive)
                              </p>
                              <p className="text-sm text-slate-600">
                                หากต้องการเพิ่มหรือตรวจสอบรูปภาพในโฟลเดอร์ สามารถกดเปิดดูได้ตลอดเวลาครับ
                              </p>
                            </div>
                            <a
                              href={safeDriveUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gold-500 hover:bg-gold-600 text-white font-display font-semibold text-sm"
                            >
                              <FolderUp className="w-4 h-4" />
                              เปิด Google Drive
                              <ExternalLink className="w-4 h-4" />
                            </a>
                          </div>
                        )}
                    </div>
                  </ReviewSection>
                )
              })}
              {/* กล่องยินยอม PDPA ก่อนกดยืนยันส่งข้อมูล */}
              <div className="mt-6 rounded-2xl border-2 border-navy-200 bg-navy-50/70 p-5">
                <label className="flex items-start gap-3.5 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={pdpaAccepted}
                    onChange={(e) => {
                      setPdpaAccepted(e.target.checked)
                      setErrorMessage('')
                    }}
                    className="w-6 h-6 mt-1 accent-navy-800 rounded cursor-pointer shrink-0"
                  />
                  <div className="text-base sm:text-lg text-navy-900 leading-relaxed">
                    <span className="font-display font-bold block mb-1">
                      การยินยอมให้เก็บรวบรวมและใช้ข้อมูลส่วนบุคคล (PDPA) <span className="text-red-600">*</span>
                    </span>
                    ข้าพเจ้ายินยอมให้ผู้ดูแลระบบและทีมงานจัดทำวิดีโองานเกษียณอายุ
                    เก็บรวบรวม ใช้ และเผยแพร่ข้อมูลประวัติ ข้อความ และภาพถ่ายที่ส่งในระบบนี้
                    เพื่อการจัดทำวิดีโอมุทิตาจิตและสื่อเชิดชูเกียรติในงานเกษียณอายุเท่านั้น
                    โดยรับทราบว่าข้อมูลจะถูกลบออกจากระบบเมื่อเสร็จสิ้นการจัดงานประจำปี
                  </div>
                </label>
              </div>
            </div>
          </section>
        )}

        {/* Bottom Navigation Buttons */}
        <div className="mt-8 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-4">
          {view === 'review' || stepIndex > 0 ? (
            <button
              type="button"
              onClick={handlePrev}
              className="btn-outline py-4 px-8"
            >
              <ChevronLeft className="w-6 h-6" />
              ย้อนกลับ
            </button>
          ) : (
            <div />
          )}

          {view === 'step' ? (
            <button
              type="button"
              onClick={handleNext}
              disabled={saving || uploadingPortrait || uploadingMemories}
              className="btn-primary py-4 px-10 text-xl"
            >
              {saving
                ? 'กำลังบันทึก...'
                : stepIndex === activeSteps.length - 1
                ? 'ตรวจสอบข้อมูลก่อนส่ง'
                : 'บันทึกและไปขั้นตอนถัดไป'}
              <ChevronRight className="w-6 h-6" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleFinalSubmit}
              disabled={saving || !pdpaAccepted}
              className="btn-gold py-4 px-10 text-xl shadow-lg"
            >
              <CheckCircle2 className="w-6 h-6" />
              {saving ? 'กำลังส่งข้อมูล...' : 'ยืนยันและส่งข้อมูลทั้งหมด'}
            </button>
          )}
        </div>
      </main>
      <AppFooter settings={settings} />
    </div>
  )
}

function ReviewSection({ title, onEdit, children }) {
  return (
    <div className="mb-6 last:mb-0 rounded-2xl border border-gold-200/80 bg-cream-50/70 p-5">
      <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-gold-200/60">
        <h3 className="font-display text-xl font-bold text-navy-900">{title}</h3>
        <button
          type="button"
          onClick={onEdit}
          className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-white border border-navy-200 text-navy-800 hover:bg-navy-50 font-display font-semibold text-base"
        >
          <Edit3 className="w-4 h-4" />
          แก้ไข
        </button>
      </div>
      <div className="space-y-2.5">{children}</div>
    </div>
  )
}

function InfoRow({ label, value, multiline = false }) {
  return (
    <div className={multiline ? 'space-y-1' : 'sm:grid sm:grid-cols-3 sm:gap-4'}>
      <dt className="font-display font-semibold text-slate-600 text-base">{label}</dt>
      <dd
        className={`text-navy-900 text-lg ${
          multiline
            ? 'whitespace-pre-line rounded-xl bg-white p-3.5 border border-cream-200'
            : 'sm:col-span-2'
        }`}
      >
        {value || '-'}
      </dd>
    </div>
  )
}
