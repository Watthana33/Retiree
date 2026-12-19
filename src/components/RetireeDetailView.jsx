import React, { useState } from 'react'
import {
  ArrowLeft,
  Camera,
  FileSpreadsheet,
  FolderArchive,
  Printer,
  User,
  Briefcase,
  Heart,
  CheckCircle2,
  Clock,
} from 'lucide-react'
import {
  downloadRetireePhotosZip,
  exportRetireesToExcel,
} from '../lib/exportUtils'
import { formatDateTimeThai, formatThaiDate } from '../lib/thaiDate'
import { getAllCustomFields } from '../lib/formSchema'
import { sanitizeExternalUrl } from '../lib/supabase'
import AppFooter from './AppFooter'

export default function RetireeDetailView({ retiree, settings, onBack }) {
  const [downloadingZip, setDownloadingZip] = useState(false)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')

  const fullName = `${retiree.prefix || ''}${
    retiree.full_name_th || retiree.display_label || retiree.username
  }`
  const memories = Array.isArray(retiree.memory_photos) ? retiree.memory_photos : []
  const totalPhotos = (retiree.portrait_photo?.url ? 1 : 0) + memories.length

  const handleDownloadZip = async () => {
    setDownloadingZip(true)
    setError('')
    setNotice('')
    try {
      const count = await downloadRetireePhotosZip(retiree)
      setNotice(`ดาวน์โหลดไฟล์ ZIP รูปภาพทั้งหมด (${count} รูป + ไฟล์คำบรรยาย) เรียบร้อยแล้ว`)
    } catch (err) {
      setError(err.message || 'ไม่สามารถสร้างไฟล์ ZIP ได้')
    } finally {
      setDownloadingZip(false)
    }
  }

  const handleExportExcel = () => {
    const safeName = (retiree.full_name_th || retiree.username || 'retiree').replace(
      /[\\/:*?"<>|]/g,
      '_'
    )
    exportRetireesToExcel([retiree], `retiree_${safeName}.xlsx`, settings)
    setNotice('ดาวน์โหลดไฟล์ Excel เรียบร้อยแล้ว')
  }

  const customFields = getAllCustomFields(settings)
  const customAnswers = retiree.custom_answers || {}
  const safeDriveUrl = sanitizeExternalUrl(
    retiree.drive_folder_url || settings?.google_drive_url
  )

  const handlePrintPdf = () => {
    window.print()
  }

  return (
    <div className="min-h-screen flex flex-col bg-cream-50">
      {/* Top Action Bar (Hidden when printing PDF) */}
      <div className="no-print sticky top-0 z-30 bg-navy-900 text-white border-b-4 border-gold-500 shadow-md">
        <div className="max-w-5xl mx-auto px-4 py-4 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 font-display font-semibold text-base"
          >
            <ArrowLeft className="w-5 h-5" />
            กลับหน้ารายชื่อทั้งหมด
          </button>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleExportExcel}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-display font-semibold text-base shadow"
            >
              <FileSpreadsheet className="w-5 h-5" />
              ดาวน์โหลด Excel
            </button>
            <button
              type="button"
              onClick={handlePrintPdf}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-navy-600 hover:bg-navy-700 text-white font-display font-semibold text-base shadow border border-white/20"
            >
              <Printer className="w-5 h-5" />
              บันทึกเป็น PDF / พิมพ์
            </button>
            <button
              type="button"
              onClick={handleDownloadZip}
              disabled={downloadingZip || totalPhotos === 0}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gold-500 hover:bg-gold-600 text-white font-display font-semibold text-base shadow disabled:opacity-50"
            >
              <FolderArchive className="w-5 h-5" />
              {downloadingZip
                ? 'กำลังแพ็กไฟล์ ZIP...'
                : `ดาวน์โหลดรูปทั้งหมด (ZIP • ${totalPhotos} รูป)`}
            </button>
          </div>
        </div>
      </div>

      <main className="flex-1 w-full max-w-5xl mx-auto px-4 pt-6 pb-14 space-y-6">
        {notice && (
          <div className="no-print rounded-xl bg-emerald-50 border-2 border-emerald-200 px-5 py-3 text-emerald-800 font-medium">
            {notice}
          </div>
        )}
        {error && (
          <div className="no-print rounded-xl bg-red-50 border-2 border-red-200 px-5 py-3 text-red-700 font-medium">
            {error}
          </div>
        )}

        {/* Print Header / Hero Profile Card */}
        <div className="card-elegant p-6 sm:p-8 border-2 border-gold-200">
          <div className="flex flex-col md:flex-row gap-6 items-start">
            {/* Portrait Preview */}
            <div className="w-40 h-52 rounded-2xl overflow-hidden bg-cream-100 border-2 border-gold-300 shrink-0 flex items-center justify-center shadow-sm">
              {retiree.portrait_photo?.url ? (
                <img
                  src={retiree.portrait_photo.url}
                  alt={fullName}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="text-center p-3 text-slate-400">
                  <User className="w-12 h-12 mx-auto mb-1" />
                  <span className="text-sm">ยังไม่มีรูปหน้าตรง</span>
                </div>
              )}
            </div>

            {/* Basic Identity */}
            <div className="flex-1 space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-display font-semibold px-3 py-1 rounded-full bg-gold-100 text-gold-600">
                  {settings?.event_title || 'ข้อมูลผู้เกษียณอายุ'}
                </span>
                {retiree.status === 'submitted' ? (
                  <span className="inline-flex items-center gap-1 text-sm font-display font-semibold px-3 py-1 rounded-full bg-emerald-100 text-emerald-800">
                    <CheckCircle2 className="w-4 h-4" />
                    ส่งข้อมูลเรียบร้อยแล้ว
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-sm font-display font-semibold px-3 py-1 rounded-full bg-amber-100 text-amber-800">
                    <Clock className="w-4 h-4" />
                    {retiree.status === 'in_progress' ? 'กำลังกรอกข้อมูล' : 'ยังไม่เริ่มกรอก'}
                  </span>
                )}
              </div>

              <h1 className="font-display text-3xl font-bold text-navy-900">
                {fullName}
              </h1>
              {retiree.full_name_en && (
                <p className="font-display text-xl text-navy-600">
                  {retiree.full_name_en}
                </p>
              )}
              <p className="text-lg text-slate-700">
                <strong>ตำแหน่ง:</strong> {retiree.current_position || '-'} &nbsp;|&nbsp;{' '}
                <strong>หน่วยงาน:</strong> {retiree.department || '-'}
              </p>
              <p className="text-lg text-gold-600 font-display font-semibold">
                อายุงานรวม:{' '}
                {retiree.years_of_service != null
                  ? `${retiree.years_of_service} ปี (เริ่มทำงาน พ.ศ. ${retiree.start_year_be})`
                  : '-'}
              </p>
              <p className="text-sm text-slate-500">
                อัปเดตล่าสุด: {formatDateTimeThai(retiree.updated_at)}
                {retiree.submitted_at
                  ? ` • ส่งข้อมูลเมื่อ: ${formatDateTimeThai(retiree.submitted_at)}`
                  : ''}
              </p>
              {retiree.custom_answers?._pdpa_accepted && (
                <p className="inline-flex items-center gap-1.5 text-sm font-display font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
                  <CheckCircle2 className="w-4 h-4" />
                  ยืนยันความยินยอม PDPA แล้ว
                  {retiree.custom_answers?._pdpa_accepted_at
                    ? ` (${formatDateTimeThai(retiree.custom_answers._pdpa_accepted_at)})`
                    : ''}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Section 1: ข้อมูลส่วนตัว */}
        <DetailCard icon={User} title="1. ข้อมูลส่วนตัวและช่องทางติดต่อ">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="ชื่อเล่น" value={retiree.nickname} />
            <Field label="วัน/เดือน/ปีเกิด" value={formatThaiDate(retiree.birth_date)} />
            <Field label="เบอร์โทรศัพท์" value={retiree.phone} />
            <Field label="LINE ID" value={retiree.line_id} />
          </div>
        </DetailCard>

        {/* Section 2: ประวัติการศึกษาและการทำงาน */}
        <DetailCard icon={Briefcase} title="2. ประวัติการศึกษาและการทำงาน">
          <div className="space-y-4">
            <Field label="วุฒิการศึกษาสูงสุดและสถาบันที่จบ" value={retiree.education} />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="ตำแหน่งปัจจุบัน/สุดท้าย" value={retiree.current_position} />
              <Field label="หน่วยงาน/แผนก" value={retiree.department} />
            </div>
            <Field
              label="ประวัติการทำงานและตำแหน่งสำคัญที่ผ่านมา"
              value={retiree.work_history}
              multiline
            />
          </div>
        </DetailCard>

        {/* Section 3: ความประทับใจและข้อคิด */}
        <DetailCard icon={Heart} title="3. ความประทับใจ คติประจำใจ และข้อความฝากถึงน้องๆ">
          <div className="space-y-4">
            <Field
              label="รางวัลหรือผลงานที่ภาคภูมิใจที่สุด"
              value={retiree.proudest_achievement}
              multiline
            />
            <Field label="คติประจำใจในการทำงาน" value={retiree.work_motto} />
            <Field
              label="ความรู้สึกหรือข้อความฝากถึงเพื่อนร่วมงานและน้องๆ ในองค์กร"
              value={retiree.farewell_message}
              multiline
            />
          </div>
        </DetailCard>

        {/* ข้อมูลคำถามเพิ่มเติม (จาก Form Builder) */}
        {customFields.length > 0 && (
          <DetailCard icon={Heart} title="ข้อมูลเพิ่มเติม (คำถามที่ผู้ดูแลระบบเพิ่มไว้)">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {customFields.map((cf) => (
                <Field
                  key={cf.id}
                  label={cf.label}
                  value={customAnswers[cf.id]}
                  multiline={cf.type === 'textarea'}
                />
              ))}
            </div>
          </DetailCard>
        )}

        {/* Section 4: รูปภาพความทรงจำ (Google Drive + รูปในระบบถ้ามี) */}
        <DetailCard
          icon={Camera}
          title="4. รูปภาพความทรงจำสำหรับตัดต่อวิดีโอ"
        >
          {safeDriveUrl && (
            <div className="no-print mb-5 rounded-xl bg-gold-50 border border-gold-200 p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-display font-bold text-navy-900 text-base">
                  โฟลเดอร์รูปภาพความทรงจำบน Google Drive
                </p>
                <p className="text-sm text-slate-600">
                  {retiree.drive_folder_url
                    ? 'ลิงก์โฟลเดอร์ส่วนตัวของท่านนี้ (เปิดดูและดาวน์โหลดไฟล์ต้นฉบับได้เลย)'
                    : 'ลิงก์โฟลเดอร์รวมของงาน (ยังไม่ได้กำหนดโฟลเดอร์แยกเฉพาะคน)'}
                </p>
              </div>
              <a
                href={safeDriveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-gold py-2.5 px-5 text-base"
              >
                เปิดโฟลเดอร์ Google Drive
              </a>
            </div>
          )}

          {memories.length === 0 ? (
            <p className="text-slate-500">
              รูปภาพความทรงจำจัดเก็บอยู่ในโฟลเดอร์ Google Drive ด้านบน (ไม่ได้อัปโหลดลง Supabase)
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {memories.map((photo, idx) => (
                <div
                  key={photo.id || idx}
                  className="print-break-inside-avoid rounded-2xl border border-gold-200 bg-cream-50 p-3 space-y-2"
                >
                  <div className="aspect-[4/3] w-full rounded-xl overflow-hidden bg-slate-200">
                    <img
                      src={photo.url}
                      alt={`รูปความทรงจำ ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="px-1">
                    <p className="font-display font-bold text-navy-900 text-base">
                      ภาพที่ {idx + 1}
                    </p>
                    <p className="text-slate-700 text-base">
                      {photo.caption || '(ไม่มีคำบรรยายภาพ)'}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </DetailCard>
      </main>
      <AppFooter settings={settings} />
    </div>
  )
}

function DetailCard({ icon: Icon, title, children }) {
  return (
    <section className="card-elegant p-6 sm:p-7 print-break-inside-avoid">
      <h2 className="font-display text-xl font-bold text-navy-900 pb-3 mb-4 border-b border-gold-200 flex items-center gap-2.5">
        <Icon className="w-6 h-6 text-gold-600" />
        {title}
      </h2>
      {children}
    </section>
  )
}

function Field({ label, value, multiline = false }) {
  return (
    <div>
      <p className="font-display text-sm font-semibold text-slate-500 mb-1">{label}</p>
      <p
        className={`text-lg text-navy-900 ${
          multiline
            ? 'whitespace-pre-line rounded-xl bg-cream-50 border border-cream-200 p-4 leading-relaxed'
            : ''
        }`}
      >
        {value || '-'}
      </p>
    </div>
  )
}
