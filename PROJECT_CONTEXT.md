# Project Context — Retiree Tribute & Video Data System

เอกสารสรุปสถานะและสถาปัตยกรรมโปรเจกต์สำหรับกลับมาพัฒนาต่อในรอบถัดไปอย่างต่อเนื่อง

---

## 1. ภาพรวมโปรเจกต์
- **ชื่อระบบ:** ระบบรวบรวมข้อมูลและภาพถ่ายสำหรับจัดทำวิดีโองานเกษียณอายุ (Retiree Tribute & Video Data System)
- **หน่วยงาน:** แผนกวิชาเทคโนโลยีคอมพิวเตอร์ วิทยาลัยเทคนิคอุดรธานี
- **ขนาดการใช้งาน:** ประมาณ **ไม่เกิน 7 ท่าน/ปี** (หลังจบงานแอดมินจะ Export ข้อมูล + รูปทั้งหมด แล้วล้างบัญชีเพื่อเตรียมรับปีถัดไป)
- **แนวทางออกแบบ (Senior-Friendly UI/UX):**
  - โทนสีหลัก: ขาวนวล (`#FDFBF7`), น้ำเงินกรมท่า (`#1B365D`), ทองอ่อน (`#C59B38`) — ปรับสี/ฟอนต์/ขนาดตัวอักษรได้จากหน้า Admin
  - ลวดลายเอกลักษณ์ท้องถิ่นอุดรธานี: ลายก้นหอยบ้านเชียง, ลายผ้าขิดอีสาน, เครื่องปั้นดินเผาบ้านเชียงคู่, ทะเลบัวแดงไหวตามสายลม และแถบเลขไบนารี `01000011...`
  - รองรับทุกอุปกรณ์: PC, Mobile, Tablet, iPad พร้อม Sticky Top Nav และปุ่มลอย `ขึ้นด้านบน`

---

## 2. Tech Stack & Deployment Architecture (ฟรี 100%)
- **Frontend:** React 18 + Vite 6 + Tailwind CSS 3 + `lucide-react`
- **Backend / Database / Auth / Storage:** **Supabase (Free Tier)**
  - ใช้ `Supabase Auth` (bcrypt) + `Postgres` + `RLS` + `SECURITY DEFINER` RPCs
  - ใช้ `Supabase Storage` (`retiree-photos`) เก็บเฉพาะ **รูปหน้าตรง 1 รูป/คน** และ **โลโก้ที่อัปโหลด** เพื่อประหยัดพื้นที่ (ไม่เกิน 1% ของ 1 GB)
- **เก็บรูปภาพความทรงจำ (ไม่จำกัดจำนวน):** ใช้ **Google Drive** (รองรับลิงก์แยกโฟลเดอร์รายบุคคล `retirees.drive_folder_url` และลิงก์โฟลเดอร์หลักสำรอง `system_settings.google_drive_url`)
  - ลิงก์โฟลเดอร์หลักที่ตั้งค่าเริ่มต้นไว้: `https://drive.google.com/drive/folders/1uYEfyVD8wbxV2bX4CL7oOzlWkTFLeRf_?usp=sharing`
- **Export ฝั่ง Browser:** `xlsx` (Excel), `window.print()` (PDF ภาษาไทยสมบูรณ์), `jszip` + `file-saver` (ZIP รูป + ไฟล์คำบรรยาย)
- **Hosting:** Vercel (มี `vercel.json` ทำ SPA rewrite รองรับเส้นทาง `/` และ `/admin`)
- **Dual Mode:** หากยังไม่มี `.env` ระบบจะทำงานใน **Local Demo Mode** (`localStorage`) ให้ทดสอบทุกฟีเจอร์ได้ทันที; เมื่อใส่ `VITE_SUPABASE_URL` และ `VITE_SUPABASE_ANON_KEY` จะสลับเป็น Supabase จริงอัตโนมัติ

---

## 3. โครงสร้างไฟล์สำคัญ (`e:\retire`)
- `public/logo-technic.png` — โลโก้ด้านบนเริ่มต้น (วิทยาลัยเทคนิคอุดรธานี)
- `public/logo-ct-01.png` — โลโก้ด้านล่างเริ่มต้น (แผนกวิชาเทคโนโลยีคอมพิวเตอร์)
- `supabase/schema.sql` — สคริปต์สร้างตาราง (`admin_users`, `system_settings`, `retirees`), RLS, Storage Bucket และ RPCs (`is_admin`, `admin_delete_retiree`, `admin_reset_retiree_pin`, `admin_delete_admin`)
- `deploy-guide.html` — คู่มือ HTML แบบโต้ตอบ (มีปุ่มคัดลอกคำสั่ง + Checklist) สำหรับตั้งค่า Supabase, ขึ้น GitHub และ Deploy บน Vercel
- `src/App.jsx` — ตัวจัดการเส้นทาง `/` (ผู้เกษียณ) กับ `/admin` (ผู้ดูแลระบบ), โหลดการตั้งค่าธีม, แสดง `TributeLoader` และ `ScrollToTopButton`
- `src/lib/supabase.js` — ตั้งค่า Supabase Client หลัก + `supabaseSignUpClient` (ไม่เก็บ session เพื่อให้แอดมินสร้างบัญชีคนอื่นได้โดยไม่เด้งออก)
- `src/lib/dataService.js` — Data layer ครบทั้ง Auth, Settings, Retirees, Admin Team, Photo/Logo Upload (รองรับทั้ง Supabase และ Local Demo Mode แบบ SHA-256 Hash)
- `src/lib/themeConfig.js` — ค่าเริ่มต้นและฟังก์ชัน `applyThemeConfig` (CSS Variables สำหรับสีธีม ฟอนต์ ขนาดตัวอักษร โลโก้แยกบน-ล่าง ข้อความ และผู้ติดต่อ)
- `src/lib/formSchema.js` — โครงสร้าง Hybrid Dynamic Form Builder (`DEFAULT_FORM_SCHEMA`, `getFormSchema`, `getAllCustomFields`)
- `src/lib/exportUtils.js` — ย่อขนาดรูป (`browser-image-compression`), Export Excel รวมคำถามที่เพิ่มเอง และสร้างไฟล์ ZIP รูปภาพ
- `src/components/LoginView.jsx` — หน้าเข้าสู่ระบบแยก `/` (รหัสผู้ใช้ + PIN 6 หลัก) และ `/admin` (อีเมล + รหัสผ่าน)
- `src/components/RetireeForm.jsx` — ฟอร์ม 4 ขั้นตอนแบบ Dynamic + หน้าสรุป + หน้าขอบคุณ + Auto-save (ขั้นที่ 4: รูปหน้าตรง 1 รูป + การ์ดแนะนำภาพความทรงจำ 6 หมวดพร้อมปุ่ม Google Drive)
- `src/components/ThaiBirthDatePicker.jsx` — เลือกวัน/เดือน และพิมพ์ปี พ.ศ. 4 หลักเองได้พร้อม datalist อัตโนมัติ (ครอบคลุมอายุ 18–100 ปี)
- `src/components/AdminDashboard.jsx` — หน้าหลักแอดมิน: ยอดส่งเทียบเป้าหมาย, ค้นหา/กรอง, สร้างบัญชีผู้เกษียณ, รีเซ็ต PIN + หน้าต่างแสดงรหัสครั้งเดียว (Zero Plaintext), ใส่ลิงก์ Drive แยกคน, Export Excel รวม, ล้างข้อมูลจบงาน
- `src/components/RetireeDetailView.jsx` — หน้าดูรายละเอียดรายบุคคล + คำตอบจากคำถามเพิ่มเติม + ปุ่มเปิด Google Drive + Export Excel / Print PDF / ZIP
- `src/components/SiteSettingsModal.jsx` + `FormBuilderPanel.jsx` — ระบบ CMS ตั้งค่าหลังบ้าน 4 แท็บ: ข้อความ & งาน, ฟอร์มคำถาม (เปิด/ปิด/เพิ่ม/เรียงลำดับคำถาม), โลโก้บน-ล่าง & ผู้ติดต่อ, สีธีม & ฟอนต์
- `src/components/AdminTeamModal.jsx` — หน้าต่างเพิ่ม/ลบสิทธิ์แอดมินให้ทีมงานตัดต่อ
- `src/components/AppFooter.jsx` + `IsanBackgroundPattern.jsx` + `TributeLoader.jsx` + `ScrollToTopButton.jsx` — องค์ประกอบ UX/UI เอกลักษณ์ของระบบ

---

## 4. ข้อมูลทดสอบในเครื่อง (Local Demo Mode — เมื่อยังไม่มี `.env`)
- **หน้าผู้เกษียณ (`http://localhost:5173`):**
  - `suda` / PIN `654321` (ตัวอย่างยังไม่เริ่มกรอก)
  - `somchai` / PIN `123456` (ตัวอย่างส่งข้อมูลแล้ว)
- **หน้าผู้ดูแลระบบ (`http://localhost:5173/admin`):**
  - อ.ราเชน ชิ้นสวัสดิ์: `rachen@udtc.ac.th` / `Rachen@2569`
  - อ.วัฒนา ผิวดำ: `wattana@udtc.ac.th` / `Wattana@2569`
  - *(สามารถทดสอบกดปุ่ม "ทีมแอดมิน" เพื่อเพิ่มแอดมินคนที่ 3 แล้วล็อกอินทดสอบได้จริง)*
- **คำสั่งรันใน Windows PowerShell:** ใช้ `npm.cmd run dev` และ `npm.cmd run build` (เนื่องจากนโยบายเครื่องบล็อก `npm.ps1`)

---

## 5. สิ่งที่ทำเสร็จแล้ว vs ขั้นตอนถัดไป (Next Steps)
### เสร็จสมบูรณ์แล้ว (Verified `npm.cmd run build` ผ่าน 100%)
- [x] ระบบ Login แยก `/` และ `/admin` พร้อมเข้ารหัสรหัสผ่าน (Zero Plaintext) + รีเซ็ต PIN + แสดงรหัสครั้งเดียว
- [x] ฟอร์มผู้เกษียณ 4 ขั้นตอนแบบ Dynamic Form Builder + คำนวณอายุงานอัตโนมัติ + พิมพ์ปี พ.ศ. เกิดเองได้
- [x] รูปหน้าตรง 1 รูป (Supabase) + รูปความทรงจำไม่จำกัดผ่าน Google Drive แยกโฟลเดอร์รายบุคคล
- [x] Admin Dashboard ครบวงจร + ทีมแอดมิน + CMS ตั้งค่าข้อความ/โลโก้บน-ล่าง/สีธีม/ฟอนต์/ฟอร์มคำถาม
- [x] Footer กราฟิกอุดรธานี Responsive ทุกอุปกรณ์ + แถบเลขไบนารี + ดอกบัวไหวตามลม + `TributeLoader`
- [x] คู่มือ `deploy-guide.html` และสคริปต์ `supabase/schema.sql` ล่าสุดครบทุกคอลัมน์และฟังก์ชัน

### ขั้นตอนถัดไปเมื่อพร้อมขึ้นใช้งานจริง
- [ ] ทดสอบระบบบนเครื่องให้ครบทุก Flow (ทั้งมือถือ, iPad, PC) และปรับแก้รายละเอียดเพิ่มเติมหากพบจากการทดสอบ
- [ ] สร้างโปรเจกต์ Supabase (Region: Singapore) → รัน `supabase/schema.sql` → ปิด Confirm Email → สร้างบัญชี Admin จริง 2 ท่าน + เพิ่มเข้า `admin_users`
- [ ] ใส่ค่า `VITE_SUPABASE_URL` และ `VITE_SUPABASE_ANON_KEY` ใน `.env` เพื่อทดสอบเชื่อมต่อ Supabase จริงบนเครื่อง
- [ ] นำโค้ดขึ้น GitHub และ Deploy ขึ้น Vercel พร้อมใส่ Environment Variables ตามคู่มือ `deploy-guide.html`
