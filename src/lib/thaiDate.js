export const THAI_MONTHS = [
  'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
  'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม',
]

export function getCurrentYearBE() {
  return new Date().getFullYear() + 543
}

export function calculateYearsOfService(startYearBE, referenceYearBE = getCurrentYearBE()) {
  const num = Number(startYearBE)
  if (!num || Number.isNaN(num) || num < 2480 || num > referenceYearBE) return null
  return referenceYearBE - num
}

export function formatThaiDate(dateStr) {
  if (!dateStr) return '-'
  // Support YYYY-MM-DD (CE)
  const parts = dateStr.split('-')
  if (parts.length === 3) {
    const [y, m, d] = parts.map(Number)
    if (y && m && d && THAI_MONTHS[m - 1]) {
      const beYear = y > 2400 ? y : y + 543
      return `${d} ${THAI_MONTHS[m - 1]} พ.ศ. ${beYear}`
    }
  }
  return dateStr
}

export function formatDateTimeThai(isoStr) {
  if (!isoStr) return '-'
  const dt = new Date(isoStr)
  if (Number.isNaN(dt.getTime())) return '-'
  const d = dt.getDate()
  const m = THAI_MONTHS[dt.getMonth()]
  const y = dt.getFullYear() + 543
  const hh = String(dt.getHours()).padStart(2, '0')
  const mm = String(dt.getMinutes()).padStart(2, '0')
  return `${d} ${m} ${y} เวลา ${hh}:${mm} น.`
}

export function generatePin6() {
  return String(Math.floor(100000 + Math.random() * 900000))
}
