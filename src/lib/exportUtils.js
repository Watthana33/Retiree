import imageCompression from 'browser-image-compression'
import JSZip from 'jszip'
import { saveAs } from 'file-saver'
import * as XLSX from 'xlsx'
import { formatThaiDate, formatDateTimeThai } from './thaiDate'
import { getAllCustomFields } from './formSchema'

/**
 * ย่อขนาดรูปภาพฝั่ง Browser ก่อนอัปโหลด เพื่อให้ได้ความคมชัดระดับ Full HD / 2K
 * เหมาะสำหรับงานตัดต่อวิดีโอ และประหยัดพื้นที่ Storage
 */
export async function compressImageForVideo(file) {
  const options = {
    maxSizeMB: 1.5,
    maxWidthOrHeight: 2048,
    useWebWorker: true,
    initialQuality: 0.88,
  }
  try {
    const compressed = await imageCompression(file, options)
    return compressed
  } catch (err) {
    console.warn('Image compression failed, using original file:', err)
    return file
  }
}

export function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

function buildExcelRow(r, index, customFields = []) {
  const memCount = Array.isArray(r.memory_photos) ? r.memory_photos.length : 0
  const captionsText = (r.memory_photos || [])
    .map((p, idx) => `${idx + 1}. ${p.caption || '(ไม่มีคำบรรยาย)'}`)
    .join('\n')

  const baseRow = {
    'ลำดับ': index + 1,
    'รหัสผู้ใช้': r.username || '-',
    'สถานะ':
      r.status === 'submitted'
        ? 'ส่งข้อมูลแล้ว'
        : r.status === 'in_progress'
        ? 'กำลังกรอก'
        : 'ยังไม่เริ่ม',
    'คำนำหน้า': r.prefix || '',
    'ชื่อ-นามสกุล (ไทย)': r.full_name_th || r.display_label || '',
    'ชื่อ-นามสกุล (อังกฤษ)': r.full_name_en || '',
    'ชื่อเล่น': r.nickname || '',
    'วัน/เดือน/ปีเกิด': formatThaiDate(r.birth_date),
    'เบอร์โทรศัพท์': r.phone || '',
    'LINE ID': r.line_id || '',
    'วุฒิการศึกษาสูงสุดและสถาบัน': r.education || '',
    'ตำแหน่งปัจจุบัน/สุดท้าย': r.current_position || '',
    'หน่วยงาน/แผนก': r.department || '',
    'ปี พ.ศ. ที่เริ่มทำงาน': r.start_year_be || '',
    'อายุงานรวม (ปี)': r.years_of_service ?? '',
    'ประวัติการทำงานและตำแหน่งสำคัญ': r.work_history || '',
    'รางวัลหรือผลงานที่ภาคภูมิใจ': r.proudest_achievement || '',
    'คติประจำใจในการทำงาน': r.work_motto || '',
    'ข้อความฝากถึงเพื่อนร่วมงานและน้องๆ': r.farewell_message || '',
    'รูปหน้าตรง': r.portrait_photo?.url ? 'มีรูปแล้ว (1/1)' : 'ยังไม่มี',
    'รูปความทรงจำ (จำนวน)': `${memCount}`,
    'คำบรรยายใต้รูปความทรงจำ': captionsText,
    'วันที่ส่งข้อมูล': formatDateTimeThai(r.submitted_at),
    'การยินยอม PDPA': r.custom_answers?._pdpa_accepted
      ? `ยินยอมแล้ว (${formatDateTimeThai(r.custom_answers._pdpa_accepted_at)})`
      : 'ยังไม่ยืนยัน',
  }

  // เพิ่มคอลัมน์คำถามที่แอดมินสร้างเพิ่มเติมอัตโนมัติ
  const answers = r.custom_answers || {}
  customFields.forEach((cf) => {
    baseRow[cf.label] = answers[cf.id] ?? ''
  })

  return baseRow
}

export function exportRetireesToExcel(
  retirees,
  filename = 'retirees-data.xlsx',
  settings = null
) {
  const customFields = settings ? getAllCustomFields(settings) : []
  const rows = retirees.map((r, i) => buildExcelRow(r, i, customFields))
  const worksheet = XLSX.utils.json_to_sheet(rows)

  worksheet['!cols'] = [
    { wch: 8 }, { wch: 14 }, { wch: 14 }, { wch: 10 }, { wch: 26 },
    { wch: 26 }, { wch: 12 }, { wch: 22 }, { wch: 15 }, { wch: 15 },
    { wch: 30 }, { wch: 24 }, { wch: 22 }, { wch: 16 }, { wch: 14 },
    { wch: 40 }, { wch: 35 }, { wch: 30 }, { wch: 40 }, { wch: 14 },
    { wch: 16 }, { wch: 40 }, { wch: 22 },
    ...customFields.map(() => ({ wch: 26 })),
  ]

  const workbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(workbook, worksheet, 'ข้อมูลผู้เกษียณ')
  XLSX.writeFile(workbook, filename)
}

/**
 * ดาวน์โหลดรูปภาพทั้งหมดของผู้เกษียณรายบุคคลเป็นไฟล์ ZIP
 * พร้อมไฟล์ captions.txt สรุปคำบรรยายใต้ภาพสำหรับทีมตัดต่อวิดีโอ
 */
export async function downloadRetireePhotosZip(retiree) {
  const zip = new JSZip()
  const safeName = (retiree.full_name_th || retiree.display_label || retiree.username || 'retiree')
    .replace(/[\\/:*?"<>|]/g, '_')
    .trim()

  const folder = zip.folder(safeName)
  const captionLines = [
    `ข้อมูลภาพถ่ายสำหรับตัดต่อวิดีโอ: ${retiree.prefix || ''}${retiree.full_name_th || retiree.display_label}`,
    `ตำแหน่ง: ${retiree.current_position || '-'} | หน่วยงาน: ${retiree.department || '-'}`,
    `อายุงาน: ${retiree.years_of_service ? `${retiree.years_of_service} ปี` : '-'}`,
    '====================================================',
    '',
  ]

  const fetchBlob = async (url) => {
    const res = await fetch(url)
    if (!res.ok) throw new Error(`Cannot fetch ${url}`)
    return await res.blob()
  }

  const getExt = (name, mime) => {
    if (name && name.includes('.')) return name.split('.').pop().toLowerCase()
    if (mime?.includes('png')) return 'png'
    if (mime?.includes('webp')) return 'webp'
    return 'jpg'
  }

  let fileCount = 0

  // 1. รูปหน้าตรงทางการ/กึ่งทางการ
  if (retiree.portrait_photo?.url) {
    try {
      const blob = await fetchBlob(retiree.portrait_photo.url)
      const ext = getExt(retiree.portrait_photo.name, blob.type)
      const fname = `00_portrait_${safeName}.${ext}`
      folder.file(fname, blob)
      captionLines.push(`[${fname}] รูปหน้าตรงทางการ / กึ่งทางการ`)
      captionLines.push('')
      fileCount++
    } catch (e) {
      console.error('Failed to add portrait to zip:', e)
    }
  }

  // 2. รูปความทรงจำ 1-10
  const memories = Array.isArray(retiree.memory_photos) ? retiree.memory_photos : []
  for (let i = 0; i < memories.length; i++) {
    const photo = memories[i]
    if (!photo?.url) continue
    try {
      const blob = await fetchBlob(photo.url)
      const ext = getExt(photo.name, blob.type)
      const num = String(i + 1).padStart(2, '0')
      const fname = `${num}_memory_${safeName}.${ext}`
      folder.file(fname, blob)
      captionLines.push(`[${fname}] คำบรรยาย: ${photo.caption || '(ไม่มีคำบรรยาย)'}`)
      fileCount++
    } catch (e) {
      console.error(`Failed to add memory photo ${i + 1}:`, e)
    }
  }

  if (fileCount === 0) {
    throw new Error('ยังไม่มีรูปภาพสำหรับดาวน์โหลด')
  }

  folder.file('00_captions_and_info.txt', captionLines.join('\n'))

  const content = await zip.generateAsync({ type: 'blob' })
  saveAs(content, `photos_${safeName}.zip`)
  return fileCount
}
