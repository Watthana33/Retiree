import React from 'react'
import IsanBackgroundPattern from './IsanBackgroundPattern'

/**
 * Custom Splash / Preloader แบบเฉพาะตัวสำหรับงานเกษียณอายุ:
 * "กลีบบัวทองผลิบาน + แถบฟิล์มวิดีโอมุทิตาจิต" (Blooming Golden Lotus & Tribute Filmstrip)
 */
export default function TributeLoader({
  message = 'กำลังจัดเตรียมพื้นที่แห่งความทรงจำ...',
  logoUrl = '/logo-technic.png',
}) {
  return (
    <div
      className="relative min-h-screen flex flex-col items-center justify-center p-6 overflow-hidden"
      style={{ backgroundColor: 'var(--theme-bg, #FDFBF7)' }}
    >
      <IsanBackgroundPattern />

      <div className="relative z-10 flex flex-col items-center text-center max-w-md">
        {/* วงแหวนกลีบบัวทองผลิบานล้อมรอบตราสัญลักษณ์ */}
        <div className="relative w-36 h-36 flex items-center justify-center mb-6">
          {/* วงแหวนแสงสีทองหมุนช้าๆ */}
          <svg
            className="absolute inset-0 w-full h-full animate-loader-orbit"
            viewBox="0 0 160 160"
            fill="none"
          >
            <circle
              cx="80"
              cy="80"
              r="72"
              stroke="#EAD59E"
              strokeWidth="2"
              strokeDasharray="10 10"
            />
            <circle cx="80" cy="8" r="5" fill="#C59B38" />
            <circle cx="152" cy="80" r="3.5" fill="#1B365D" opacity="0.65" />
            <circle cx="80" cy="152" r="5" fill="#D94B7A" opacity="0.8" />
            <circle cx="8" cy="80" r="3.5" fill="#C59B38" opacity="0.7" />
          </svg>

          {/* กลีบบัว 8 กลีบค่อยๆ ขยับหายใจเหมือนกำลังผลิบาน */}
          <svg
            className="absolute inset-2 w-[calc(100%-1rem)] h-[calc(100%-1rem)] animate-petal-breathe"
            viewBox="0 0 140 140"
            fill="none"
          >
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
              <g key={deg} transform={`rotate(${deg} 70 70)`}>
                <path
                  d="M70 8 C62 24 62 36 70 44 C78 36 78 24 70 8 Z"
                  fill={deg % 90 === 0 ? '#D94B7A' : '#E5B94E'}
                  opacity={deg % 90 === 0 ? '0.32' : '0.42'}
                />
              </g>
            ))}
          </svg>

          {/* ตราสัญลักษณ์ตรงกลาง */}
          <div className="relative w-20 h-20 rounded-full bg-white p-1.5 shadow-lg border-2 border-gold-400 flex items-center justify-center">
            <img
              src={logoUrl}
              alt="กำลังโหลดระบบ"
              className="w-full h-full object-contain rounded-full"
            />
          </div>
        </div>

        {/* ข้อความสถานะอบอุ่น */}
        <p className="font-display text-xl sm:text-2xl font-bold text-navy-900 mb-1.5">
          {message}
        </p>
        <p className="text-sm sm:text-base text-slate-600 mb-5">
          ระบบรวบรวมข้อมูลและภาพถ่ายงานเกษียณอายุ
        </p>

        {/* แถบฟิล์มวิดีโอมุทิตาจิตเคลื่อนไหว (แทน Progress Bar ทั่วไป) */}
        <div className="w-60 sm:w-72 h-7 rounded-lg bg-navy-900 border-2 border-gold-400/80 overflow-hidden shadow-md relative flex items-center">
          <div className="animate-filmstrip items-center">
            {[0, 1].map((dup) => (
              <div key={dup} className="flex items-center gap-2 px-1.5">
                {Array.from({ length: 8 }).map((_, idx) => (
                  <div
                    key={`${dup}-${idx}`}
                    className="w-7 h-4 rounded-[3px] bg-gradient-to-br from-gold-100/90 to-gold-400/80 border border-gold-200/70 flex items-center justify-center"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-navy-800/40" />
                  </div>
                ))}
              </div>
            ))}
          </div>
          {/* แสงเงาขอบซ้ายขวาให้ดูมีมิติ */}
          <div className="pointer-events-none absolute inset-y-0 left-0 w-6 bg-gradient-to-r from-navy-900 to-transparent" />
          <div className="pointer-events-none absolute inset-y-0 right-0 w-6 bg-gradient-to-l from-navy-900 to-transparent" />
        </div>
      </div>
    </div>
  )
}
