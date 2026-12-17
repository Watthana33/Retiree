import React, { useEffect, useState } from 'react'
import { ArrowUp } from 'lucide-react'

/**
 * ปุ่มลอย "ขึ้นด้านบน" (Back to Top) สำหรับทุกอุปกรณ์ (Mobile, Tablet, iPad, PC)
 * จะปรากฏขึ้นอัตโนมัติเมื่อเลื่อนหน้าจอลงเกิน 260px และกดเพื่อเลื่อนกลับขึ้นบนสุดอย่างนุ่มนวล
 */
export default function ScrollToTopButton() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > 260)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  if (!visible) return null

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      aria-label="กลับขึ้นด้านบนสุด"
      className="no-print fixed bottom-5 right-4 sm:bottom-7 sm:right-6 z-40 inline-flex items-center gap-1.5 rounded-full bg-navy-800/95 hover:bg-navy-900 text-white border-2 border-gold-400 px-4 py-3 shadow-xl backdrop-blur-sm transition-all active:scale-95 font-display font-semibold text-sm sm:text-base"
    >
      <ArrowUp className="w-5 h-5 text-gold-300" />
      <span>ขึ้นด้านบน</span>
    </button>
  )
}
