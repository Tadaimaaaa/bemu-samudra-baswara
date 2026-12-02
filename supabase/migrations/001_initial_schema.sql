-- Migrasi Awal Database Website BEMU REMA UPI "YPTK" Padang (Kabinet Samudra Baswara)
-- Jalankan seluruh skrip ini di Supabase Dashboard -> SQL Editor.

create extension if not exists pgcrypto;

-- 1. Daftar akun admin pengurus
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  nama text not null,
  peran text not null default 'admin',
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1 from public.admin_users
    where user_id = auth.uid()
  );
$$;

-- 2. Pengaturan & profil statis kabinet (1 baris id = 1)
create table if not exists public.site_settings (
  id int primary key default 1 check (id = 1),
  visi text,
  misi text[] not null default '{}',
  cerita_kabinet text,
  manifesto text,
  email_resmi text,
  alamat_sekretariat text,
  maps_url text,
  jam_layanan text,
  timeline jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

insert into public.site_settings (id)
values (1)
on conflict (id) do nothing;

-- 3. Pengurus kabinet
create table if not exists public.pengurus (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  nama text not null,
  jabatan text not null,
  kementerian text,
  is_pimpinan boolean not null default false,
  foto_url text,
  urutan int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 4. Program kerja
create table if not exists public.program (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  judul text not null,
  kementerian text not null,
  status text not null check (status in ('direncanakan', 'berjalan', 'selesai')),
  tanggal_mulai date,
  tanggal_selesai date,
  ringkasan text not null check (char_length(ringkasan) <= 200),
  konten text not null default '',
  penanggung_jawab text,
  gambar_url text,
  unggulan boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 5. Kabar & kegiatan
create table if not exists public.kabar (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  judul text not null,
  tanggal date not null,
  kategori text not null,
  ringkasan text not null,
  konten text not null default '',
  gambar_url text,
  penulis text,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 6. Galeri (album & foto)
create table if not exists public.galeri_album (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  judul text not null,
  tanggal date,
  deskripsi text,
  urutan int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.galeri_foto (
  id uuid primary key default gen_random_uuid(),
  album_id uuid not null references public.galeri_album(id) on delete cascade,
  gambar_url text not null,
  caption text not null,
  urutan int not null default 0,
  created_at timestamptz not null default now()
);

-- 7. Dokumen publik (PDF)
create table if not exists public.dokumen (
  id uuid primary key default gen_random_uuid(),
  judul text not null,
  tanggal date not null,
  berkas_url text not null,
  ukuran_kb int not null check (ukuran_kb >= 0),
  kategori text not null,
  created_at timestamptz not null default now()
);

-- 8. Aspirasi mahasiswa (akan dihubungkan penuh di Fase 6)
create table if not exists public.aspirasi (
  id uuid primary key default gen_random_uuid(),
  kategori text not null,
  isi text not null,
  anonim boolean not null default true,
  nama_pengirim text,
  kontak_pengirim text,
  status text not null default 'baru' check (status in ('baru', 'diproses', 'selesai')),
  created_at timestamptz not null default now()
);

-- Trigger updated_at otomatis
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_site_settings_updated on public.site_settings;
create trigger trg_site_settings_updated
before update on public.site_settings
for each row execute function public.set_updated_at();

drop trigger if exists trg_pengurus_updated on public.pengurus;
create trigger trg_pengurus_updated
before update on public.pengurus
for each row execute function public.set_updated_at();

drop trigger if exists trg_program_updated on public.program;
create trigger trg_program_updated
before update on public.program
for each row execute function public.set_updated_at();

drop trigger if exists trg_kabar_updated on public.kabar;
create trigger trg_kabar_updated
before update on public.kabar
for each row execute function public.set_updated_at();

-- Hak akses dasar (Row Level Security mengatur batasan baris)
grant usage on schema public to anon, authenticated;
grant select on public.site_settings, public.pengurus, public.program, public.kabar, public.galeri_album, public.galeri_foto, public.dokumen to anon, authenticated;
grant select, insert, update, delete on public.site_settings, public.pengurus, public.program, public.kabar, public.galeri_album, public.galeri_foto, public.dokumen, public.aspirasi to authenticated;
grant select on public.admin_users to authenticated;

-- Aktifkan RLS di semua tabel
alter table public.admin_users enable row level security;
alter table public.site_settings enable row level security;
alter table public.pengurus enable row level security;
alter table public.program enable row level security;
alter table public.kabar enable row level security;
alter table public.galeri_album enable row level security;
alter table public.galeri_foto enable row level security;
alter table public.dokumen enable row level security;
alter table public.aspirasi enable row level security;

-- Kebijakan admin_users
drop policy if exists "Admin baca daftar atau diri sendiri" on public.admin_users;
create policy "Admin baca daftar atau diri sendiri"
on public.admin_users for select to authenticated
using (user_id = auth.uid() or public.is_admin());

-- Kebijakan baca publik untuk konten terpublikasi
drop policy if exists "Publik baca site_settings" on public.site_settings;
create policy "Publik baca site_settings"
on public.site_settings for select to public
using (true);

drop policy if exists "Publik baca pengurus" on public.pengurus;
create policy "Publik baca pengurus"
on public.pengurus for select to public
using (true);

drop policy if exists "Publik baca program" on public.program;
create policy "Publik baca program"
on public.program for select to public
using (true);

drop policy if exists "Publik baca kabar terbit atau admin" on public.kabar;
create policy "Publik baca kabar terbit atau admin"
on public.kabar for select to public
using (published = true or public.is_admin());

drop policy if exists "Publik baca galeri_album" on public.galeri_album;
create policy "Publik baca galeri_album"
on public.galeri_album for select to public
using (true);

drop policy if exists "Publik baca galeri_foto" on public.galeri_foto;
create policy "Publik baca galeri_foto"
on public.galeri_foto for select to public
using (true);

drop policy if exists "Publik baca dokumen" on public.dokumen;
create policy "Publik baca dokumen"
on public.dokumen for select to public
using (true);

-- Kebijakan tulis khusus admin
drop policy if exists "Admin kelola site_settings" on public.site_settings;
create policy "Admin kelola site_settings"
on public.site_settings for all to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "Admin kelola pengurus" on public.pengurus;
create policy "Admin kelola pengurus"
on public.pengurus for all to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "Admin kelola program" on public.program;
create policy "Admin kelola program"
on public.program for all to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "Admin kelola kabar" on public.kabar;
create policy "Admin kelola kabar"
on public.kabar for all to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "Admin kelola galeri_album" on public.galeri_album;
create policy "Admin kelola galeri_album"
on public.galeri_album for all to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "Admin kelola galeri_foto" on public.galeri_foto;
create policy "Admin kelola galeri_foto"
on public.galeri_foto for all to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "Admin kelola dokumen" on public.dokumen;
create policy "Admin kelola dokumen"
on public.dokumen for all to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "Admin baca dan kelola aspirasi" on public.aspirasi;
create policy "Admin baca dan kelola aspirasi"
on public.aspirasi for select to authenticated
using (public.is_admin());

drop policy if exists "Admin ubah aspirasi" on public.aspirasi;
create policy "Admin ubah aspirasi"
on public.aspirasi for update to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "Admin hapus aspirasi" on public.aspirasi;
create policy "Admin hapus aspirasi"
on public.aspirasi for delete to authenticated
using (public.is_admin());

-- Storage buckets publik (media foto & dokumen PDF)
insert into storage.buckets (id, name, public)
values ('media', 'media', true), ('dokumen', 'dokumen', true)
on conflict (id) do update set public = excluded.public;

drop policy if exists "Publik baca storage media dan dokumen" on storage.objects;
create policy "Publik baca storage media dan dokumen"
on storage.objects for select to public
using (bucket_id in ('media', 'dokumen'));

drop policy if exists "Admin unggah storage media dan dokumen" on storage.objects;
create policy "Admin unggah storage media dan dokumen"
on storage.objects for insert to authenticated
with check (bucket_id in ('media', 'dokumen') and public.is_admin());

drop policy if exists "Admin ubah storage media dan dokumen" on storage.objects;
create policy "Admin ubah storage media dan dokumen"
on storage.objects for update to authenticated
using (bucket_id in ('media', 'dokumen') and public.is_admin())
with check (bucket_id in ('media', 'dokumen') and public.is_admin());

drop policy if exists "Admin hapus storage media dan dokumen" on storage.objects;
create policy "Admin hapus storage media dan dokumen"
on storage.objects for delete to authenticated
using (bucket_id in ('media', 'dokumen') and public.is_admin());
