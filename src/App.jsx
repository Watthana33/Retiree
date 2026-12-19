import React, { useEffect, useState } from 'react'
import {
  getCurrentSession,
  getRetireeByUserId,
  getSettings,
  logout,
} from './lib/dataService'
import LoginView from './components/LoginView'
import RetireeForm from './components/RetireeForm'
import AdminDashboard from './components/AdminDashboard'
import ScrollToTopButton from './components/ScrollToTopButton'
import TributeLoader from './components/TributeLoader'
import { applyThemeConfig } from './lib/themeConfig'

function isAdminPath(pathname) {
  return pathname === '/admin' || pathname.startsWith('/admin/')
}

export default function App() {
  const [pathname, setPathname] = useState(() => window.location.pathname)
  const [initializing, setInitializing] = useState(true)
  const [session, setSession] = useState(null)
  const [settings, setSettings] = useState(null)
  const [retireeRecord, setRetireeRecord] = useState(null)
  const [loadError, setLoadError] = useState('')

  const navigate = (to) => {
    if (window.location.pathname !== to) {
      window.history.pushState({}, '', to)
    }
    setPathname(to)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  useEffect(() => {
    const onPopState = () => setPathname(window.location.pathname)
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  const bootstrap = async () => {
    setInitializing(true)
    setLoadError('')
    try {
      const [currentSettings, currentSession] = await Promise.all([
        getSettings(),
        getCurrentSession(),
      ])
      setSettings(currentSettings)
      applyThemeConfig(currentSettings)
      setSession(currentSession)

      if (currentSession?.role === 'retiree') {
        const rec = await getRetireeByUserId(currentSession.userId)
        setRetireeRecord(rec)
      } else {
        setRetireeRecord(null)
      }
    } catch (err) {
      setLoadError(err.message || 'ไม่สามารถเชื่อมต่อระบบได้')
    } finally {
      setInitializing(false)
    }
  }

  useEffect(() => {
    bootstrap()
  }, [])

  // หากล็อกอินเป็น Admin อยู่แล้วให้ปรับ URL เป็น /admin เสมอเพื่อไม่ให้สับสน
  useEffect(() => {
    if (session?.role === 'admin' && !isAdminPath(pathname)) {
      window.history.replaceState({}, '', '/admin')
      setPathname('/admin')
    }
  }, [session, pathname])

  const handleLoginSuccess = async (newSession) => {
    setSession(newSession)
    if (newSession.role === 'retiree') {
      const rec = await getRetireeByUserId(newSession.userId)
      setRetireeRecord(rec)
      navigate('/')
    } else {
      setRetireeRecord(null)
      navigate('/admin')
    }
  }

  const handleLogout = async () => {
    const wasAdmin = session?.role === 'admin'
    await logout()
    setSession(null)
    setRetireeRecord(null)
    navigate(wasAdmin ? '/admin' : '/')
  }

  const onAdminRoute = isAdminPath(pathname)

  if (initializing) {
    return (
      <TributeLoader
        message="กำลังจัดเตรียมพื้นที่แห่งความทรงจำ..."
        logoUrl={settings?.ui_config?.logo_url || '/logo-technic.png'}
      />
    )
  }

  if (loadError) {
    return (
      <div className="min-h-screen bg-cream-50 flex flex-col items-center justify-center p-6 text-center">
        <div className="card-elegant max-w-md p-8 space-y-4">
          <h1 className="font-display text-2xl font-bold text-red-700">
            เกิดข้อผิดพลาดในการเชื่อมต่อ
          </h1>
          <p className="text-slate-700">{loadError}</p>
          <button type="button" onClick={bootstrap} className="btn-primary w-full">
            ลองใหม่อีกครั้ง
          </button>
        </div>
      </div>
    )
  }

  // ยังไม่ได้เข้าสู่ระบบ -> แยกหน้า Login ตามเส้นทาง / (ผู้เกษียณ) และ /admin (ผู้ดูแลระบบ)
  if (!session) {
    return (
      <>
        <LoginView
          portal={onAdminRoute ? 'admin' : 'retiree'}
          settings={settings}
          onLoginSuccess={handleLoginSuccess}
          onNavigate={navigate}
        />
        <ScrollToTopButton />
      </>
    )
  }

  // เข้าสู่ระบบในฐานะ Admin
  if (session.role === 'admin') {
    return (
      <>
        <AdminDashboard
          currentUserId={session.userId}
          settings={settings}
          onSettingsChanged={(next) => {
            setSettings(next)
            applyThemeConfig(next)
          }}
          onLogout={handleLogout}
          onNavigate={navigate}
        />
        <ScrollToTopButton />
      </>
    )
  }

  // เข้าสู่ระบบในฐานะผู้เกษียณ
  if (!retireeRecord) {
    return (
      <div className="min-h-screen bg-cream-50 flex flex-col items-center justify-center p-6 text-center">
        <div className="card-elegant max-w-md p-8 space-y-4">
          <h1 className="font-display text-2xl font-bold text-navy-900">
            ไม่พบข้อมูลบัญชีผู้เกษียณ
          </h1>
          <p className="text-slate-600">
            กรุณาติดต่อผู้ดูแลระบบเพื่อตรวจสอบบัญชีของท่านครับ
          </p>
          <button type="button" onClick={handleLogout} className="btn-primary w-full">
            กลับหน้าเข้าสู่ระบบ
          </button>
        </div>
      </div>
    )
  }

  return (
    <>
      <RetireeForm
        retiree={retireeRecord}
        settings={settings}
        onUpdated={setRetireeRecord}
        onLogout={handleLogout}
        onNavigate={navigate}
      />
      <ScrollToTopButton />
    </>
  )
}
