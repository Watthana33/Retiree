import React from 'react'

/**
 * ลวดลายพื้นหลังลายก้นหอยบ้านเชียงและลายขิดอีสานสีทองอ่อน (Subtle Watermark)
 * ออกแบบให้จางสบายตาและอยู่ด้านหลังการ์ดสีขาว เพื่อคงความคมชัดในการอ่านสำหรับผู้สูงอายุ (Senior-Friendly UX)
 */
export default function IsanBackgroundPattern() {
  return (
    <div
      aria-hidden="true"
      className="no-print pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      <svg
        className="w-full h-full opacity-[0.16]"
        preserveAspectRatio="xMidYMid slice"
        viewBox="0 0 1440 900"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* ลายก้นหอยมุมซ้ายบน */}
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

        {/* ลายก้นหอยมุมขวาบน */}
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

        {/* ลายก้นหอยมุมซ้ายล่าง (จางกว่าเล็กน้อย) */}
        <path
          d="M-40 760 C40 620 200 630 220 740 C235 815 140 845 110 785"
          stroke="#EAD59E"
          strokeWidth="20"
          strokeLinecap="round"
        />

        {/* ลายก้นหอยมุมขวาล่าง */}
        <path
          d="M1480 760 C1400 620 1240 630 1220 740 C1205 815 1300 845 1330 785"
          stroke="#EAD59E"
          strokeWidth="20"
          strokeLinecap="round"
        />

        {/* ลายผ้าขิดอีสาน (ข้าวหลามตัด) จัดวางสมดุลด้านข้างไม่ทับกลางจอ */}
        {[
          { cx: 110, cy: 420, s: 1.05 },
          { cx: 215, cy: 335, s: 0.72 },
          { cx: 1330, cy: 420, s: 1.05 },
          { cx: 1225, cy: 335, s: 0.72 },
          { cx: 140, cy: 615, s: 0.8 },
          { cx: 1300, cy: 615, s: 0.8 },
        ].map((d, idx) => (
          <g
            key={idx}
            transform={`translate(${d.cx}, ${d.cy}) scale(${d.s})`}
            opacity="0.8"
          >
            <polygon
              points="0,-32 26,0 0,32 -26,0"
              stroke="#C59B38"
              strokeWidth="2.5"
              fill="#FFFDF7"
              fillOpacity="0.45"
            />
            <polygon
              points="0,-19 15,0 0,19 -15,0"
              stroke="#C59B38"
              strokeWidth="2"
              fill="none"
            />
            <polygon points="0,-8 6.5,0 0,8 -6.5,0" fill="#D4B059" />
          </g>
        ))}
      </svg>
    </div>
  )
}
