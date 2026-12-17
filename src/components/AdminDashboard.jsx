import React, { useEffect, useMemo, useState } from 'react'
import {
  Camera,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Eye,
  FileSpreadsheet,
  FolderArchive,
  KeyRound,
  LogOut,
  Plus,
  RefreshCw,
  Search,
  Settings,
  ShieldCheck,
  Trash2,
  UserPlus,
  Users,
  AlertTriangle,
} from 'lucide-react'
import AppFooter from './AppFooter'
import IsanBackgroundPattern from './IsanBackgroundPattern'
import SiteSettingsModal from './SiteSettingsModal'
import AdminTeamModal from './AdminTeamModal'
import { mergeUiConfig } from '../lib/themeConfig'
import {
  clearAllRetirees,
  createRetireeAccount,
  deleteRetireeAccount,
  listRetirees,
  resetRetireePin,
  saveRetireeProfile,
  updateSettings,
} from '../lib/dataService'
import {
  downloadRetireePhotosZip,
  exportRetireesToExcel,
} from '../lib/exportUtils'
import { generatePin6 } from '../lib/thaiDate'
import RetireeDetailView from './RetireeDetailView'

export default function AdminDashboard({
  currentUserId,
  settings,
  onSettingsChanged,
  onLogout,
}) {
  const [retirees, setRetirees] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [selectedRetiree, setSelectedRetiree] = useState(null)

  // Modals
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showSettingsModal, setShowSettingsModal] = useState(false)
  const [showTeamModal, setShowTeamModal] = useState(false)
  const [showClearAllModal, setShowClearAllModal] = useState(false)

  // Create form state
  const [newLabel, setNewLabel] = useState('')
  const [newDept, setNewDept] = useState('')
  const [newUsername, setNewUsername] = useState('')
  const [newPin, setNewPin] = useState(() => generatePin6())
  const [newDriveUrl, setNewDriveUrl] = useState('')
  const [creating, setCreating] = useState(false)

  // Edit per-retiree Drive URL modal
  const [editingDriveRetiree, setEditingDriveRetiree] = useState(null)
  const [editingDriveInput, setEditingDriveInput] = useState('')

  // Reset PIN modal & One-time credential display modal (ไม่เก็บรหัสผ่าน Plaintext ในตาราง)
  const [resettingRetiree, setResettingRetiree] = useState(null)
  const [resetPinInput, setResetPinInput] = useState(() => generatePin6())
  const [resettingBusy, setResettingBusy] = useState(false)
  const [oneTimeCreds, setOneTimeCreds] = useState(null) // { name, username, pin, isReset }

  // Settings form state
  const [editTitle, setEditTitle] = useState(settings?.event_title || '')
  const [editYear, setEditYear] = useState(settings?.event_year_be || 2569)
  const [editTarget, setEditTarget] = useState(settings?.target_count || 7)
  const [editDriveUrl, setEditDriveUrl] = useState(settings?.google_drive_url || '')

  const ui = mergeUiConfig(settings)

  // Clear all confirmation
  const [clearConfirmText, setClearConfirmText] = useState('')
  const [clearingAll, setClearingAll] = useState(false)

  // Feedback
  const [copiedId, setCopiedId] = useState(null)
  const [zipLoadingId, setZipLoadingId] = useState(null)
  const [toast, setToast] = useState('')
  const [errorMsg, setErrorMsg] = useState('')

  const showToast = (msg) => {
    setToast(msg)
    setTimeout(() => setToast(''), 4000)
  }

  const fetchAll = async () => {
    setLoading(true)
    setErrorMsg('')
    try {
      const rows = await listRetirees()
      setRetirees(rows)
    } catch (err) {
      setErrorMsg(err.message || 'โหลดรายชื่อผู้เกษียณไม่สำเร็จ')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchAll()
  }, [])

  // สถิติสรุป
  const stats = useMemo(() => {
    const submitted = retirees.filter((r) => r.status === 'submitted').length
    const inProgress = retirees.filter((r) => r.status === 'in_progress').length
    const notStarted = retirees.filter((r) => r.status === 'not_started').length
    const totalPhotos = retirees.reduce((acc, r) => {
      const p = r.portrait_photo?.url ? 1 : 0
      const m = Array.isArray(r.memory_photos) ? r.memory_photos.length : 0
      return acc + p + m
    }, 0)
    const target = Math.max(settings?.target_count || 7, retirees.length, 1)
    const percent = Math.min(100, Math.round((submitted / target) * 100))
    return { submitted, inProgress, notStarted, totalPhotos, target, percent }
  }, [retirees, settings])

  // ค้นหาและกรอง
  const filteredRetirees = useMemo(() => {
    const q = search.trim().toLowerCase()
    return retirees.filter((r) => {
      if (statusFilter !== 'all' && r.status !== statusFilter) return false
      if (!q) return true
      const haystack = [
        r.full_name_th,
        r.display_label,
        r.nickname,
        r.department,
        r.username,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
      return haystack.includes(q)
    })
  }, [retirees, search, statusFilter])

  const handleCreateAccount = async (e) => {
    e.preventDefault()
    setCreating(true)
    setErrorMsg('')
    try {
      const plainPin = newPin.trim()
      const created = await createRetireeAccount({
        display_label: newLabel.trim(),
        department: newDept.trim(),
        username: newUsername.trim(),
        pin: plainPin,
        drive_folder_url: newDriveUrl.trim(),
      })
      setRetirees((prev) => [created, ...prev])
      setShowCreateModal(false)
      setOneTimeCreds({
        name: created.display_label || created.username,
        username: created.username,
        pin: plainPin,
        isReset: false,
      })
      setNewLabel('')
      setNewDept('')
      setNewUsername('')
      setNewDriveUrl('')
      setNewPin(generatePin6())
      showToast(`สร้างบัญชี "${created.username}" และเข้ารหัสรหัสผ่านเรียบร้อยแล้ว`)
    } catch (err) {
      setErrorMsg(err.message)
    } finally {
      setCreating(false)
    }
  }

  const handleResetPinSubmit = async (e) => {
    e.preventDefault()
    if (!resettingRetiree) return
    setResettingBusy(true)
    setErrorMsg('')
    try {
      const plainPin = resetPinInput.trim()
      const updated = await resetRetireePin(resettingRetiree, plainPin)
      setRetirees((prev) =>
        prev.map((item) => (item.id === updated.id ? updated : item))
      )
      setResettingRetiree(null)
      setOneTimeCreds({
        name:
          resettingRetiree.full_name_th ||
          resettingRetiree.display_label ||
          resettingRetiree.username,
        username: resettingRetiree.username,
        pin: plainPin,
        isReset: true,
      })
      showToast(`รีเซ็ตรหัส PIN ของ "${resettingRetiree.username}" เรียบร้อยแล้ว`)
    } catch (err) {
      setErrorMsg(err.message)
    } finally {
      setResettingBusy(false)
    }
  }

  const handleCopyOneTimeInvite = async (creds) => {
    const url = window.location.origin
    const text = [
      `เรียนเชิญ ${creds.name}`,
      creds.isReset
        ? `รหัสเข้าใช้งานใหม่สำหรับระบบรวบรวมข้อมูล${settings?.event_title ? ` ${settings.event_title}` : 'งานเกษียณอายุ'}`
        : `กรอกประวัติและอัปโหลดภาพถ่ายสำหรับจัดทำวิดีโอ${settings?.event_title ? ` ${settings.event_title}` : 'งานเกษียณอายุ'}`,
      ``,
      `ลิงก์เข้าใช้งาน: ${url}`,
      `รหัสผู้ใช้ (Username): ${creds.username}`,
      `รหัส PIN 6 หลัก: ${creds.pin}`,
      ``,
      `หากติดขัดขั้นตอนไหนแจ้งผู้ดูแลระบบได้ตลอดเลยนะครับ/คะ`,
    ].join('\n')
    try {
      await navigator.clipboard.writeText(text)
      setCopiedId('one-time')
      showToast('คัดลอกข้อความและรหัสเข้าสู่ระบบแล้ว นำไปวางส่งทาง LINE ได้เลยครับ')
      setTimeout(() => setCopiedId(null), 2500)
    } catch {
      alert(text)
    }
  }

  const handleDeleteOne = async (r) => {
    const name = r.full_name_th || r.display_label || r.username
    if (
      !window.confirm(
        `ยืนยันลบบัญชีและรูปภาพทั้งหมดของ "${name}" หรือไม่?\n(ไม่สามารถกู้คืนได้ แนะนำให้ดาวน์โหลดข้อมูลและรูปเก็บไว้ก่อน)`
      )
    ) {
      return
    }
    try {
      await deleteRetireeAccount(r)
      setRetirees((prev) => prev.filter((item) => item.id !== r.id))
      showToast(`ลบบัญชี "${name}" เรียบร้อยแล้ว`)
    } catch (err) {
      setErrorMsg(err.message)
    }
  }

  const handleClearAll = async () => {
    if (clearConfirmText.trim().toUpperCase() !== 'DELETE') return
    setClearingAll(true)
    setErrorMsg('')
    try {
      await clearAllRetirees(retirees)
      setRetirees([])
      setShowClearAllModal(false)
      setClearConfirmText('')
      showToast('ล้างบัญชีและรูปภาพทั้งหมดเรียบร้อยแล้ว พร้อมเริ่มรอบปีใหม่ครับ')
    } catch (err) {
      setErrorMsg(err.message)
    } finally {
      setClearingAll(false)
    }
  }

  const handleQuickZip = async (r) => {
    setZipLoadingId(r.id)
    setErrorMsg('')
    try {
      const count = await downloadRetireePhotosZip(r)
      showToast(`ดาวน์โหลด ZIP รูปภาพของ ${r.full_name_th || r.username} (${count} รูป) เรียบร้อยแล้ว`)
    } catch (err) {
      setErrorMsg(err.message)
    } finally {
      setZipLoadingId(null)
    }
  }

  const handleSaveSettings = async (e) => {
    e.preventDefault()
    try {
      const updated = await updateSettings({
        event_title: editTitle.trim(),
        event_year_be: Number(editYear) || 2569,
        target_count: Number(editTarget) || 7,
        google_drive_url: editDriveUrl.trim(),
      })
      onSettingsChanged?.(updated)
      setShowSettingsModal(false)
      showToast('บันทึกการตั้งค่างานประจำปีเรียบร้อยแล้ว')
    } catch (err) {
      setErrorMsg(err.message)
    }
  }

  const handleSavePersonalDrive = async (e) => {
    e.preventDefault()
    if (!editingDriveRetiree) return
    try {
      const updated = await saveRetireeProfile(editingDriveRetiree.id, {
        drive_folder_url: editingDriveInput.trim(),
      })
      setRetirees((prev) =>
        prev.map((item) => (item.id === updated.id ? updated : item))
      )
      setEditingDriveRetiree(null)
      showToast('บันทึกลิงก์โฟลเดอร์ Google Drive ส่วนตัวเรียบร้อยแล้ว')
    } catch (err) {
      setErrorMsg(err.message)
    }
  }

  // หากกำลังดูรายละเอียดรายบุคคล
  if (selectedRetiree) {
    return (
      <RetireeDetailView
        retiree={selectedRetiree}
        settings={settings}
        onBack={() => setSelectedRetiree(null)}
      />
    )
  }

  return (
    <div
      className="relative min-h-screen flex flex-col"
      style={{ backgroundColor: 'var(--theme-bg)' }}
    >
      {ui.show_bg_pattern && <IsanBackgroundPattern />}
      {/* Sticky Top Header */}
      <header className="theme-header sticky top-0 z-30 backdrop-blur-md text-white shadow-md">
        <div className="max-w-6xl mx-auto px-4 py-3 sm:py-4 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="flex items-center gap-3 text-left group"
            title="กลับขึ้นด้านบนสุด"
          >
            <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-white p-1 border-2 border-gold-400 flex items-center justify-center shrink-0 shadow group-hover:scale-105 transition-transform">
              <img
                src={ui.logo_url || '/logo-technic.png'}
                alt="ตราสัญลักษณ์หน่วยงาน"
                className="w-full h-full object-contain rounded-full"
              />
            </div>
            <div>
              <h1 className="font-display text-lg sm:text-2xl font-bold leading-tight">
                ระบบจัดการข้อมูลงานเกษียณ (Admin)
              </h1>
              <p className="text-xs sm:text-base text-gold-200 line-clamp-1">
                {settings?.event_title || 'สำหรับทีมงานตัดต่อและผู้ดูแลระบบ'}
              </p>
            </div>
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowTeamModal(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-base font-medium"
            >
              <ShieldCheck className="w-4 h-4 text-gold-300" />
              ทีมแอดมิน
            </button>
            <button
              type="button"
              onClick={() => setShowSettingsModal(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-base font-medium"
            >
              <Settings className="w-4 h-4 text-gold-300" />
              ตั้งค่าระบบ / ธีมสี
            </button>
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-base font-medium"
            >
              <LogOut className="w-4 h-4" />
              ออกจากระบบ
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10 flex-1 w-full max-w-6xl mx-auto px-4 pt-6 pb-14 space-y-6">
        {toast && (
          <div className="rounded-xl bg-emerald-50 border-2 border-emerald-200 px-5 py-3.5 text-emerald-800 font-medium flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            {toast}
          </div>
        )}
        {errorMsg && (
          <div className="rounded-xl bg-red-50 border-2 border-red-200 px-5 py-3.5 text-red-700 font-medium">
            {errorMsg}
          </div>
        )}

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="md:col-span-2 card-elegant p-5 border-l-4 border-l-gold-500">
            <div className="flex items-center justify-between mb-2">
              <span className="font-display font-semibold text-slate-600 text-base">
                ความคืบหน้าการส่งข้อมูล (เทียบเป้าหมาย)
              </span>
              <span className="font-display font-bold text-gold-600 text-xl">
                {stats.percent}%
              </span>
            </div>
            <div className="flex items-baseline gap-2 mb-3">
              <span className="font-display text-4xl font-bold text-navy-900">
                {stats.submitted}
              </span>
              <span className="text-lg text-slate-600">
                / {stats.target} ท่าน (ส่งข้อมูลครบแล้ว)
              </span>
            </div>
            <div className="w-full h-3.5 rounded-full bg-cream-200 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-navy-800 to-gold-500 rounded-full transition-all duration-500"
                style={{ width: `${stats.percent}%` }}
              />
            </div>
          </div>

          <div className="card-elegant p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between text-slate-600">
              <span className="font-display font-semibold text-base">บัญชีทั้งหมดในระบบ</span>
              <Users className="w-6 h-6 text-navy-600" />
            </div>
            <p className="font-display text-4xl font-bold text-navy-900 my-1">
              {retirees.length}
            </p>
            <p className="text-sm text-slate-600">
              กำลังกรอก {stats.inProgress} • ยังไม่เริ่ม {stats.notStarted}
            </p>
          </div>

          <div className="card-elegant p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between text-slate-600">
              <span className="font-display font-semibold text-base">รูปภาพที่รวบรวมแล้ว</span>
              <Camera className="w-6 h-6 text-gold-600" />
            </div>
            <p className="font-display text-4xl font-bold text-navy-900 my-1">
              {stats.totalPhotos}
            </p>
            <p className="text-sm text-slate-600">รูปหน้าตรง + รูปความทรงจำ</p>
          </div>
        </div>

        {/* Action Toolbar */}
        <div className="card-elegant p-5 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
          <div className="flex flex-col sm:flex-row gap-3 flex-1">
            <div className="relative flex-1">
              <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                className="input-senior pl-12 py-3 text-base"
                placeholder="ค้นหาจากชื่อ-นามสกุล, ชื่อเล่น หรือแผนก..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select
              className="input-senior sm:w-48 py-3 text-base"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">ทุกสถานะ</option>
              <option value="submitted">ส่งข้อมูลแล้ว</option>
              <option value="in_progress">กำลังกรอก</option>
              <option value="not_started">ยังไม่เริ่ม</option>
            </select>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => {
                setNewPin(generatePin6())
                setShowCreateModal(true)
              }}
              className="btn-primary py-3 px-5 text-base"
            >
              <UserPlus className="w-5 h-5" />
              สร้างบัญชีผู้เกษียณ
            </button>

            <button
              type="button"
              onClick={() =>
                exportRetireesToExcel(
                  retirees,
                  `retirees_all_${settings?.event_year_be || 'export'}.xlsx`,
                  settings
                )
              }
              disabled={retirees.length === 0}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white px-5 py-3 font-display text-base font-semibold shadow disabled:opacity-50"
            >
              <FileSpreadsheet className="w-5 h-5" />
              Export Excel รวมทุกคน
            </button>

            {retirees.length > 0 && (
              <button
                type="button"
                onClick={() => setShowClearAllModal(true)}
                className="inline-flex items-center justify-center gap-2 rounded-xl border-2 border-red-200 bg-white hover:bg-red-50 text-red-700 px-4 py-3 font-display text-base font-semibold"
                title="ล้างข้อมูลทั้งหมดเมื่อจบงานประจำปี"
              >
                <Trash2 className="w-5 h-5" />
                ล้างข้อมูลจบงาน
              </button>
            )}
          </div>
        </div>

        {/* Table */}
        <div className="card-elegant overflow-hidden">
          {loading ? (
            <div className="p-12 text-center text-slate-500 text-lg">
              กำลังโหลดรายชื่อผู้เกษียณ...
            </div>
          ) : filteredRetirees.length === 0 ? (
            <div className="p-12 text-center space-y-3">
              <p className="font-display text-xl text-navy-900 font-semibold">
                {retirees.length === 0
                  ? 'ยังไม่มีบัญชีผู้เกษียณในปีนี้'
                  : 'ไม่พบรายชื่อที่ตรงกับคำค้นหา'}
              </p>
              {retirees.length === 0 && (
                <p className="text-slate-600">
                  กดปุ่ม <strong>"สร้างบัญชีผู้เกษียณ"</strong> ด้านบน เพื่อออกรหัสผู้ใช้และ PIN 6 หลักให้กับผู้เกษียณได้เลยครับ
                </p>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-navy-50/80 border-b border-gold-200 text-navy-900 font-display text-base">
                    <th className="py-4 px-4">ชื่อ-นามสกุล / แผนก</th>
                    <th className="py-4 px-4">รหัสเข้าใช้งาน (สำหรับส่งให้)</th>
                    <th className="py-4 px-4">สถานะการกรอก</th>
                    <th className="py-4 px-4">รูปภาพ</th>
                    <th className="py-4 px-4 text-right">จัดการ / ดาวน์โหลด</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-cream-200 text-base">
                  {filteredRetirees.map((r) => {
                    const memCount = Array.isArray(r.memory_photos)
                      ? r.memory_photos.length
                      : 0
                    const hasPortrait = Boolean(r.portrait_photo?.url)
                    const totalImgs = (hasPortrait ? 1 : 0) + memCount
                    return (
                      <tr
                        key={r.id}
                        className="hover:bg-cream-50/80 transition-colors"
                      >
                        <td className="py-4 px-4">
                          <div className="font-display font-bold text-navy-900 text-lg">
                            {r.prefix || ''}
                            {r.full_name_th || r.display_label || r.username}
                          </div>
                          <div className="text-sm text-slate-600">
                            {r.department || 'ยังไม่ระบุแผนก'}
                            {r.current_position ? ` • ${r.current_position}` : ''}
                          </div>
                        </td>

                        <td className="py-4 px-4">
                          <div className="flex items-center gap-2">
                            <div className="rounded-lg bg-cream-100 border border-gold-200 px-3 py-1.5 text-sm font-mono text-navy-900">
                              <div>
                                User: <strong>{r.username}</strong>
                              </div>
                              <div className="flex items-center gap-1 text-xs text-emerald-700 font-sans font-semibold mt-0.5">
                                <ShieldCheck className="w-3.5 h-3.5" />
                                PIN: •••••• (เข้ารหัสแล้ว)
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                setResettingRetiree(r)
                                setResetPinInput(generatePin6())
                              }}
                              className="inline-flex items-center gap-1 px-2.5 py-2 rounded-lg border border-navy-200 hover:bg-navy-50 text-navy-800 text-xs font-display font-semibold whitespace-nowrap"
                              title="ตั้งรหัส PIN ใหม่ให้ผู้เกษียณท่านนี้"
                            >
                              <KeyRound className="w-4 h-4 text-gold-600" />
                              รีเซ็ต PIN
                            </button>
                          </div>
                        </td>

                        <td className="py-4 px-4">
                          {r.status === 'submitted' ? (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 font-display font-semibold text-sm">
                              <CheckCircle2 className="w-4 h-4" />
                              ส่งข้อมูลแล้ว
                            </span>
                          ) : r.status === 'in_progress' ? (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 text-amber-800 font-display font-semibold text-sm">
                              <Clock className="w-4 h-4" />
                              กำลังกรอก
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 text-slate-600 font-display font-semibold text-sm">
                              ยังไม่เริ่ม
                            </span>
                          )}
                        </td>

                        <td className="py-4 px-4 text-sm space-y-1">
                          <div
                            className={
                              hasPortrait
                                ? 'text-emerald-700 font-semibold'
                                : 'text-slate-500'
                            }
                          >
                            หน้าตรง: {hasPortrait ? '1/1 ✓' : '0/1'}
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingDriveRetiree(r)
                              setEditingDriveInput(r.drive_folder_url || '')
                            }}
                            className={`text-xs font-display font-semibold underline underline-offset-2 ${
                              r.drive_folder_url
                                ? 'text-emerald-700 hover:text-emerald-900'
                                : 'text-gold-600 hover:text-navy-800'
                            }`}
                          >
                            {r.drive_folder_url
                              ? 'Drive แยกโฟลเดอร์ ✓ (แก้ไข)'
                              : '+ ใส่ลิงก์ Drive แยกคน'}
                          </button>
                        </td>

                        <td className="py-4 px-4">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => setSelectedRetiree(r)}
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-navy-800 hover:bg-navy-700 text-white font-display font-semibold text-sm"
                            >
                              <Eye className="w-4 h-4" />
                              ดูรายละเอียด
                            </button>
                            <button
                              type="button"
                              onClick={() => handleQuickZip(r)}
                              disabled={totalImgs === 0 || zipLoadingId === r.id}
                              className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-gold-500 hover:bg-gold-600 text-white font-display font-semibold text-sm disabled:opacity-40"
                              title="ดาวน์โหลดรูปทั้งหมดเป็นไฟล์ ZIP"
                            >
                              <FolderArchive className="w-4 h-4" />
                              {zipLoadingId === r.id ? '...' : 'ZIP'}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteOne(r)}
                              className="p-2 rounded-xl border border-red-200 text-red-700 hover:bg-red-50"
                              title="ลบบัญชีนี้"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>

      {/* ===================================================================
          MODAL: สร้างบัญชีผู้เกษียณใหม่
      =================================================================== */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-navy-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg card-elegant p-6 sm:p-7 shadow-2xl">
            <h2 className="font-display text-2xl font-bold text-navy-900 mb-1">
              สร้างบัญชีผู้เกษียณใหม่
            </h2>
            <p className="text-base text-slate-600 mb-5">
              กำหนดรหัสผู้ใช้สั้นๆ และ PIN 6 หลัก เพื่อนำไปมอบให้กับผู้เกษียณครับ
            </p>

            <form onSubmit={handleCreateAccount} className="space-y-4">
              <div>
                <label className="label-senior">ชื่อเรียก / ชื่อ-นามสกุลผู้เกษียณ *</label>
                <input
                  type="text"
                  required
                  className="input-senior"
                  placeholder="เช่น คุณสมชาย ใจดี"
                  value={newLabel}
                  onChange={(e) => setNewLabel(e.target.value)}
                />
              </div>

              <div>
                <label className="label-senior">แผนก / หน่วยงาน (ไม่บังคับ)</label>
                <input
                  type="text"
                  className="input-senior"
                  placeholder="เช่น ฝ่ายบริหารทั่วไป"
                  value={newDept}
                  onChange={(e) => setNewDept(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="label-senior">รหัสผู้ใช้ (ภาษาอังกฤษ) *</label>
                  <input
                    type="text"
                    required
                    className="input-senior font-mono"
                    placeholder="เช่น retire01 หรือ somchai"
                    value={newUsername}
                    onChange={(e) =>
                      setNewUsername(e.target.value.replace(/[^a-zA-Z0-9._-]/g, ''))
                    }
                  />
                </div>

                <div>
                  <label className="label-senior">รหัส PIN 6 หลัก *</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      required
                      minLength={6}
                      className="input-senior font-mono tracking-widest"
                      value={newPin}
                      onChange={(e) => setNewPin(e.target.value)}
                    />
                    <button
                      type="button"
                      onClick={() => setNewPin(generatePin6())}
                      className="px-3 rounded-xl border-2 border-navy-200 hover:bg-cream-100 text-navy-800"
                      title="สุ่ม PIN ใหม่"
                    >
                      <RefreshCw className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>

              <div>
                <label className="label-senior">
                  ลิงก์โฟลเดอร์ Google Drive (สำหรับส่งรูปเพิ่มเติมมากกว่า 10 รูป)
                </label>
                <p className="helper-senior">
                  วางลิงก์โฟลเดอร์ Google Drive ที่ตั้งค่าแชร์แบบ "ทุกคนที่มีลิงก์แก้ไข/เพิ่มไฟล์ได้" (เว้นว่างได้หากไม่ใช้งาน)
                </p>
                <input
                  type="url"
                  className="input-senior text-base"
                  placeholder="https://drive.google.com/drive/folders/..."
                  value={editDriveUrl}
                  onChange={(e) => setEditDriveUrl(e.target.value)}
                />
              </div>
              <div>
                <label className="label-senior">
                  ลิงก์โฟลเดอร์ Google Drive เฉพาะของท่านนี้ (ไม่บังคับ)
                </label>
                <p className="helper-senior">
                  วางลิงก์โฟลเดอร์ย่อยของท่านนี้ เพื่อไม่ให้รูปปนกับท่านอื่น (หากเว้นว่างจะใช้โฟลเดอร์รวมของงานแทน)
                </p>
                <input
                  type="url"
                  className="input-senior text-base"
                  placeholder="https://drive.google.com/drive/folders/..."
                  value={newDriveUrl}
                  onChange={(e) => setNewDriveUrl(e.target.value)}
                />
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="btn-outline py-2.5 px-5 text-base"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="btn-primary py-2.5 px-6 text-base"
                >
                  <Plus className="w-5 h-5" />
                  {creating ? 'กำลังสร้าง...' : 'สร้างบัญชี'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===================================================================
          MODAL: ตั้งค่าระบบ ข้อความ โลโก้ และธีมสี (CMS Customizer)
      =================================================================== */}
      {showSettingsModal && (
        <SiteSettingsModal
          settings={settings}
          onClose={() => setShowSettingsModal(false)}
          onSaved={(updated) => {
            onSettingsChanged?.(updated)
            setShowSettingsModal(false)
            showToast('บันทึกการตั้งค่าระบบและธีมสีเรียบร้อยแล้ว')
          }}
        />
      )}

      {/* ===================================================================
          MODAL: ล้างข้อมูลทั้งหมดเมื่อจบงานประจำปี
      =================================================================== */}
      {showClearAllModal && (
        <div className="fixed inset-0 z-50 bg-navy-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg card-elegant p-6 sm:p-7 shadow-2xl border-2 border-red-200">
            <div className="flex items-center gap-3 text-red-700 mb-3">
              <AlertTriangle className="w-8 h-8 shrink-0" />
              <h2 className="font-display text-2xl font-bold">
                ยืนยันการล้างข้อมูลจบงานประจำปี
              </h2>
            </div>
            <p className="text-base text-slate-700 mb-4 leading-relaxed">
              การดำเนินการนี้จะลบบัญชีผู้เกษียณทั้งหมด ({retirees.length} บัญชี) พร้อมรูปภาพในระบบออกอย่างถาวรเพื่อคืนพื้นที่และเตรียมพร้อมสำหรับงานปีถัดไป
              <br />
              <strong className="text-red-700">
                กรุณาตรวจสอบว่าท่านได้ Export Excel และดาวน์โหลด ZIP รูปภาพเก็บไว้ครบทุกคนแล้ว
              </strong>
            </p>
            <div className="mb-4">
              <label className="label-senior">
                พิมพ์คำว่า <code className="text-red-700 font-bold">DELETE</code> เพื่อยืนยัน
              </label>
              <input
                type="text"
                className="input-senior font-mono"
                placeholder="DELETE"
                value={clearConfirmText}
                onChange={(e) => setClearConfirmText(e.target.value)}
              />
            </div>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  setShowClearAllModal(false)
                  setClearConfirmText('')
                }}
                className="btn-outline py-2.5 px-5 text-base"
              >
                ยกเลิก
              </button>
              <button
                type="button"
                disabled={
                  clearingAll || clearConfirmText.trim().toUpperCase() !== 'DELETE'
                }
                onClick={handleClearAll}
                className="inline-flex items-center gap-2 rounded-xl bg-red-600 hover:bg-red-700 text-white px-6 py-2.5 font-display font-semibold text-base disabled:opacity-40"
              >
                <Trash2 className="w-5 h-5" />
                {clearingAll ? 'กำลังล้างข้อมูล...' : 'ยืนยันล้างข้อมูลทั้งหมด'}
              </button>
            </div>
          </div>
        </div>
      )}
      {/* ===================================================================
          MODAL: แก้ไขลิงก์ Google Drive ส่วนตัวของแต่ละคน
      =================================================================== */}
      {editingDriveRetiree && (
        <div className="fixed inset-0 z-50 bg-navy-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg card-elegant p-6 sm:p-7 shadow-2xl">
            <h2 className="font-display text-2xl font-bold text-navy-900 mb-1">
              ลิงก์ Google Drive ส่วนตัว
            </h2>
            <p className="text-base text-slate-600 mb-4">
              สำหรับ:{' '}
              <strong>
                {editingDriveRetiree.full_name_th ||
                  editingDriveRetiree.display_label ||
                  editingDriveRetiree.username}
              </strong>
            </p>
            <form onSubmit={handleSavePersonalDrive} className="space-y-4">
              <div>
                <label className="label-senior">
                  วางลิงก์โฟลเดอร์ Google Drive ของท่านนี้
                </label>
                <p className="helper-senior">
                  หากเว้นว่าง ระบบจะใช้ลิงก์โฟลเดอร์รวมหลักจากการตั้งค่างานแทนอัตโนมัติ
                </p>
                <input
                  type="url"
                  className="input-senior text-base"
                  placeholder="https://drive.google.com/drive/folders/..."
                  value={editingDriveInput}
                  onChange={(e) => setEditingDriveInput(e.target.value)}
                />
              </div>
              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setEditingDriveRetiree(null)}
                  className="btn-outline py-2.5 px-5 text-base"
                >
                  ยกเลิก
                </button>
                <button type="submit" className="btn-primary py-2.5 px-6 text-base">
                  บันทึกลิงก์
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===================================================================
          MODAL: รีเซ็ตรหัส PIN ผู้เกษียณ (เข้ารหัส bcrypt/SHA-256 ทันที)
      =================================================================== */}
      {resettingRetiree && (
        <div className="fixed inset-0 z-50 bg-navy-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md card-elegant p-6 sm:p-7 shadow-2xl">
            <h2 className="font-display text-2xl font-bold text-navy-900 mb-1 flex items-center gap-2">
              <KeyRound className="w-6 h-6 text-gold-600" />
              รีเซ็ตรหัส PIN ใหม่
            </h2>
            <p className="text-base text-slate-600 mb-4">
              บัญชี:{' '}
              <strong>
                {resettingRetiree.full_name_th ||
                  resettingRetiree.display_label ||
                  resettingRetiree.username}
              </strong>{' '}
              (<code className="font-mono">{resettingRetiree.username}</code>)
            </p>
            <form onSubmit={handleResetPinSubmit} className="space-y-4">
              <div>
                <label className="label-senior">กำหนดรหัส PIN ใหม่ (อย่างน้อย 6 หลัก)</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    required
                    minLength={6}
                    className="input-senior font-mono tracking-widest text-xl font-bold"
                    value={resetPinInput}
                    onChange={(e) => setResetPinInput(e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={() => setResetPinInput(generatePin6())}
                    className="px-3.5 rounded-xl border-2 border-navy-200 hover:bg-cream-100 text-navy-800"
                    title="สุ่ม PIN ใหม่"
                  >
                    <RefreshCw className="w-5 h-5" />
                  </button>
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setResettingRetiree(null)}
                  className="btn-outline py-2.5 px-5 text-base"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  disabled={resettingBusy}
                  className="btn-primary py-2.5 px-6 text-base"
                >
                  {resettingBusy ? 'กำลังบันทึก...' : 'บันทึกรหัสใหม่'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===================================================================
          MODAL: แสดงรหัสผ่านครั้งเดียวหลังสร้างบัญชีหรือรีเซ็ต PIN (Zero Plaintext Storage)
      =================================================================== */}
      {oneTimeCreds && (
        <div className="fixed inset-0 z-50 bg-navy-900/65 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg card-elegant p-6 sm:p-7 shadow-2xl border-2 border-gold-300 space-y-4">
            <div className="flex items-center gap-2.5 text-emerald-700">
              <ShieldCheck className="w-7 h-7 shrink-0" />
              <h2 className="font-display text-2xl font-bold text-navy-900">
                {oneTimeCreds.isReset
                  ? 'รีเซ็ตรหัส PIN เรียบร้อยแล้ว'
                  : 'สร้างบัญชีและเข้ารหัสเรียบร้อยแล้ว'}
              </h2>
            </div>

            <p className="text-base text-slate-700">
              เพื่อความปลอดภัย ระบบจะเข้ารหัสรหัสผ่านทันทีและ{' '}
              <strong className="text-red-700">แสดงรหัส PIN นี้เพียงครั้งเดียว</strong>{' '}
              กรุณากดคัดลอกส่งให้ผู้เกษียณก่อนปิดหน้าต่างครับ
            </p>

            <div className="rounded-2xl bg-cream-100 border-2 border-gold-200 p-4 space-y-1.5 font-mono text-lg text-navy-900">
              <div>
                ชื่อผู้เกษียณ:{' '}
                <strong className="font-sans">{oneTimeCreds.name}</strong>
              </div>
              <div>
                Username: <strong>{oneTimeCreds.username}</strong>
              </div>
              <div>
                PIN 6 หลัก:{' '}
                <strong className="text-2xl tracking-widest text-gold-600">
                  {oneTimeCreds.pin}
                </strong>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => handleCopyOneTimeInvite(oneTimeCreds)}
                className="btn-gold py-3 px-6 text-base"
              >
                {copiedId === 'one-time' ? (
                  <>
                    <Check className="w-5 h-5" />
                    คัดลอกข้อความแล้ว
                  </>
                ) : (
                  <>
                    <Copy className="w-5 h-5" />
                    คัดลอกลิงก์และรหัสส่งทาง LINE
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => setOneTimeCreds(null)}
                className="btn-primary py-3 px-6 text-base"
              >
                เสร็จสิ้น (ปิดหน้าต่าง)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================
          MODAL: จัดการทีมผู้ดูแลระบบ (เพิ่ม/ลบแอดมินร่วมทีม)
      =================================================================== */}
      {showTeamModal && (
        <AdminTeamModal
          currentUserId={currentUserId}
          onClose={() => setShowTeamModal(false)}
          onNotify={showToast}
        />
      )}

      <AppFooter settings={settings} />
    </div>
  )
}
