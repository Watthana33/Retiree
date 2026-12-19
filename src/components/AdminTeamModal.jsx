import React, { useEffect, useState } from 'react'
import {
  Eye,
  EyeOff,
  ShieldCheck,
  Trash2,
  UserPlus,
  X,
} from 'lucide-react'
import {
  createAdminAccount,
  deleteAdminAccount,
  listAdmins,
} from '../lib/dataService'
import { formatAdminDisplayId } from '../lib/supabase'

export default function AdminTeamModal({ currentUserId, onClose, onNotify }) {
  const [admins, setAdmins] = useState([])
  const [loading, setLoading] = useState(true)
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const load = async () => {
    setLoading(true)
    setError('')
    try {
      const list = await listAdmins()
      setAdmins(list)
    } catch (err) {
      setError(err.message || 'โหลดรายชื่อผู้ดูแลระบบไม่สำเร็จ')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const handleAdd = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    setError('')
    try {
      const created = await createAdminAccount({
        full_name: fullName,
        email,
        password,
      })
      setAdmins((prev) => [...prev, created])
      setFullName('')
      setEmail('')
      setPassword('')
      onNotify?.(`เพิ่มสิทธิ์ผู้ดูแลระบบให้ "${created.full_name || created.email}" เรียบร้อยแล้ว`)
    } catch (err) {
      setError(err.message || 'เพิ่มผู้ดูแลระบบไม่สำเร็จ')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (admin) => {
    if (
      !window.confirm(
        `ยืนยันลบสิทธิ์ผู้ดูแลระบบของ "${admin.full_name || admin.email}" หรือไม่?`
      )
    ) {
      return
    }
    setError('')
    try {
      await deleteAdminAccount(admin, currentUserId)
      setAdmins((prev) => prev.filter((a) => a.user_id !== admin.user_id))
      onNotify?.(`ลบสิทธิ์ผู้ดูแลระบบของ "${admin.full_name || admin.email}" แล้ว`)
    } catch (err) {
      setError(err.message || 'ลบผู้ดูแลระบบไม่สำเร็จ')
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-navy-900/65 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
      <div className="w-full max-w-2xl max-h-[92vh] flex flex-col card-elegant shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="theme-header flex items-center justify-between px-6 py-4 text-white">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-7 h-7 text-gold-300 shrink-0" />
            <div>
              <h2 className="font-display text-xl sm:text-2xl font-bold">
                จัดการทีมผู้ดูแลระบบ (Admin Team)
              </h2>
              <p className="text-xs sm:text-sm text-gold-200">
                เพิ่มหรือลบสิทธิ์แอดมินสำหรับทีมงานตัดต่อวิดีโอ (รหัสผ่านถูกเข้ารหัสทันที)
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-white/15 text-white"
            aria-label="ปิดหน้าต่าง"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6">
          {error && (
            <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-red-700 text-base">
              {error}
            </div>
          )}

          {/* รายชื่อผู้ดูแลระบบปัจจุบัน */}
          <div className="space-y-3">
            <h3 className="font-display text-lg font-bold text-navy-900">
              ผู้ดูแลระบบปัจจุบัน ({admins.length} ท่าน)
            </h3>

            {loading ? (
              <p className="text-slate-500">กำลังโหลดรายชื่อ...</p>
            ) : (
              <div className="space-y-2.5">
                {admins.map((a) => {
                  const isMe = a.user_id === currentUserId
                  return (
                    <div
                      key={a.user_id}
                      className="rounded-xl border border-gold-200 bg-cream-50/80 px-4 py-3 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-display font-bold text-navy-900 text-base sm:text-lg">
                            {a.full_name || 'ผู้ดูแลระบบ'}
                          </span>
                          {isMe && (
                            <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-display font-semibold">
                              กำลังใช้งานอยู่
                            </span>
                          )}
                        </div>
                        <p className="font-mono text-sm text-slate-600 truncate">
                          {formatAdminDisplayId(a.email)}
                        </p>
                      </div>

                      {!isMe && (
                        <button
                          type="button"
                          onClick={() => handleDelete(a)}
                          className="p-2 rounded-xl border border-red-200 text-red-700 hover:bg-red-50 shrink-0"
                          title="ลบสิทธิ์ผู้ดูแลระบบ"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          {/* ฟอร์มเพิ่มผู้ดูแลระบบใหม่ */}
          <form
            onSubmit={handleAdd}
            className="rounded-2xl border-2 border-gold-200 bg-white p-5 space-y-4"
          >
            <h3 className="font-display text-lg font-bold text-navy-900 flex items-center gap-2">
              <UserPlus className="w-5 h-5 text-gold-600" />
              เพิ่มสิทธิ์แอดมินให้ทีมงานใหม่
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="label-senior text-base">ชื่อ - นามสกุล *</label>
                <input
                  type="text"
                  required
                  className="input-senior py-2.5 text-base"
                  placeholder="เช่น อ.สมศักดิ์ ทีมตัดต่อ"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                />
              </div>

              <div>
                <label className="label-senior text-base">
                  ชื่อผู้ใช้ (Username) หรืออีเมล *
                </label>
                <input
                  type="text"
                  required
                  className="input-senior py-2.5 text-base font-mono"
                  placeholder="เช่น rachen, mos หรือ name@..."
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label className="label-senior text-base">
                กำหนดรหัสผ่าน (อย่างน้อย 6 ตัวอักษร) *
              </label>
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'}
                  required
                  minLength={6}
                  className="input-senior py-2.5 pr-12 text-base"
                  placeholder="ตั้งรหัสผ่านให้เพื่อนร่วมทีม"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-slate-500 hover:text-navy-900"
                >
                  {showPass ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="submit"
                disabled={submitting}
                className="btn-primary py-2.5 px-6 text-base"
              >
                <UserPlus className="w-5 h-5" />
                {submitting ? 'กำลังเพิ่มสิทธิ์...' : 'เพิ่มผู้ดูแลระบบ'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
