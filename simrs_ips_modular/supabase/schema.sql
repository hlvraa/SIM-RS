-- =====================================================================
-- SIMRS IPS - Skema Supabase (PostgreSQL)
-- Jalankan SEKALI di Supabase Dashboard > SQL Editor > New query
-- Setelah itu jalankan supabase/seed.sql untuk data contoh (opsional).
-- Aman dijalankan ulang (idempotent): kebijakan lama diganti, data tidak dihapus.
-- Nama kolom = nama field di aplikasi, dalam snake_case
-- (lastCal -> last_cal, reportedBy -> reported_by, dst.)
-- Kolom "extra" menampung field tambahan agar tidak ada data yang hilang.
-- =====================================================================

-- 1. PROFILES: 1 baris per akun (peran + status persetujuan) -----------
create table if not exists public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  email       text not null,
  name        text,
  unit        text,
  role        text not null check (role in ('nakes','teknisi','admin')),
  is_approved boolean not null default false,
  created_at  timestamptz not null default now()
);

-- Trigger: otomatis buat profile saat sign-up (role dikirim lewat metadata).
-- Akun 'admin' baru aktif setelah disetujui (is_approved = true) oleh admin lain.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  r text := coalesce(new.raw_user_meta_data->>'role', 'nakes');
begin
  if r not in ('nakes','teknisi','admin') then r := 'nakes'; end if;
  insert into public.profiles (id, email, name, unit, role, is_approved)
  values (
    new.id, new.email,
    coalesce(nullif(new.raw_user_meta_data->>'name',''), split_part(new.email,'@',1)),
    nullif(new.raw_user_meta_data->>'unit',''),
    r,
    r <> 'admin'
  );
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 2. FUNGSI BANTU UNTUK RLS --------------------------------------------
create or replace function public.get_my_role()
returns text language sql stable security definer set search_path = public as $$
  select role from public.profiles where id = auth.uid() and is_approved
$$;

create or replace function public.get_my_name()
returns text language sql stable security definer set search_path = public as $$
  select name from public.profiles where id = auth.uid() and is_approved
$$;

-- 3. TABEL DATA ---------------------------------------------------------
create table if not exists public.assets (
  id        text primary key,
  name      text not null,
  category  text,
  brand     text,
  model     text,
  serial    text,
  location  text,
  condition text,
  risk      text,
  purchase  date,
  warranty  date,
  last_cal  date,
  next_cal  date,
  runtime   numeric default 0,
  notes     text,
  extra     jsonb not null default '{}'
);

create table if not exists public.vendors (
  id       text primary key,
  name     text not null,
  service  text,
  contact  text,
  email    text,
  rating   numeric default 0,
  contract date,
  extra    jsonb not null default '{}'
);

create table if not exists public.damage_reports (   -- db.reports (laporan kerusakan dari Nakes)
  id          text primary key,
  asset       text references public.assets(id),
  unit        text,
  priority    text,
  problem     text,
  attachments jsonb not null default '[]',           -- foto/PDF (base64, maks 2 MB per laporan)
  reported_by text,
  reported    timestamptz,
  status      text,
  wo_id       text,
  log         jsonb not null default '[]',
  extra       jsonb not null default '{}'
);

create table if not exists public.work_orders (      -- db.wo
  id               text primary key,
  asset            text references public.assets(id),
  type             text,
  priority         text,
  reported_by      text,
  unit             text,
  reported         timestamptz,
  problem          text,
  status           text,
  assigned         text,
  target           timestamptz,
  downtime         numeric not null default 0,
  root             text,
  action           text,
  parts            text,
  cost             numeric not null default 0,
  source_report_id text references public.damage_reports(id),
  log              jsonb not null default '[]',
  extra            jsonb not null default '{}'
);

create table if not exists public.pm_schedules (     -- db.pm
  id        text primary key,
  asset     text references public.assets(id),
  task      text,
  frequency text,
  due       timestamptz,
  assignee  text,
  status    text,
  checklist jsonb not null default '[]',
  completed timestamptz,
  result    text,
  outcome   text,
  checks    jsonb,
  extra     jsonb not null default '{}'
);

create table if not exists public.calibrations (     -- db.cal
  id          text primary key,
  asset       text references public.assets(id),
  vendor      text,
  date        timestamptz,
  due         timestamptz,
  result      text,
  certificate text,
  cost        numeric not null default 0,
  extra       jsonb not null default '{}'
);

create table if not exists public.spare_parts (      -- db.parts
  id       text primary key,
  name     text not null,
  sku      text,
  stock    numeric not null default 0,
  min      numeric not null default 0,
  unit     text,
  price    numeric not null default 0,
  location text,
  supplier text,
  extra    jsonb not null default '{}'
);

create table if not exists public.audit_logs (
  id      bigint generated always as identity primary key,
  at      timestamptz not null default now(),
  user_id uuid default auth.uid(),
  by_name text,
  action  text not null,
  detail  text
);

create index if not exists work_orders_asset_idx on public.work_orders(asset);
create index if not exists audit_logs_at_idx     on public.audit_logs(at desc);

-- 3b. HAK AKSES API --------------------------------------------------
-- Supaya tabel bisa diakses lewat API oleh user yang sudah login.
-- Data tetap dilindungi RLS di bawah; 'anon' (belum login) sengaja tidak diberi akses.
grant usage on schema public to authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant usage, select on all sequences in schema public to authenticated;

-- 4. ROW LEVEL SECURITY -------------------------------------------------
-- nakes    : baca data, buat & lihat laporan kerusakan miliknya sendiri
-- teknisi  : baca + tulis semua data, baca audit trail
-- admin    : sama seperti teknisi + kelola profil (persetujuan akun)
alter table public.profiles       enable row level security;
alter table public.audit_logs     enable row level security;
alter table public.damage_reports enable row level security;

drop policy if exists "profiles_select" on public.profiles;
create policy "profiles_select" on public.profiles for select to authenticated
  using (id = auth.uid() or public.get_my_role() = 'admin');
drop policy if exists "profiles_update_admin" on public.profiles;
create policy "profiles_update_admin" on public.profiles for update to authenticated
  using (public.get_my_role() = 'admin') with check (public.get_my_role() = 'admin');

drop policy if exists "audit_insert" on public.audit_logs;
create policy "audit_insert" on public.audit_logs for insert to authenticated
  with check (public.get_my_role() is not null);
drop policy if exists "audit_select" on public.audit_logs;
create policy "audit_select" on public.audit_logs for select to authenticated
  using (public.get_my_role() in ('teknisi','admin'));
-- sengaja TIDAK ada policy update/delete: audit trail tidak bisa diubah atau dihapus dari aplikasi

drop policy if exists "reports_select" on public.damage_reports;
create policy "reports_select" on public.damage_reports for select to authenticated
  using (public.get_my_role() in ('teknisi','admin')
         or (public.get_my_role() = 'nakes' and reported_by = public.get_my_name()));
drop policy if exists "reports_insert" on public.damage_reports;
create policy "reports_insert" on public.damage_reports for insert to authenticated
  with check (public.get_my_role() in ('teknisi','admin')
              or (public.get_my_role() = 'nakes' and reported_by = public.get_my_name()));
drop policy if exists "reports_update" on public.damage_reports;
create policy "reports_update" on public.damage_reports for update to authenticated
  using (public.get_my_role() in ('teknisi','admin'))
  with check (public.get_my_role() in ('teknisi','admin'));
drop policy if exists "reports_delete" on public.damage_reports;
create policy "reports_delete" on public.damage_reports for delete to authenticated
  using (public.get_my_role() in ('teknisi','admin'));

do $$
declare t text;
begin
  foreach t in array array['assets','vendors','work_orders','pm_schedules','calibrations','spare_parts']
  loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists "%s_select" on public.%I', t, t);
    execute format('drop policy if exists "%s_write" on public.%I', t, t);
    execute format('create policy "%s_select" on public.%I for select to authenticated
                    using (public.get_my_role() is not null)', t, t);
    execute format('create policy "%s_write" on public.%I for all to authenticated
                    using (public.get_my_role() in (''teknisi'',''admin''))
                    with check (public.get_my_role() in (''teknisi'',''admin''))', t, t);
  end loop;
end $$;