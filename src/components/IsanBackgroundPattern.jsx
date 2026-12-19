import React from 'react'

/**
 * ลวดลายพื้นหลังกราฟิกแบบจางสบายตา (Subtle Watermark — 4 ธีมเลือกได้จากหลังบ้าน)
 * วางเฉพาะขอบซ้าย–ขวาเพื่อไม่ให้รกและคงความคมชัดในการอ่านสำหรับผู้สูงอายุ (Senior-Friendly UX)
 *
 * theme: 'banchiang' | 'orchid' | 'dokjan' | 'marigold'
 */
export default function IsanBackgroundPattern({ theme = 'banchiang' }) {
  return (
    <div
      aria-hidden="true"
      className="no-print pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* 1. ลายก้นหอยบ้านเชียง & ลายผ้าขิด (ค่าเริ่มต้น) */}
      {theme === 'banchiang' && (
        <svg
          className="w-full h-full opacity-[0.16]"
          preserveAspectRatio="xMidYMid slice"
          viewBox="0 0 1440 900"
          fill="none"
        >
          <path
            d="M-50 220 C30 40 240 40 270 185 C292 285 165 330 120 245 C90 185 155 140 195 182"
            stroke="#D4B059"
            strokeWidth="24"
            strokeLinecap="round"
          />
          <path
            d="M195 -30 C305 45 360 175 310 290"
            stroke="#EAD59E"
            strokeWidth="18"
            strokeLinecap="round"
          />
          <path
            d="M1490 220 C1410 40 1200 40 1170 185 C1148 285 1275 330 1320 245 C1350 185 1285 140 1245 182"
            stroke="#D4B059"
            strokeWidth="24"
            strokeLinecap="round"
          />
          <path
            d="M1245 -30 C1135 45 1080 175 1130 290"
            stroke="#EAD59E"
            strokeWidth="18"
            strokeLinecap="round"
          />
          <path
            d="M-40 760 C40 620 200 630 220 740 C235 815 140 845 110 785"
            stroke="#EAD59E"
            strokeWidth="20"
            strokeLinecap="round"
          />
          <path
            d="M1480 760 C1400 620 1240 630 1220 740 C1205 815 1300 845 1330 785"
            stroke="#EAD59E"
            strokeWidth="20"
            strokeLinecap="round"
          />
          {[
            { cx: 110, cy: 420, s: 1.05 },
            { cx: 215, cy: 335, s: 0.72 },
            { cx: 1330, cy: 420, s: 1.05 },
            { cx: 1225, cy: 335, s: 0.72 },
            { cx: 140, cy: 615, s: 0.8 },
            { cx: 1300, cy: 615, s: 0.8 },
          ].map((d, idx) => (
            <g key={idx} transform={`translate(${d.cx}, ${d.cy}) scale(${d.s})`} opacity="0.8">
              <polygon points="0,-32 26,0 0,32 -26,0" stroke="#C59B38" strokeWidth="2.5" fill="#FFFDF7" fillOpacity="0.45" />
              <polygon points="0,-19 15,0 0,19 -15,0" stroke="#C59B38" strokeWidth="2" fill="none" />
              <polygon points="0,-8 6.5,0 0,8 -6.5,0" fill="#D4B059" />
            </g>
          ))}
        </svg>
      )}

      {/* 2. ลายกราฟิกดอกกล้วยไม้ (Orchid Elegance) */}
      {theme === 'orchid' && (
        <svg
          className="w-full h-full opacity-[0.15]"
          preserveAspectRatio="xMidYMid slice"
          viewBox="0 0 1440 900"
          fill="none"
        >
          {/* กิ่งกล้วยไม้โค้งอ่อนช้อย ซ้าย & ขวา */}
          <path d="M-20 80 Q140 160 190 360 T110 720" stroke="#9B59B6" strokeWidth="6" strokeLinecap="round" opacity="0.6" />
          <path d="M1460 80 Q1300 160 1250 360 T1330 720" stroke="#9B59B6" strokeWidth="6" strokeLinecap="round" opacity="0.6" />

          {[
            { cx: 135, cy: 210, s: 1.35, r: -14 },
            { cx: 185, cy: 430, s: 1.0, r: 16 },
            { cx: 115, cy: 640, s: 1.15, r: -8 },
            { cx: 1305, cy: 210, s: 1.35, r: 14 },
            { cx: 1255, cy: 430, s: 1.0, r: -16 },
            { cx: 1325, cy: 640, s: 1.15, r: 8 },
          ].map((o, idx) => (
            <g key={idx} transform={`translate(${o.cx}, ${o.cy}) rotate(${o.r}) scale(${o.s})`}>
              {/* ใบกล้วยไม้ */}
              <ellipse cx="-44" cy="24" rx="34" ry="12" transform="rotate(-25 -44 24)" fill="#6C9A6E" opacity="0.45" />
              <ellipse cx="44" cy="-22" rx="32" ry="11" transform="rotate(-20 44 -22)" fill="#6C9A6E" opacity="0.45" />
              {/* กลีบดอกกล้วยไม้ 5 กลีบ */}
              <ellipse cx="0" cy="-34" rx="14" ry="30" fill="#A855F7" opacity="0.55" />
              <ellipse cx="-32" cy="-6" rx="28" ry="17" transform="rotate(-14 -32 -6)" fill="#C084FC" opacity="0.65" />
              <ellipse cx="32" cy="-6" rx="28" ry="17" transform="rotate(14 32 -6)" fill="#C084FC" opacity="0.65" />
              <ellipse cx="-20" cy="26" rx="13" ry="25" transform="rotate(28 -20 26)" fill="#A855F7" opacity="0.5" />
              <ellipse cx="20" cy="26" rx="13" ry="25" transform="rotate(-28 20 26)" fill="#A855F7" opacity="0.5" />
              {/* ปากดอกสีม่วงเข้ม + เกสรทอง */}
              <path d="M-12 2 C-16 24 -8 38 0 40 C8 38 16 24 12 2 Z" fill="#6B21A8" opacity="0.7" />
              <circle cx="0" cy="4" r="7" fill="#E5B94E" />
            </g>
          ))}
        </svg>
      )}

      {/* 3. ลายกราฟิกดอกจาน / ทองกวาว (Isan Blossom) */}
      {theme === 'dokjan' && (
        <svg
          className="w-full h-full opacity-[0.15]"
          preserveAspectRatio="xMidYMid slice"
          viewBox="0 0 1440 900"
          fill="none"
        >
          <path d="M-20 120 Q120 200 170 420 T95 760" stroke="#9A3412" strokeWidth="6" strokeLinecap="round" opacity="0.5" />
          <path d="M1460 120 Q1320 200 1270 420 T1345 760" stroke="#9A3412" strokeWidth="6" strokeLinecap="round" opacity="0.5" />

          {[
            { cx: 140, cy: 230, s: 1.3, r: -10 },
            { cx: 175, cy: 470, s: 1.0, r: 12 },
            { cx: 120, cy: 690, s: 1.1, r: -15 },
            { cx: 1300, cy: 230, s: 1.3, r: 10 },
            { cx: 1265, cy: 470, s: 1.0, r: -12 },
            { cx: 1320, cy: 690, s: 1.1, r: 15 },
          ].map((f, idx) => (
            <g key={idx} transform={`translate(${f.cx}, ${f.cy}) rotate(${f.r}) scale(${f.s})`}>
              {/* ช่อดอกจาน 3 ดอกโค้งทรงนกแก้ว */}
              <path d="M0 -30 C-18 -10 -44 -2 -52 14 C-32 22 -10 14 2 -4 Z" fill="#EA580C" opacity="0.7" />
              <path d="M0 -30 C18 -10 44 -2 52 14 C32 22 10 14 -2 -4 Z" fill="#F97316" opacity="0.65" />
              <path d="M-10 -22 C-24 2 -14 34 0 46 C14 34 24 2 10 -22 Z" fill="#C2410C" opacity="0.75" />
              <path d="M-12 -32 Q0 -44 12 -32 Q0 -20 -12 -32 Z" fill="#7C2D12" opacity="0.7" />
            </g>
          ))}
        </svg>
      )}

      {/* 4. ลายกราฟิกดอกดาวเรือง (Golden Marigold) */}
      {theme === 'marigold' && (
        <svg
          className="w-full h-full opacity-[0.16]"
          preserveAspectRatio="xMidYMid slice"
          viewBox="0 0 1440 900"
          fill="none"
        >
          {[
            { cx: 125, cy: 195, s: 1.35 },
            { cx: 205, cy: 410, s: 0.92 },
            { cx: 120, cy: 650, s: 1.15 },
            { cx: 1315, cy: 195, s: 1.35 },
            { cx: 1235, cy: 410, s: 0.92 },
            { cx: 1320, cy: 650, s: 1.15 },
          ].map((m, idx) => (
            <g key={idx} transform={`translate(${m.cx}, ${m.cy}) scale(${m.s})`}>
              {/* กลีบดอกดาวเรือง 10 กลีบเรียงวงกลม */}
              {Array.from({ length: 10 }).map((_, pIdx) => (
                <g key={pIdx} transform={`rotate(${pIdx * 36})`}>
                  <path
                    d="M-8 -14 L-12 -46 L-4 -42 L0 -52 L4 -42 L12 -46 L8 -14 Z"
                    fill={pIdx % 2 === 0 ? '#F59E0B' : '#D97706'}
                    opacity="0.65"
                  />
                </g>
              ))}
              <circle cx="0" cy="0" r="16" fill="#B45309" opacity="0.6" />
              <circle cx="0" cy="0" r="9" fill="#FDE68A" opacity="0.85" />
            </g>
          ))}
        </svg>
      )}
    </div>
  )
}
