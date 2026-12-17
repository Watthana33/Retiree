import React, { useState } from 'react'
import {
  ArrowDown,
  ArrowUp,
  Camera,
  ChevronDown,
  ChevronUp,
  Plus,
  RotateCcw,
  Trash2,
} from 'lucide-react'
import { DEFAULT_FORM_SCHEMA } from '../lib/formSchema'

const FIELD_TYPES = [
  { value: 'text', label: 'ข้อความสั้น (1 บรรทัด)' },
  { value: 'textarea', label: 'ข้อความยาว (หลายบรรทัด)' },
  { value: 'number', label: 'ตัวเลข' },
  { value: 'select', label: 'ตัวเลือก (Dropdown)' },
]

export default function FormBuilderPanel({ schema, onChange }) {
  const [openStepId, setOpenStepId] = useState('step1')
  const [addingToStepId, setAddingToStepId] = useState(null)

  // New custom field draft
  const [newLabel, setNewLabel] = useState('')
  const [newType, setNewType] = useState('text')
  const [newHelper, setNewHelper] = useState('')
  const [newOptions, setNewOptions] = useState('')
  const [newRequired, setNewRequired] = useState(false)

  const updateStep = (stepId, updater) => {
    onChange({
      ...schema,
      steps: schema.steps.map((s) => (s.id === stepId ? updater(s) : s)),
    })
  }

  const updateField = (stepId, fieldId, patch) => {
    updateStep(stepId, (s) => ({
      ...s,
      fields: s.fields.map((f) => (f.id === fieldId ? { ...f, ...patch } : f)),
    }))
  }

  const moveField = (stepId, index, direction) => {
    updateStep(stepId, (s) => {
      const next = [...s.fields]
      const target = index + direction
      if (target < 0 || target >= next.length) return s
      ;[next[index], next[target]] = [next[target], next[index]]
      return { ...s, fields: next }
    })
  }

  const deleteCustomField = (stepId, fieldId) => {
    updateStep(stepId, (s) => ({
      ...s,
      fields: s.fields.filter((f) => f.id !== fieldId),
    }))
  }

  const handleAddField = (stepId) => {
    if (!newLabel.trim()) return
    const fieldId = `custom_${Date.now()}`
    const parsedOptions =
      newType === 'select'
        ? newOptions
            .split(',')
            .map((o) => o.trim())
            .filter(Boolean)
        : []

    const newField = {
      id: fieldId,
      key: fieldId,
      label: newLabel.trim(),
      helper: newHelper.trim(),
      placeholder: `กรอก${newLabel.trim()}...`,
      type: newType,
      options: parsedOptions,
      rows: newType === 'textarea' ? 4 : undefined,
      builtin: false,
      enabled: true,
      required: newRequired,
    }

    updateStep(stepId, (s) => ({
      ...s,
      fields: [...s.fields, newField],
    }))

    setNewLabel('')
    setNewType('text')
    setNewHelper('')
    setNewOptions('')
    setNewRequired(false)
    setAddingToStepId(null)
  }

  const updatePhotos = (patch) => {
    onChange({
      ...schema,
      photos: { ...schema.photos, ...patch },
    })
  }

  return (
    <div className="space-y-4">
      <div className="rounded-xl bg-gold-50 border border-gold-200 px-4 py-3 text-sm sm:text-base text-navy-800">
        คุณสามารถ <strong>เปิด/ปิด</strong> หัวข้อหรือช่องคำถาม, <strong>เปลี่ยนข้อความคำถาม</strong>, <strong>จัดลำดับ</strong> หรือ <strong>เพิ่มคำถามใหม่</strong> ได้ทันที (ข้อมูลที่เพิ่มใหม่จะแสดงในหน้าผู้เกษียณ, หน้ารายละเอียด และไฟล์ Excel อัตโนมัติครับ)
      </div>

      {/* Steps 1 - 3 */}
      {schema.steps.map((step, sIdx) => {
        const isOpen = openStepId === step.id
        const activeCount = step.fields.filter((f) => f.enabled).length
        return (
          <div
            key={step.id}
            className={`rounded-2xl border-2 transition-colors ${
              step.enabled
                ? 'border-gold-200 bg-white'
                : 'border-slate-200 bg-slate-50 opacity-75'
            }`}
          >
            {/* Step Header */}
            <div className="flex items-center justify-between gap-3 p-4">
              <div className="flex items-center gap-3 flex-1 min-w-0">
                <input
                  type="checkbox"
                  checked={Boolean(step.enabled)}
                  onChange={(e) =>
                    updateStep(step.id, (s) => ({ ...s, enabled: e.target.checked }))
                  }
                  className="w-5 h-5 accent-navy-800 cursor-pointer shrink-0"
                  title="เปิด/ปิดทั้งหัวข้อนี้"
                />
                <button
                  type="button"
                  onClick={() => setOpenStepId(isOpen ? null : step.id)}
                  className="flex-1 text-left min-w-0"
                >
                  <p className="font-display font-bold text-navy-900 text-base sm:text-lg truncate">
                    หัวข้อที่ {sIdx + 1}: {step.title}
                  </p>
                  <p className="text-xs sm:text-sm text-slate-500">
                    {step.enabled
                      ? `เปิดใช้งาน • แสดง ${activeCount} / ${step.fields.length} คำถาม`
                      : 'ปิดซ่อนหัวข้อนี้ (ไม่แสดงในหน้าผู้เกษียณ)'}
                  </p>
                </button>
              </div>

              <button
                type="button"
                onClick={() => setOpenStepId(isOpen ? null : step.id)}
                className="p-2 rounded-lg hover:bg-cream-100 text-navy-800"
              >
                {isOpen ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
              </button>
            </div>

            {/* Step Body */}
            {isOpen && (
              <div className="px-4 pb-4 pt-2 border-t border-cream-200 space-y-3">
                {/* แก้ชื่อหัวข้อ */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-cream-50 p-3 rounded-xl">
                  <div>
                    <label className="block font-display text-xs font-semibold text-slate-600 mb-1">
                      ชื่อหัวข้อ (แสดงบนหน้าฟอร์ม)
                    </label>
                    <input
                      type="text"
                      className="input-senior py-2 text-sm"
                      value={step.title}
                      onChange={(e) =>
                        updateStep(step.id, (s) => ({ ...s, title: e.target.value }))
                      }
                    />
                  </div>
                  <div>
                    <label className="block font-display text-xs font-semibold text-slate-600 mb-1">
                      ชื่อสั้น (แสดงบนแถบขั้นตอนมือถือ)
                    </label>
                    <input
                      type="text"
                      className="input-senior py-2 text-sm"
                      value={step.short}
                      onChange={(e) =>
                        updateStep(step.id, (s) => ({ ...s, short: e.target.value }))
                      }
                    />
                  </div>
                </div>

                {/* รายการช่องคำถาม */}
                <div className="space-y-2">
                  {step.fields.map((field, fIdx) => (
                    <div
                      key={field.id}
                      className={`rounded-xl border p-3 flex flex-col gap-2 ${
                        field.enabled
                          ? 'border-cream-200 bg-white'
                          : 'border-slate-200 bg-slate-50 opacity-65'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={Boolean(field.enabled)}
                          onChange={(e) =>
                            updateField(step.id, field.id, {
                              enabled: e.target.checked,
                            })
                          }
                          className="w-4 h-4 accent-navy-800 cursor-pointer shrink-0"
                          title="เปิด/ปิดช่องนี้"
                        />
                        <input
                          type="text"
                          className="flex-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-sm font-display font-semibold text-navy-900 focus:border-gold-500 focus:outline-none"
                          value={field.label}
                          onChange={(e) =>
                            updateField(step.id, field.id, {
                              label: e.target.value,
                            })
                          }
                        />
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => moveField(step.id, fIdx, -1)}
                            disabled={fIdx === 0}
                            className="p-1.5 rounded hover:bg-cream-100 text-slate-600 disabled:opacity-30"
                            title="เลื่อนขึ้น"
                          >
                            <ArrowUp className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveField(step.id, fIdx, 1)}
                            disabled={fIdx === step.fields.length - 1}
                            className="p-1.5 rounded hover:bg-cream-100 text-slate-600 disabled:opacity-30"
                            title="เลื่อนลง"
                          >
                            <ArrowDown className="w-4 h-4" />
                          </button>
                          {!field.builtin && (
                            <button
                              type="button"
                              onClick={() => deleteCustomField(step.id, field.id)}
                              className="p-1.5 rounded hover:bg-red-50 text-red-600"
                              title="ลบคำถามนี้"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pl-6 text-xs text-slate-600">
                        <div className="flex items-center gap-3">
                          <span className="px-2 py-0.5 rounded bg-cream-100 text-navy-800 font-medium">
                            {field.builtin ? 'ฟิลด์หลัก' : 'คำถามที่เพิ่มเอง'}
                          </span>
                          <label className="inline-flex items-center gap-1.5 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={Boolean(field.required)}
                              onChange={(e) =>
                                updateField(step.id, field.id, {
                                  required: e.target.checked,
                                })
                              }
                              className="accent-red-600"
                            />
                            <span>บังคับกรอก (*)</span>
                          </label>
                        </div>

                        {field.type === 'select' && (
                          <span className="text-slate-500">
                            ตัวเลือก: {(field.options || []).join(', ')}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {/* เพิ่มคำถามใหม่ในหัวข้อนี้ */}
                {addingToStepId === step.id ? (
                  <div className="rounded-xl border-2 border-gold-300 bg-gold-50/60 p-4 space-y-3">
                    <p className="font-display font-bold text-navy-900 text-sm">
                      + เพิ่มคำถามใหม่ใน "{step.title}"
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="text"
                        className="input-senior py-2 text-sm"
                        placeholder="ชื่อคำถาม เช่น ขนาดเสื้อที่ระลึก / เพลงโปรด"
                        value={newLabel}
                        onChange={(e) => setNewLabel(e.target.value)}
                      />
                      <select
                        className="input-senior py-2 text-sm"
                        value={newType}
                        onChange={(e) => setNewType(e.target.value)}
                      >
                        {FIELD_TYPES.map((t) => (
                          <option key={t.value} value={t.value}>
                            {t.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    {newType === 'select' && (
                      <input
                        type="text"
                        className="input-senior py-2 text-sm"
                        placeholder="ใส่ตัวเลือกคั่นด้วยลูกน้ำ (,) เช่น S, M, L, XL, 2XL"
                        value={newOptions}
                        onChange={(e) => setNewOptions(e.target.value)}
                      />
                    )}

                    <input
                      type="text"
                      className="input-senior py-2 text-sm"
                      placeholder="คำอธิบายแนะนำเพิ่มเติมใต้คำถาม (ไม่บังคับ)"
                      value={newHelper}
                      onChange={(e) => setNewHelper(e.target.value)}
                    />

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label className="inline-flex items-center gap-2 text-sm text-navy-800 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={newRequired}
                          onChange={(e) => setNewRequired(e.target.checked)}
                          className="w-4 h-4 accent-red-600"
                        />
                        บังคับให้ผู้เกษียณต้องกรอกข้อนี้
                      </label>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => setAddingToStepId(null)}
                          className="btn-outline py-1.5 px-3 text-sm"
                        >
                          ยกเลิก
                        </button>
                        <button
                          type="button"
                          onClick={() => handleAddField(step.id)}
                          disabled={!newLabel.trim()}
                          className="btn-primary py-1.5 px-4 text-sm"
                        >
                          เพิ่มคำถาม
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setAddingToStepId(step.id)}
                    className="w-full py-2.5 rounded-xl border-2 border-dashed border-gold-400 text-navy-800 hover:bg-gold-50 font-display font-semibold text-sm flex items-center justify-center gap-1.5"
                  >
                    <Plus className="w-4 h-4" />
                    เพิ่มคำถามใหม่ใน "{step.title}"
                  </button>
                )}
              </div>
            )}
          </div>
        )
      })}

      {/* Step 4: ตั้งค่าส่วนอัปโหลดรูปภาพ */}
      <div className="rounded-2xl border-2 border-gold-200 bg-white p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <input
              type="checkbox"
              checked={Boolean(schema.photos.enabled)}
              onChange={(e) => updatePhotos({ enabled: e.target.checked })}
              className="w-5 h-5 accent-navy-800 cursor-pointer"
            />
            <Camera className="w-5 h-5 text-gold-600" />
            <span className="font-display font-bold text-navy-900 text-base sm:text-lg">
              หัวข้ออัปโหลดรูปภาพสำหรับทำวิดีโอ
            </span>
          </div>
        </div>

        {schema.photos.enabled && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pl-7 pt-1 text-sm">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(schema.photos.show_portrait)}
                onChange={(e) =>
                  updatePhotos({ show_portrait: e.target.checked })
                }
                className="w-4 h-4 accent-navy-800"
              />
              เปิดช่องอัปโหลดรูปหน้าตรง (1 รูป)
            </label>

            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(schema.photos.show_drive_card)}
                onChange={(e) =>
                  updatePhotos({ show_drive_card: e.target.checked })
                }
                className="w-4 h-4 accent-navy-800"
              />
              แสดงกล่องแนะนำภาพความทรงจำ + ปุ่ม Google Drive
            </label>
          </div>
        )}
      </div>

      <div className="text-right">
        <button
          type="button"
          onClick={() => onChange(structuredClone(DEFAULT_FORM_SCHEMA))}
          className="inline-flex items-center gap-1.5 text-sm text-slate-600 hover:text-navy-900 underline"
        >
          <RotateCcw className="w-4 h-4" />
          คืนค่าโครงสร้างฟอร์มเป็นค่าเริ่มต้น
        </button>
      </div>
    </div>
  )
}
