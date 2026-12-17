/**
 * โครงสร้างฟอร์มเริ่มต้นแบบ Dynamic (Form Builder Schema)
 * แอดมินสามารถ เปิด/ปิด ขั้นตอน, เปิด/ปิด ช่องกรอก, แก้ชื่อคำถาม, ตั้งบังคับกรอก,
 * ปรับจำนวนรูปความทรงจำสูงสุด และ "เพิ่มคำถามใหม่" ในแต่ละขั้นตอนได้เองโดยไม่ต้องแก้โค้ด
 */
export const DEFAULT_FORM_SCHEMA = {
  steps: [
    {
      id: 'step1',
      title: 'ข้อมูลส่วนตัว',
      short: 'ข้อมูลส่วนตัว',
      description:
        'กรุณากรอกข้อมูลพื้นฐานของท่าน เพื่อให้ทีมงานพิมพ์ชื่อ-นามสกุลในวิดีโอได้อย่างถูกต้องครบถ้วนครับ',
      enabled: true,
      fields: [
        {
          id: 'prefix',
          key: 'prefix',
          label: 'คำนำหน้า',
          helper: '',
          placeholder: '',
          type: 'prefix_select',
          builtin: true,
          enabled: true,
          required: false,
        },
        {
          id: 'full_name_th',
          key: 'full_name_th',
          label: 'ชื่อ - นามสกุล (ภาษาไทย)',
          helper: '',
          placeholder: 'เช่น สมชาย ใจดี (ไม่ต้องใส่คำนำหน้าซ้ำ)',
          type: 'text',
          builtin: true,
          enabled: true,
          required: true,
        },
        {
          id: 'full_name_en',
          key: 'full_name_en',
          label: 'ชื่อ - นามสกุล (ภาษาอังกฤษ)',
          helper: 'ใช้สำหรับขึ้นชื่อภาษาอังกฤษในวิดีโอ (ถ้ามี)',
          placeholder: 'เช่น Somchai Jaidee',
          type: 'text',
          builtin: true,
          enabled: true,
          required: false,
        },
        {
          id: 'nickname',
          key: 'nickname',
          label: 'ชื่อเล่น',
          helper: 'ชื่อที่เพื่อนร่วมงานและน้องๆ เรียกอย่างเป็นกันเอง',
          placeholder: 'เช่น พี่ชาย / พี่ดา',
          type: 'text',
          builtin: true,
          enabled: true,
          required: false,
        },
        {
          id: 'birth_date',
          key: 'birth_date',
          label: 'วัน / เดือน / ปีเกิด (พ.ศ.)',
          helper:
            'เลือกวันและเดือน ส่วนปี พ.ศ. สามารถพิมพ์ตัวเลข 4 หลักเองได้เลย (เช่น 2509) หรือเลือกจากรายการก็ได้ครับ',
          placeholder: '',
          type: 'thai_date',
          builtin: true,
          enabled: true,
          required: false,
        },
        {
          id: 'phone',
          key: 'phone',
          label: 'เบอร์โทรศัพท์ติดต่อ',
          helper: 'เผื่อทีมงานขอสอบถามข้อมูลเพิ่มเติม',
          placeholder: 'เช่น 081-234-5678',
          type: 'tel',
          builtin: true,
          enabled: true,
          required: false,
        },
        {
          id: 'line_id',
          key: 'line_id',
          label: 'LINE ID',
          helper: 'สำหรับส่งตัวอย่างวิดีโอให้ตรวจสอบ (ถ้ามี)',
          placeholder: 'เช่น somchai_jd',
          type: 'text',
          builtin: true,
          enabled: true,
          required: false,
        },
      ],
    },
    {
      id: 'step2',
      title: 'ประวัติการศึกษาและการทำงาน',
      short: 'การทำงาน',
      description:
        'บอกเล่าเส้นทางความสำเร็จและความทุ่มเทตลอดระยะเวลาการทำงานของท่านครับ',
      enabled: true,
      fields: [
        {
          id: 'education',
          key: 'education',
          label: 'วุฒิการศึกษาสูงสุด และสถาบันที่จบ',
          helper:
            'ระบุระดับการศึกษา สาขาวิชา และชื่อสถาบัน (เช่น ปริญญาโท รัฐประศาสนศาสตร์ มหาวิทยาลัยธรรมศาสตร์)',
          placeholder: 'เช่น ปริญญาตรี บริหารธุรกิจ มหาวิทยาลัยเกษตรศาสตร์',
          type: 'text',
          builtin: true,
          enabled: true,
          required: false,
        },
        {
          id: 'current_position',
          key: 'current_position',
          label: 'ตำแหน่งปัจจุบัน / ตำแหน่งสุดท้าย',
          helper: '',
          placeholder: 'เช่น ผู้อำนวยการฝ่ายบริหารทั่วไป',
          type: 'text',
          builtin: true,
          enabled: true,
          required: false,
        },
        {
          id: 'department',
          key: 'department',
          label: 'หน่วยงาน / แผนกที่สังกัด',
          helper: '',
          placeholder: 'เช่น ฝ่ายบริหารทั่วไป / แผนกบัญชี',
          type: 'text',
          builtin: true,
          enabled: true,
          required: false,
        },
        {
          id: 'start_year_be',
          key: 'start_year_be',
          label: 'ปี พ.ศ. ที่เริ่มบรรจุ / เริ่มทำงาน',
          helper:
            'กรอกเป็นตัวเลข พ.ศ. 4 หลัก เช่น 2534 (ระบบจะคำนวณอายุงานให้อัตโนมัติ)',
          placeholder: 'เช่น 2534',
          type: 'service_year',
          builtin: true,
          enabled: true,
          required: false,
        },
        {
          id: 'work_history',
          key: 'work_history',
          label: 'ประวัติการทำงาน หรือตำแหน่งสำคัญที่ผ่านมา',
          helper:
            'สามารถเขียนเรียงตามปี พ.ศ. หรือเล่าเป็นข้อๆ สั้นๆ ได้เลยครับ',
          placeholder: 'พิมพ์ประวัติการทำงานหรือตำแหน่งสำคัญของท่านที่นี่...',
          type: 'textarea',
          rows: 6,
          builtin: true,
          enabled: true,
          required: false,
        },
      ],
    },
    {
      id: 'step3',
      title: 'ความประทับใจและข้อคิด',
      short: 'ความประทับใจ',
      description:
        'ข้อความอันทรงคุณค่าจากท่านจะถูกถ่ายทอดเป็นกำลังใจและแรงบันดาลใจให้แก่น้องๆ รุ่นต่อไปครับ',
      enabled: true,
      fields: [
        {
          id: 'proudest_achievement',
          key: 'proudest_achievement',
          label: 'รางวัล หรือผลงานที่ภาคภูมิใจที่สุด',
          helper:
            'เช่น รางวัลข้าราชการ/พนักงานดีเด่น โครงการสำคัญที่ทำสำเร็จ หรือความภูมิใจในการดูแลทีมงาน',
          placeholder: 'เล่าถึงรางวัลหรือผลงานที่ท่านภาคภูมิใจที่สุด...',
          type: 'textarea',
          rows: 4,
          builtin: true,
          enabled: true,
          required: false,
        },
        {
          id: 'work_motto',
          key: 'work_motto',
          label: 'คติประจำใจในการทำงาน',
          helper: 'ประโยคสั้นๆ หรือหลักคิดที่ท่านยึดถือมาตลอดชีวิตการทำงาน',
          placeholder: 'เช่น ซื่อสัตย์ อดทน และทำทุกวันให้มีความหมาย',
          type: 'text',
          builtin: true,
          enabled: true,
          required: false,
        },
        {
          id: 'farewell_message',
          key: 'farewell_message',
          label: 'ความรู้สึก หรือข้อความที่อยากฝากถึงเพื่อนร่วมงานและน้องๆ ในองค์กร',
          helper:
            'เขียนจากความรู้สึกได้เลยครับ จะสั้นหรือยาวก็ได้ ทีมงานจะนำไปจัดวางอย่างสวยงามในวิดีโอ',
          placeholder: 'เขียนความรู้สึกหรือคำอวยพรฝากถึงเพื่อนร่วมงานและน้องๆ ที่นี่...',
          type: 'textarea',
          rows: 6,
          builtin: true,
          enabled: true,
          required: false,
        },
      ],
    },
  ],
  photos: {
    enabled: true,
    title: 'อัปโหลดรูปภาพ',
    short: 'รูปภาพ',
    show_portrait: true,
    show_memories: false, // ปิดการอัปโหลดรูปความทรงจำลง Supabase เป็นค่าเริ่มต้น เพื่อใช้ Google Drive แทน
    max_memory_photos: 10,
    show_drive_card: true,
  },
}

export function getFormSchema(settings) {
  const saved = settings?.ui_config?.form_schema
  if (!saved || !Array.isArray(saved.steps)) {
    return structuredClone(DEFAULT_FORM_SCHEMA)
  }
  return {
    steps: saved.steps,
    photos: {
      ...DEFAULT_FORM_SCHEMA.photos,
      ...(saved.photos || {}),
    },
  }
}

export function getAllCustomFields(settings) {
  const schema = getFormSchema(settings)
  const list = []
  schema.steps.forEach((step) => {
    ;(step.fields || []).forEach((f) => {
      if (!f.builtin && f.enabled !== false) {
        list.push({ ...f, stepTitle: step.title })
      }
    })
  })
  return list
}
