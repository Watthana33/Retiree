import React, { useEffect, useState } from 'react'
import { THAI_MONTHS, getCurrentYearBE } from '../lib/thaiDate'

/**
 * ตัวเลือกวัน/เดือน/ปีเกิด แบบ พ.ศ. สำหรับผู้สูงอายุ
 * - ช่องปี พ.ศ. สามารถพิมพ์ตัวเลข 4 หลักเองได้โดยตรง หรือเลือกจากรายการแนะนำ (รองรับเกษียณก่อนกำหนดและใช้งานได้ทุกปีอัตโนมัติ)
 * - เก็บค่าเป็น YYYY-MM-DD (ค.ศ.) เมื่อกรอกปี พ.ศ. ครบ 4 หลัก
 */
export default function ThaiBirthDatePicker({ value, onChange }) {
  const [day, setDay] = useState('')
  const [month, setMonth] = useState('')
  const [yearInput, setYearInput] = useState('')

  useEffect(() => {
    if (value && value.includes('-')) {
      const [y, m, d] = value.split('-').map(Number)
      if (y) setYearInput(String(y > 2400 ? y : y + 543))
      if (m) setMonth(String(m))
      if (d) setDay(String(d))
    } else if (!value) {
      setDay('')
      setMonth('')
      setYearInput('')
    }
  }, [value])

  const currentBE = getCurrentYearBE()
  const years = []
  // ครอบคลุมตั้งแต่อายุ 18 ถึง 100 ปี (คำนวณตามปี พ.ศ. ปัจจุบันอัตโนมัติทุกปี)
  for (let y = currentBE - 18; y >= currentBE - 100; y--) {
    years.push(y)
  }

  const emitChange = (nextD, nextM, nextYearStr) => {
    const cleanYear = String(nextYearStr || '').replace(/\D/g, '').slice(0, 4)
    if (!nextD && !nextM && !cleanYear) {
      onChange('')
      return
    }
    const yNum = Number(cleanYear)
    if (cleanYear.length === 4 && yNum >= 2400 && yNum <= currentBE) {
      const yCE = yNum - 543
      const mm = String(nextM || 1).padStart(2, '0')
      const dd = String(nextD || 1).padStart(2, '0')
      onChange(`${yCE}-${mm}-${dd}`)
    }
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
      <div>
        <select
          aria-label="วันเกิด"
          className="input-senior"
          value={day}
          onChange={(e) => {
            const v = e.target.value
            setDay(v)
            emitChange(v, month, yearInput)
          }}
        >
          <option value="">-- วัน --</option>
          {Array.from({ length: 31 }, (_, i) => i + 1).map((d) => (
            <option key={d} value={String(d)}>
              วันที่ {d}
            </option>
          ))}
        </select>
      </div>

      <div>
        <select
          aria-label="เดือนเกิด"
          className="input-senior"
          value={month}
          onChange={(e) => {
            const v = e.target.value
            setMonth(v)
            emitChange(day, v, yearInput)
          }}
        >
          <option value="">-- เดือน --</option>
          {THAI_MONTHS.map((mName, idx) => (
            <option key={mName} value={String(idx + 1)}>
              {mName}
            </option>
          ))}
        </select>
      </div>

      <div>
        <input
          type="text"
          inputMode="numeric"
          list="thai-birth-years-be"
          aria-label="ปี พ.ศ. เกิด"
          className="input-senior"
          placeholder="พิมพ์ปี พ.ศ. เช่น 2509"
          maxLength={4}
          value={yearInput}
          onChange={(e) => {
            const v = e.target.value.replace(/\D/g, '').slice(0, 4)
            setYearInput(v)
            emitChange(day, month, v)
          }}
        />
        <datalist id="thai-birth-years-be">
          {years.map((y) => (
            <option key={y} value={String(y)}>
              พ.ศ. {y}
            </option>
          ))}
        </datalist>
      </div>
    </div>
  )
}
