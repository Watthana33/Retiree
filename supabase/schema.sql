-- ============================================================================
-- Retiree Tribute & Video Data System — Supabase SQL Schema
-- วิธีใช้: คัดลอกคำสั่งทั้งหมดไปวางใน Supabase -> SQL Editor แล้วกด Run
-- ============================================================================

-- เปิดใช้ pgcrypto สำหรับเข้ารหัสรหัสผ่าน (bcrypt)
create extension if not exists pgcrypto with schema extensions;

-- 1. ตารางรายชื่อผู้ดูแลระบบ (Admin)
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text not null default '',
  created_at timestamptz not null default now()
);

alter table public.admin_users add column if not exists full_name text not null default '';

-- 2. ตารางตั้งค่าระบบ (เช่น ปีงบประมาณปัจจุบัน, จำนวนเป้าหมาย และลิงก์ Google Drive สำหรับอัปโหลดรูปเพิ่มเติม)
create table if not exists public.system_settings (
  id int primary key default 1 check (id = 1),
  event_year_be int not null default 2569,
  event_title text not null default 'งานมุทิตาจิตผู้เกษียณอายุ ประจำปี 2569',
  target_count int not null default 7,
  google_drive_url text default '',
  ui_config jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.system_settings add column if not exists google_drive_url text default '';
alter table public.system_settings add column if not exists ui_config jsonb not null default '{}'::jsonb;

insert into public.system_settings (id, event_year_be, event_title, target_count, google_drive_url)
values (1, 2569, 'งานมุทิตาจิตผู้เกษียณอายุ ประจำปี 2569', 7, 'https://drive.google.com/drive/folders/1uYEfyVD8wbxV2bX4CL7oOzlWkTFLeRf_?usp=sharing')
on conflict (id) do nothing;

-- 3. ตารางข้อมูลผู้เกษียณ
create table if not exists public.retirees (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique not null references auth.users(id) on delete cascade,
  username text unique not null,
  initial_pin text not null default '••••••', -- ไม่เก็บรหัสผ่านจริง (รหัสผ่านถูกเข้ารหัส bcrypt ใน auth.users)
  display_label text not null default '', -- ชื่อเรียกที่แอดมินตั้งตอนสร้างบัญชี

  -- Step 1: ข้อมูลส่วนตัว
  prefix text default '',
  full_name_th text default '',
  full_name_en text default '',
  nickname text default '',
  birth_date text default '', -- รูปแบบ YYYY-MM-DD (ค.ศ.) หรือข้อความ พ.ศ.
  phone text default '',
  line_id text default '',

  -- Step 2: ประวัติการศึกษาและการทำงาน
  education text default '',
  current_position text default '',
  department text default '',
  start_year_be int,
  years_of_service int,
  work_history text default '',

  -- Step 3: ความประทับใจและข้อคิด
  proudest_achievement text default '',
  work_motto text default '',
  farewell_message text default '',

  -- Step 4: รูปภาพ (JSONB)
  -- portrait_photo: { path, url, name } หรือ null
  -- memory_photos: [{ id, path, url, caption, name }]
  portrait_photo jsonb,
  memory_photos jsonb not null default '[]'::jsonb,
  drive_folder_url text default '',
  custom_answers jsonb not null default '{}'::jsonb,

  -- สถานะการส่งข้อมูล: 'not_started' | 'in_progress' | 'submitted'
  status text not null default 'not_started' check (status in ('not_started', 'in_progress', 'submitted')),
  submitted_at timestamptz,
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

alter table public.retirees add column if not exists drive_folder_url text default '';
alter table public.retirees add column if not exists custom_answers jsonb not null default '{}'::jsonb;

-- 4. ฟังก์ชันตรวจสอบสิทธิ์ Admin
create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.admin_users where user_id = auth.uid()
  );
$$;

grant usage on schema public to anon, authenticated;
grant select on public.system_settings to anon;
grant all on public.admin_users, public.system_settings, public.retirees to authenticated;

-- 5. ฟังก์ชันสำหรับ Admin ลบบัญชีผู้เกษียณออกจากทั้ง public.retirees และ auth.users
create or replace function public.admin_delete_retiree(target_user_id uuid)
returns void
language plpgsql
security definer
set search_path = public, auth
as $$
begin
  if not public.is_admin() then
    raise exception 'Permission denied: Admin only';
  end if;

  if exists (select 1 from public.admin_users where user_id = target_user_id) then
    raise exception 'Cannot delete an admin user';
  end if;

  delete from public.retirees where user_id = target_user_id;
  delete from auth.users where id = target_user_id;
end;
$$;

-- 5.1 ฟังก์ชันสำหรับ Admin รีเซ็ตรหัสผ่าน/PIN ผู้เกษียณ (เข้ารหัสด้วย bcrypt ใน auth.users)
create or replace function public.admin_reset_retiree_pin(target_user_id uuid, new_pin text)
returns void
language plpgsql
security definer
set search_path = public, auth, extensions
as $$
begin
  if not public.is_admin() then
    raise exception 'Permission denied: Admin only';
  end if;

  if length(trim(new_pin)) < 6 then
    raise exception 'PIN must be at least 6 characters';
  end if;

  if exists (select 1 from public.admin_users where user_id = target_user_id) then
    raise exception 'Cannot reset admin password via this function';
  end if;

  update auth.users
  set
    encrypted_password = extensions.crypt(trim(new_pin), extensions.gen_salt('bf')),
    updated_at = now()
  where id = target_user_id;

  update public.retirees
  set
    initial_pin = '••••••',
    updated_at = now()
  where user_id = target_user_id;
end;
$$;

-- 5.2 ฟังก์ชันสำหรับ Admin ลบสิทธิ์/บัญชี Admin อื่น (ห้ามลบตัวเองเพื่อกันล็อกระบบ)
create or replace function public.admin_delete_admin(target_user_id uuid)
returns void
language plpgsql
security definer
set search_path = public, auth
as $$
begin
  if not public.is_admin() then
    raise exception 'Permission denied: Admin only';
  end if;

  if target_user_id = auth.uid() then
    raise exception 'ไม่สามารถลบบัญชีของตัวเองที่กำลังใช้งานอยู่ได้';
  end if;

  delete from public.admin_users where user_id = target_user_id;
  delete from auth.users where id = target_user_id;
end;
$$;

-- 6. เปิดใช้ Row Level Security (RLS)
alter table public.admin_users enable row level security;
alter table public.system_settings enable row level security;
alter table public.retirees enable row level security;

-- นโยบายสำหรับ admin_users (แอดมินสามารถดู เพิ่ม และลบแอดมินร่วมทีมได้)
drop policy if exists "Admin can view own admin record" on public.admin_users;
create policy "Admin can view own admin record"
  on public.admin_users for select
  using (auth.uid() = user_id or public.is_admin());

drop policy if exists "Admin can manage admin_users" on public.admin_users;
create policy "Admin can manage admin_users"
  on public.admin_users for insert
  with check (public.is_admin());

drop policy if exists "Admin can delete other admin_users" on public.admin_users;
create policy "Admin can delete other admin_users"
  on public.admin_users for delete
  using (public.is_admin() and user_id <> auth.uid());

-- นโยบายสำหรับ system_settings
drop policy if exists "Authenticated users can read settings" on public.system_settings;
create policy "Authenticated users can read settings"
  on public.system_settings for select
  using (auth.role() = 'authenticated' or auth.role() = 'anon');

drop policy if exists "Admin can update settings" on public.system_settings;
create policy "Admin can update settings"
  on public.system_settings for all
  using (public.is_admin())
  with check (public.is_admin());

-- นโยบายสำหรับ retirees
drop policy if exists "Retiree can view own record" on public.retirees;
create policy "Retiree can view own record"
  on public.retirees for select
  using (auth.uid() = user_id or public.is_admin());

drop policy if exists "Retiree can update own record" on public.retirees;
create policy "Retiree can update own record"
  on public.retirees for update
  using (auth.uid() = user_id or public.is_admin())
  with check (auth.uid() = user_id or public.is_admin());

drop policy if exists "Admin can insert retirees" on public.retirees;
create policy "Admin can insert retirees"
  on public.retirees for insert
  with check (public.is_admin());

drop policy if exists "Admin can delete retirees" on public.retirees;
create policy "Admin can delete retirees"
  on public.retirees for delete
  using (public.is_admin());

-- 7. สร้าง Storage Bucket สำหรับเก็บรูปภาพ
insert into storage.buckets (id, name, public)
values ('retiree-photos', 'retiree-photos', true)
on conflict (id) do nothing;

-- นโยบาย Storage: ทุกคนที่ล็อกอินดูได้ (หรือ public URL), อัปโหลด/ลบได้เฉพาะโฟลเดอร์ของตัวเอง หรือ Admin
drop policy if exists "Public read retiree photos" on storage.objects;
create policy "Public read retiree photos"
  on storage.objects for select
  using (bucket_id = 'retiree-photos');

drop policy if exists "Owner or Admin can upload photos" on storage.objects;
create policy "Owner or Admin can upload photos"
  on storage.objects for insert
  with check (
    bucket_id = 'retiree-photos'
    and (
      public.is_admin()
      or (storage.foldername(name))[1] = auth.uid()::text
    )
  );

drop policy if exists "Owner or Admin can update photos" on storage.objects;
create policy "Owner or Admin can update photos"
  on storage.objects for update
  using (
    bucket_id = 'retiree-photos'
    and (
      public.is_admin()
      or (storage.foldername(name))[1] = auth.uid()::text
    )
  );

drop policy if exists "Owner or Admin can delete photos" on storage.objects;
create policy "Owner or Admin can delete photos"
  on storage.objects for delete
  using (
    bucket_id = 'retiree-photos'
    and (
      public.is_admin()
      or (storage.foldername(name))[1] = auth.uid()::text
    )
  );

-- ============================================================================
-- ขั้นตอนสุดท้ายหลังสร้างบัญชี Admin ทั้ง 2 ท่านใน Authentication -> Users แล้ว:
-- ให้รันคำสั่งด้านล่างนี้ (เปลี่ยนอีเมลเป็นอีเมลจริงของทั้ง 2 ท่านได้ตามต้องการ) เพื่อให้สิทธิ์ Admin:
--
-- insert into public.admin_users (user_id, email)
-- select id, email from auth.users
-- where email in ('rachen@udtc.ac.th', 'wattana@udtc.ac.th')
-- on conflict (user_id) do nothing;
-- ============================================================================
