import React, { useState } from 'react'
import { ArrowLeft, Eye, EyeOff, KeyRound, ShieldCheck } from 'lucide-react'
import { loginAdmin, loginRetiree } from '../lib/dataService'
import AppFooter from './AppFooter'
import IsanBackgroundPattern from './IsanBackgroundPattern'
import { mergeUiConfig } from '../lib/themeConfig'

export default function LoginView({
  portal = 'retiree', // 'retiree' (/) | 'admin' (/admin)
  settings,
  onLoginSuccess,
  onNavigate,
}) {
  const isAdminPortal = portal === 'admin'
  const ui = mergeUiConfig(settings)
  const [username, setUsername] = useState('')
  const [pin, setPin] = useState('')
  const [adminEmail, setAdminEmail] = useState('')
  const [adminPassword, setAdminPassword] = useState('')
  const [showSecret, setShowSecret] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const session = isAdminPortal
        ? await loginAdmin(adminEmail, adminPassword)
        : await loginRetiree(username, pin)
      onLoginSuccess(session)
    } catch (err) {
      setError(err.message || 'เข้าสู่ระบบไม่สำเร็จ กรุณาลองใหม่อีกครั้ง')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      className="relative min-h-screen flex flex-col"
      style={{ backgroundColor: 'var(--theme-bg)' }}
    >
      {ui.show_bg_pattern && <IsanBackgroundPattern theme={ui.graphic_theme} />}

      <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 py-8 sm:py-12">
        {/* Header Badge with Official Logo */}
        <div className="text-center max-w-2xl mb-7 sm:mb-8">
          <div className="inline-flex items-center justify-center w-32 h-32 sm:w-36 sm:h-36 rounded-full bg-white shadow-xl mb-5 p-2 border-2 border-gold-400/80 ring-[6px] ring-gold-100/90">
            <img
              src={ui.logo_url || '/logo-technic.png'}
              alt="ตราสัญลักษณ์หน่วยงาน"
              className="w-full h-full object-contain rounded-full"
            />
          </div>

          <p
            className="font-display font-semibold tracking-wide text-sm sm:text-base mb-1.5"
            style={{ color: 'var(--theme-accent-dark)' }}
          >
            {isAdminPortal
              ? 'ADMINISTRATOR PORTAL • สำหรับผู้ดูแลระบบ'
              : ui.site_badge}
          </p>
          <h1
            className="font-display text-xl sm:text-3xl font-bold leading-snug"
            style={{ color: 'var(--theme-primary-dark)' }}
          >
            {isAdminPortal ? (
              <>
                เข้าสู่ระบบจัดการข้อมูล
                <br />
                <span className="whitespace-nowrap">งานเกษียณอายุ</span>
              </>
            ) : (
              <>
                <span className="block">{ui.site_title}</span>
                <span className="block whitespace-nowrap text-[0.92em] sm:text-[1em]">
                  {ui.site_subtitle}
                </span>
              </>
            )}
          </h1>
          {settings?.event_title && (
            <p
              className="mt-2 text-base sm:text-lg font-medium"
              style={{ color: 'var(--theme-primary)' }}
            >
              {settings.event_title}
            </p>
          )}
        </div>

        {/* Main Login Card */}
        <div className="w-full max-w-lg card-elegant p-6 sm:p-8 shadow-lg">
          <form onSubmit={handleSubmit} className="space-y-5">
            {!isAdminPortal ? (
              <>
                <div className="rounded-xl bg-gold-50 border border-gold-200 px-4 py-3 text-base text-navy-800 leading-relaxed">
                  {ui.login_notice}
                </div>

                <div>
                  <label className="label-senior" htmlFor="retiree-username">
                    รหัสผู้ใช้ (Username)
                  </label>
                  <input
                    id="retiree-username"
                    type="text"
                    autoComplete="username"
                    className="input-senior"
                    placeholder="เช่น somchai หรือ retire01"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                  />
                </div>

                <div>
                  <label className="label-senior" htmlFor="retiree-pin">
                    รหัส PIN (6 หลัก)
                  </label>
                  <div className="relative">
                    <input
                      id="retiree-pin"
                      type={showSecret ? 'text' : 'password'}
                      inputMode="numeric"
                      autoComplete="current-password"
                      className="input-senior pr-14 tracking-widest"
                      placeholder="กรอกรหัสตัวเลข 6 หลัก"
                      value={pin}
                      onChange={(e) => setPin(e.target.value)}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowSecret((v) => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-2 text-slate-500 hover:text-navy-800"
                      aria-label={showSecret ? 'ซ่อนรหัส' : 'แสดงรหัส'}
                    >
                      {showSecret ? (
                        <EyeOff className="w-6 h-6" />
                      ) : (
                        <Eye className="w-6 h-6" />
                      )}
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="flex items-center gap-2.5 rounded-xl bg-navy-50 border border-navy-100 px-4 py-3 text-base text-navy-900">
                  <ShieldCheck className="w-6 h-6 text-navy-700 shrink-0" />
                  <span>
                    สำหรับผู้ดูแลระบบและทีมงานตัดต่อวิดีโอเท่านั้น
                  </span>
                </div>

                <div>
                  <label className="label-senior" htmlFor="admin-email">
                    ชื่อผู้ใช้ (Username) หรืออีเมลผู้ดูแลระบบ
                  </label>
                  <input
                    id="admin-email"
                    type="text"
                    autoComplete="username"
                    className="input-senior"
                    placeholder="เช่น rachen, mos หรือ watthana@udontech.ac.th"
                    value={adminEmail}
                    onChange={(e) => setAdminEmail(e.target.value)}
                    required
                  />
                </div>

                <div>
                  <label className="label-senior" htmlFor="admin-pass">
                    รหัสผ่าน
                  </label>
                  <div className="relative">
                    <input
                      id="admin-pass"
                      type={showSecret ? 'text' : 'password'}
                      autoComplete="current-password"
                      className="input-senior pr-14"
                      placeholder="กรอกรหัสผ่านผู้ดูแลระบบ"
                      value={adminPassword}
                      onChange={(e) => setAdminPassword(e.target.value)}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowSecret((v) => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-2 text-slate-500 hover:text-navy-800"
                      aria-label={showSecret ? 'ซ่อนรหัสผ่าน' : 'แสดงรหัสผ่าน'}
                    >
                      {showSecret ? (
                        <EyeOff className="w-6 h-6" />
                      ) : (
                        <Eye className="w-6 h-6" />
                      )}
                    </button>
                  </div>
                </div>
              </>
            )}

            {error && (
              <div className="rounded-xl bg-red-50 border-2 border-red-200 px-4 py-3 text-base text-red-700 font-medium">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full py-4 text-xl"
            >
              <KeyRound className="w-6 h-6" />
              {loading ? 'กำลังตรวจสอบข้อมูล...' : 'เข้าสู่ระบบ'}
            </button>

            {isAdminPortal && (
              <div className="pt-2 text-center">
                <button
                  type="button"
                  onClick={() => onNavigate?.('/')}
                  className="inline-flex items-center gap-1.5 text-base text-slate-600 hover:text-navy-900 font-medium"
                >
                  <ArrowLeft className="w-4 h-4" />
                  กลับไปหน้าเข้าสู่ระบบสำหรับผู้เกษียณ
                </button>
              </div>
            )}
          </form>
        </div>

        {!isAdminPortal && (
          <p className="mt-6 text-base text-slate-500 text-center max-w-md">
            หากจำรหัสผู้ใช้หรือรหัส PIN ไม่ได้ สามารถติดต่อผู้ดูแลระบบตามหมายเลขด้านล่างได้ตลอดเวลาครับ
          </p>
        )}
      </div>

      <AppFooter
        settings={settings}
        onNavigate={onNavigate}
        showAdminLink={!isAdminPortal}
      />
    </div>
  )
}
