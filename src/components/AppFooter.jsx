import React, { useState } from 'react'
import { Lock, Phone, Shield, X } from 'lucide-react'
import { mergeUiConfig } from '../lib/themeConfig'

const BINARY_STREAM =
  '01000011 01001111 01001101 01010100 01000101 01000011 01001000  •  01010001010  •  10110010101  •  01000011 01001111 01001101 01010100 01000101 01000011 01001000  •  01010001010  •  10101101001  •  01010001010  •  01000011 01001111 01001101 01010100 01000101 01000011 01001000'

/**
 * ดอกไม้สไตล์กราฟิก (Vector Graphic) ที่ไหวเอนตามสายลมได้ 4 ชนิดตามธีม:
 * - 'banchiang': ดอกบัวแดง
 * - 'orchid': ดอกกล้วยไม้
 * - 'dokjan': ดอกจาน (ทองกวาว)
 * - 'marigold': ดอกดาวเรือง
 */
function GraphicFlower({
  theme = 'banchiang',
  x,
  y,
  scale = 1,
  swayClass = 'lotus-sway-1',
  stemHeight = 56,
  isBud = false,
}) {
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <g className={swayClass}>
        <path
          d={`M0 ${stemHeight} Q-3 ${stemHeight * 0.5} 0 0`}
          stroke={theme === 'dokjan' ? '#4D5D2B' : '#2E6B5E'}
          strokeWidth="3.2"
          strokeLinecap="round"
          fill="none"
        />

        {/* 1. ดอกบัวแดง */}
        {theme === 'banchiang' &&
          (isBud ? (
            <g transform="translate(0, 2)">
              <path d="M0 -24 C-11 -12 -10 2 0 8 C10 2 11 -12 0 -24 Z" fill="#C93B6B" />
              <path d="M0 -20 C-6 -10 -6 1 0 6 C6 1 6 -10 0 -20 Z" fill="#EE729C" />
              <path d="M-8 3 C-3 9 3 9 8 3 C4 10 -4 10 -8 3 Z" fill="#3B826E" />
            </g>
          ) : (
            <g transform="translate(0, 2)">
              <path d="M0 6 C-24 6 -36 -6 -38 -16 C-24 -16 -10 -6 0 6 Z" fill="#D94B7A" />
              <path d="M0 6 C24 6 36 -6 38 -16 C24 -16 10 -6 0 6 Z" fill="#D94B7A" />
              <path d="M0 5 C-18 0 -28 -16 -27 -27 C-14 -24 -4 -12 0 5 Z" fill="#EC6895" />
              <path d="M0 5 C18 0 28 -16 27 -27 C14 -24 4 -12 0 5 Z" fill="#EC6895" />
              <path d="M0 -34 C-11 -20 -11 -4 0 5 C11 -4 11 -20 0 -34 Z" fill="#F48FB1" />
              <path d="M0 -28 C-7 -16 -7 -3 0 4 C7 -3 7 -16 0 -28 Z" fill="#FBC2D4" opacity="0.75" />
              <ellipse cx="0" cy="-2" rx="6.5" ry="4" fill="#E5B94E" />
              <path d="M-11 5 C-4 11 4 11 11 5 C5 12 -5 12 -11 5 Z" fill="#2E6B5E" />
            </g>
          ))}

        {/* 2. ดอกกล้วยไม้ */}
        {theme === 'orchid' &&
          (isBud ? (
            <g transform="translate(0, 0)">
              <ellipse cx="0" cy="-10" rx="8" ry="13" fill="#A21CAF" />
              <ellipse cx="0" cy="-10" rx="4.5" ry="9" fill="#E879F9" />
            </g>
          ) : (
            <g transform="translate(0, -6)">
              <ellipse cx="-18" cy="14" rx="14" ry="5" transform="rotate(-24 -18 14)" fill="#2F855A" />
              <ellipse cx="18" cy="14" rx="14" ry="5" transform="rotate(24 18 14)" fill="#2F855A" />
              <ellipse cx="0" cy="-18" rx="8" ry="16" fill="#A21CAF" />
              <ellipse cx="-18" cy="-4" rx="16" ry="10" transform="rotate(-14 -18 -4)" fill="#C026D3" />
              <ellipse cx="18" cy="-4" rx="16" ry="10" transform="rotate(14 18 -4)" fill="#C026D3" />
              <ellipse cx="-12" cy="12" rx="7" ry="14" transform="rotate(28 -12 12)" fill="#D946EF" />
              <ellipse cx="12" cy="12" rx="7" ry="14" transform="rotate(-28 12 12)" fill="#D946EF" />
              <path d="M-7 0 C-9 13 -5 21 0 22 C5 21 9 13 7 0 Z" fill="#581C87" />
              <circle cx="0" cy="0" r="4.5" fill="#FDE047" />
            </g>
          ))}

        {/* 3. ดอกจาน (ทองกวาว) */}
        {theme === 'dokjan' &&
          (isBud ? (
            <g transform="translate(0, 0)">
              <path d="M0 -20 C-9 -8 -8 4 0 9 C8 4 9 -8 0 -20 Z" fill="#EA580C" />
              <path d="M-6 4 Q0 12 6 4 Z" fill="#713F12" />
            </g>
          ) : (
            <g transform="translate(0, -4)">
              {/* กลีบโค้งทรงดอกจาน 3 กลีบ */}
              <path d="M0 4 C-16 0 -30 -10 -34 -22 C-18 -20 -6 -10 0 4 Z" fill="#EA580C" />
              <path d="M0 4 C16 0 30 -10 34 -22 C18 -20 6 -10 0 4 Z" fill="#F97316" />
              <path d="M0 -30 C-14 -18 -14 0 0 8 C14 0 14 -18 0 -30 Z" fill="#C2410C" />
              <path d="M0 -24 C-8 -14 -8 -2 0 5 C8 -2 8 -14 0 -24 Z" fill="#FB923C" opacity="0.8" />
              <path d="M-9 5 C-4 12 4 12 9 5 C4 9 -4 9 -9 5 Z" fill="#713F12" />
            </g>
          ))}

        {/* 4. ดอกดาวเรือง */}
        {theme === 'marigold' &&
          (isBud ? (
            <g transform="translate(0, 0)">
              <circle cx="0" cy="-8" r="10" fill="#F59E0B" />
              <circle cx="0" cy="-8" r="5" fill="#FDE047" />
              <path d="M-8 0 Q0 10 8 0 Z" fill="#166534" />
            </g>
          ) : (
            <g transform="translate(0, -8)">
              {Array.from({ length: 10 }).map((_, pIdx) => (
                <g key={pIdx} transform={`rotate(${pIdx * 36})`}>
                  <path
                    d="M-4 -6 L-7 -24 L-2 -21 L0 -27 L2 -21 L7 -24 L4 -6 Z"
                    fill={pIdx % 2 === 0 ? '#F59E0B' : '#FBBF24'}
                  />
                </g>
              ))}
              <circle cx="0" cy="0" r="8.5" fill="#B45309" />
              <circle cx="0" cy="0" r="5" fill="#FDE047" />
            </g>
          ))}
      </g>
    </g>
  )
}

function BanChiangPotterySVG({ className = '' }) {
  return (
    <svg
      className={className}
      viewBox="0 0 240 175"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <ellipse cx="72" cy="160" rx="42" ry="7" fill="#1B365D" opacity="0.16" />
      <ellipse cx="168" cy="160" rx="38" ry="7" fill="#1B365D" opacity="0.16" />
      <g>
        <path
          d="M36 74 C22 86 24 126 42 154 C46 160 98 160 102 154 C120 126 122 86 108 74 Z"
          fill="#E3A572"
          stroke="#9C4121"
          strokeWidth="2.5"
        />
        <rect x="34" y="66" width="76" height="10" rx="5" fill="#D5925B" stroke="#9C4121" strokeWidth="2.2" />
        <path d="M36 77 Q72 83 108 77 L107 84 Q72 89 37 84 Z" fill="#B84321" />
        <path
          d="M52 142 C32 126 32 94 58 88 C82 82 100 104 92 126 C86 144 62 146 54 132 C48 120 56 104 70 104 C80 104 84 116 76 123 C70 128 62 122 66 116"
          stroke="#B84321"
          strokeWidth="4.8"
          strokeLinecap="round"
          fill="none"
        />
        <path d="M98 92 C108 100 112 118 104 136" stroke="#B84321" strokeWidth="4" strokeLinecap="round" />
      </g>
      <g>
        <path
          d="M130 22 C136 32 144 44 144 62 L192 62 C192 44 200 32 206 22 Z"
          fill="#E3A572"
          stroke="#9C4121"
          strokeWidth="2.5"
        />
        <ellipse cx="168" cy="22" rx="38" ry="6.5" fill="#D5925B" stroke="#9C4121" strokeWidth="2.2" />
        {[-24, -15, -6, 3, 12, 21].map((dx, i) => (
          <path
            key={i}
            d={`M${168 + dx * 1.15} 28 Q${168 + dx * 0.95} 44 ${168 + dx * 0.85} 62`}
            stroke="#B84321"
            strokeWidth="3"
            strokeLinecap="round"
          />
        ))}
        <path
          d="M144 62 C122 76 122 114 148 130 L188 130 C214 114 214 76 192 62 Z"
          fill="#E3A572"
          stroke="#9C4121"
          strokeWidth="2.5"
        />
        <ellipse cx="168" cy="96" rx="28" ry="26" stroke="#B84321" strokeWidth="3.5" fill="none" />
        <ellipse cx="168" cy="96" rx="20" ry="19" stroke="#B84321" strokeWidth="3.5" fill="none" />
        <ellipse cx="168" cy="96" rx="12" ry="12" stroke="#B84321" strokeWidth="3.2" fill="none" />
        <ellipse cx="168" cy="96" rx="4.5" ry="6" stroke="#B84321" strokeWidth="2.8" fill="none" />
        <path d="M144 64 L192 64" stroke="#B84321" strokeWidth="4" />
        <path
          d="M148 130 C148 142 140 152 132 158 C144 163 192 163 204 158 C196 152 188 142 188 130 Z"
          fill="#E3A572"
          stroke="#9C4121"
          strokeWidth="2.5"
        />
        {[-18, -9, 0, 9, 18].map((dx, i) => (
          <path
            key={i}
            d={`M${168 + dx * 0.8} 131 Q${168 + dx} 145 ${168 + dx * 1.25} 159`}
            stroke="#B84321"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
        ))}
      </g>
    </svg>
  )
}

export default function AppFooter({
  settings,
  onNavigate,
  showAdminLink = false,
}) {
  const [showPrivacy, setShowPrivacy] = useState(false)
  const ui = mergeUiConfig(settings)
  const gTheme = ui.graphic_theme || 'banchiang'
  const contacts = Array.isArray(ui.footer_contacts) ? ui.footer_contacts : []

  const cleanTel = (phone) => String(phone || '').replace(/[^0-9+]/g, '')

  return (
    <footer className="no-print mt-auto relative z-10 overflow-hidden border-t border-gold-200">
      {/* แถบตัวเลขดิจิตอล 01010001010 */}
      <div className="theme-binary-bar w-full overflow-hidden py-2 border-b-2 border-gold-400/60 shadow-inner select-none">
        <div className="whitespace-nowrap text-center font-mono text-[11px] sm:text-xs md:text-sm tracking-[0.16em] sm:tracking-[0.22em] text-gold-100/80 px-2 overflow-hidden">
          {BINARY_STREAM}
        </div>
      </div>

      {/* พื้นที่ Footer หลัก รองรับ Mobile / Tablet / iPad / PC */}
      <div className="relative bg-gradient-to-b from-cream-50 via-gold-50/75 to-gold-100/65 pt-8 sm:pt-10 pb-24 sm:pb-28 md:pb-32 px-4 overflow-hidden">
        {/* เนื้อหาผู้พัฒนาและรายชื่อผู้ดูแลระบบ (เพิ่ม/ลบได้ไม่จำกัดจากหน้า Admin) */}
        <div className="relative z-20 max-w-2xl mx-auto text-center space-y-2.5">
          <div className="inline-flex items-center justify-center gap-2.5 bg-white/85 backdrop-blur-sm px-4 py-1.5 rounded-full border border-gold-200 shadow-sm">
            <img
              src={ui.footer_logo_url || '/logo-ct-01.png'}
              alt="โลโก้แผนกวิชาเทคโนโลยีคอมพิวเตอร์"
              className="w-8 h-8 object-contain"
            />
            <span className="font-display font-bold text-navy-900 tracking-wide text-base sm:text-lg">
              {ui.footer_badge}
            </span>
          </div>

          <div
            className="w-14 h-1 mx-auto rounded-full"
            style={{ backgroundColor: 'var(--theme-accent)' }}
          />

          <p className="font-display font-semibold text-navy-900 text-base sm:text-lg leading-snug px-2">
            {ui.footer_developer}
          </p>

          {/* รายชื่อผู้ดูแลระบบแบบไดนามิก */}
          {contacts.length > 0 && (
            <div className="pt-2 flex flex-col items-center gap-2 text-base sm:text-lg">
              {contacts.map((c, idx) => (
                <React.Fragment key={idx}>
                  {idx > 0 && <div className="w-10 h-0.5 bg-gold-300 rounded-full" />}
                  <div className="flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 text-navy-900">
                    <span className="inline-flex items-center gap-1.5">
                      <Phone className="w-4 h-4 text-gold-600 shrink-0" />
                      <span>{c.name}</span>
                      {c.role && (
                        <span className="text-slate-600 text-sm sm:text-base">
                          ({c.role})
                        </span>
                      )}
                    </span>
                    {c.phone && (
                      <a
                        href={`tel:${cleanTel(c.phone)}`}
                        className="font-display font-bold text-navy-800 hover:text-gold-600 underline decoration-gold-400 underline-offset-4"
                      >
                        {c.phone}
                      </a>
                    )}
                  </div>
                </React.Fragment>
              ))}
            </div>
          )}

          <div className="pt-2 flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
            <button
              type="button"
              onClick={() => setShowPrivacy(true)}
              className="inline-flex items-center gap-1.5 text-sm sm:text-base text-navy-800/80 hover:text-navy-900 underline underline-offset-4 transition-colors"
            >
              <Shield className="w-4 h-4 text-navy-700" />
              นโยบายความเป็นส่วนตัว
            </button>

            {showAdminLink && onNavigate && (
              <button
                type="button"
                onClick={() => onNavigate('/admin')}
                className="inline-flex items-center gap-1.5 text-sm sm:text-base text-slate-500 hover:text-navy-900 transition-colors"
              >
                <Lock className="w-3.5 h-3.5" />
                สำหรับผู้ดูแลระบบ
              </button>
            )}
          </div>
        </div>

        {/* เครื่องปั้นดินเผาบ้านเชียง (แสดงเมื่อเลือกธีมบ้านเชียง) */}
        {gTheme === 'banchiang' && (
          <div className="pointer-events-none absolute right-2 sm:right-6 lg:right-16 bottom-3 sm:bottom-5 z-10 w-24 sm:w-32 md:w-40 lg:w-48 drop-shadow-md opacity-95">
            <BanChiangPotterySVG className="w-full h-auto" />
          </div>
        )}

        {/* แถวดอกไม้ไหวตามสายลม (เวอร์ชันมือถือ < 640px) */}
        <div className="pointer-events-none sm:hidden absolute bottom-0 left-0 right-0 z-10 h-24">
          <svg
            className="w-full h-full overflow-visible"
            viewBox="0 0 420 120"
            preserveAspectRatio="xMidYMax slice"
            fill="none"
          >
            <path d="M0 94 Q105 84 210 94 T420 94 L420 120 L0 120 Z" fill="#D5E0EE" opacity="0.65" />
            <path d="M0 105 Q105 97 210 105 T420 105 L420 120 L0 120 Z" fill="#1B365D" opacity="0.14" />
            <g className="leaf-bob" opacity="0.82">
              <ellipse cx="55" cy="110" rx="34" ry="8" fill="#2F7A67" />
              <ellipse cx="155" cy="113" rx="36" ry="8" fill="#3B8D77" />
              <ellipse cx="265" cy="112" rx="34" ry="8" fill="#2F7A67" />
              <ellipse cx="365" cy="111" rx="32" ry="8" fill="#3B8D77" />
            </g>
            <GraphicFlower theme={gTheme} x={44} y={76} scale={0.62} swayClass="lotus-sway-1" stemHeight={40} />
            <GraphicFlower theme={gTheme} x={96} y={68} scale={0.72} swayClass="lotus-sway-2" stemHeight={48} />
            <GraphicFlower theme={gTheme} x={150} y={84} scale={0.55} swayClass="lotus-sway-3" stemHeight={34} isBud />
            <GraphicFlower theme={gTheme} x={215} y={82} scale={0.58} swayClass="lotus-sway-4" stemHeight={36} />
            <GraphicFlower theme={gTheme} x={275} y={86} scale={0.52} swayClass="lotus-sway-1" stemHeight={32} isBud />
            <GraphicFlower theme={gTheme} x={335} y={76} scale={0.62} swayClass="lotus-sway-2" stemHeight={42} />
          </svg>
        </div>

        {/* แถวดอกไม้ไหวตามสายลม (เวอร์ชัน Tablet / iPad / PC >= 640px) */}
        <div className="pointer-events-none hidden sm:block absolute bottom-0 left-0 right-0 z-10 h-28 md:h-32 lg:h-36">
          <svg
            className="w-full h-full overflow-visible"
            viewBox="0 0 1440 165"
            preserveAspectRatio="xMidYMax slice"
            fill="none"
          >
            <path
              d="M0 132 Q180 120 360 132 T720 132 T1080 132 T1440 132 L1440 165 L0 165 Z"
              fill="#D5E0EE"
              opacity="0.65"
            />
            <path
              d="M0 145 Q240 135 480 145 T960 145 T1440 145 L1440 165 L0 165 Z"
              fill="#1B365D"
              opacity="0.14"
            />
            <g className="leaf-bob" opacity="0.82">
              <ellipse cx="95" cy="150" rx="44" ry="11" fill="#2F7A67" />
              <ellipse cx="220" cy="154" rx="50" ry="12" fill="#3B8D77" />
              <ellipse cx="385" cy="152" rx="42" ry="10" fill="#2F7A67" />
              <ellipse cx="560" cy="156" rx="46" ry="10" fill="#3B8D77" opacity="0.7" />
              <ellipse cx="890" cy="156" rx="46" ry="10" fill="#3B8D77" opacity="0.7" />
              <ellipse cx="1070" cy="152" rx="44" ry="11" fill="#2F7A67" />
              <ellipse cx="1235" cy="154" rx="52" ry="12" fill="#3B8D77" />
              <ellipse cx="1370" cy="150" rx="42" ry="11" fill="#2F7A67" />
            </g>

            <GraphicFlower theme={gTheme} x={72} y={108} scale={0.78} swayClass="lotus-sway-1" stemHeight={52} />
            <GraphicFlower theme={gTheme} x={148} y={92} scale={0.92} swayClass="lotus-sway-2" stemHeight={68} />
            <GraphicFlower theme={gTheme} x={218} y={114} scale={0.72} swayClass="lotus-sway-3" stemHeight={46} />
            <GraphicFlower theme={gTheme} x={272} y={122} scale={0.68} swayClass="lotus-sway-4" stemHeight={38} isBud />
            <GraphicFlower theme={gTheme} x={360} y={114} scale={0.76} swayClass="lotus-sway-2" stemHeight={46} />
            <GraphicFlower theme={gTheme} x={485} y={120} scale={0.68} swayClass="lotus-sway-3" stemHeight={42} />
            <GraphicFlower theme={gTheme} x={575} y={126} scale={0.6} swayClass="lotus-sway-1" stemHeight={34} isBud />
            <GraphicFlower theme={gTheme} x={865} y={126} scale={0.6} swayClass="lotus-sway-2" stemHeight={34} isBud />
            <GraphicFlower theme={gTheme} x={955} y={118} scale={0.7} swayClass="lotus-sway-4" stemHeight={44} />
            <GraphicFlower theme={gTheme} x={1085} y={114} scale={0.74} swayClass="lotus-sway-1" stemHeight={46} />
            <GraphicFlower theme={gTheme} x={1165} y={122} scale={0.66} swayClass="lotus-sway-3" stemHeight={38} isBud />
            <GraphicFlower theme={gTheme} x={1245} y={104} scale={0.82} swayClass="lotus-sway-2" stemHeight={56} />
            <GraphicFlower theme={gTheme} x={1355} y={112} scale={0.76} swayClass="lotus-sway-4" stemHeight={48} />
          </svg>
        </div>
      </div>

      {/* Modal นโยบายความเป็นส่วนตัว (PDPA) */}
      {showPrivacy && (
        <div className="fixed inset-0 z-50 bg-navy-900/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
          <div className="w-full max-w-lg max-h-[88dvh] overflow-y-auto card-elegant p-5 sm:p-7 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-gold-200 pb-3">
              <h3 className="font-display text-xl font-bold text-navy-900 flex items-center gap-2">
                <Shield className="w-6 h-6 text-gold-600" />
                นโยบายความเป็นส่วนตัว (PDPA)
              </h3>
              <button
                type="button"
                onClick={() => setShowPrivacy(false)}
                className="p-1.5 rounded-lg hover:bg-cream-100 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="text-base text-slate-700 space-y-3 leading-relaxed">
              <p>
                ข้อมูลส่วนตัว ประวัติการทำงาน และภาพถ่ายทั้งหมดที่ท่านกรอกในระบบนี้
                จะถูกนำไปใช้เพื่อการจัดทำ <strong>วิดีโอมุทิตาจิตและสื่อเชิดชูเกียรติในงานเกษียณอายุ</strong> ของวิทยาลัยเทคนิคอุดรธานีเท่านั้น
              </p>
              <p>
                ผู้เกษียณแต่ละท่านสามารถเข้าถึงได้เฉพาะข้อมูลของตนเอง และมีเพียงผู้ดูแลระบบ/ทีมงานตัดต่อที่ได้รับมอบหมายเท่านั้นที่สามารถดาวน์โหลดข้อมูลไปจัดทำวิดีโอได้
              </p>
              <p>
                เมื่อเสร็จสิ้นการจัดงานประจำปีแล้ว ผู้ดูแลระบบจะดำเนินการลบบัญชีผู้ใช้และไฟล์ภาพถ่ายทั้งหมดออกจากระบบเพื่อรักษาความเป็นส่วนตัวของทุกท่านตาม พ.ร.บ. คุ้มครองข้อมูลส่วนบุคคล (PDPA) ครับ
              </p>
            </div>
            <div className="text-right pt-2">
              <button
                type="button"
                onClick={() => setShowPrivacy(false)}
                className="btn-primary py-2.5 px-6 text-base"
              >
                รับทราบ
              </button>
            </div>
          </div>
        </div>
      )}
    </footer>
  )
}
