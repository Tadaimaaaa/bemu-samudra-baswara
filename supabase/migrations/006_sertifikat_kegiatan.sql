-- Migrasi Verifikasi Kelayakan & Cetak E-Sertifikat Kegiatan
-- Jalankan di Supabase Dashboard -> SQL Editor setelah 001_initial_schema.sql.

create table if not exists public.sertifikat_kegiatan (
  id uuid primary key default gen_random_uuid(),
  nama text not null,
  tema text,
  tanggal date not null,
  penyelenggara text not null default 'BEMU REMA UPI "YPTK" Padang',
  kode_nomor text,
  aktif boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.sertifikat_penerima (
  id uuid primary key default gen_random_uuid(),
  kegiatan_id uuid not null references public.sertifikat_kegiatan(id) on delete cascade,
  nama text not null,
  nama_normalized text not null,
  nim text,
  peran text not null default 'Peserta',
  nomor_sertifikat text,
  layak boolean not null default true,
  catatan_kelayakan text,
  created_at timestamptz not null default now()
);

create index if not exists idx_sertifikat_penerima_lookup
  on public.sertifikat_penerima (kegiatan_id, nama_normalized);

grant select on public.sertifikat_kegiatan to anon, authenticated;
grant insert, update, delete on public.sertifikat_kegiatan to authenticated;
grant select, insert, update, delete on public.sertifikat_kegiatan to service_role;

-- Tabel penerima TIDAK diberikan akses select ke anon agar daftar mahasiswa tetap privat;
-- verifikasi publik dilakukan via RPC SECURITY DEFINER atau service role.
grant select, insert, update, delete on public.sertifikat_penerima to authenticated, service_role;

alter table public.sertifikat_kegiatan enable row level security;
alter table public.sertifikat_penerima enable row level security;

drop policy if exists "Publik baca sertifikat_kegiatan" on public.sertifikat_kegiatan;
create policy "Publik baca sertifikat_kegiatan"
on public.sertifikat_kegiatan for select to public
using (aktif = true or public.is_admin());

drop policy if exists "Admin kelola sertifikat_kegiatan" on public.sertifikat_kegiatan;
create policy "Admin kelola sertifikat_kegiatan"
on public.sertifikat_kegiatan for all to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "Admin kelola sertifikat_penerima" on public.sertifikat_penerima;
create policy "Admin kelola sertifikat_penerima"
on public.sertifikat_penerima for all to authenticated
using (public.is_admin())
with check (public.is_admin());

create or replace function public.cek_kelayakan_sertifikat(
  p_kegiatan_id uuid,
  p_nama text,
  p_nim text default null
)
returns table (
  id uuid,
  nama text,
  nim text,
  peran text,
  nomor_sertifikat text,
  layak boolean,
  catatan_kelayakan text,
  kegiatan_nama text,
  kegiatan_tema text,
  kegiatan_tanggal date,
  kegiatan_penyelenggara text,
  kegiatan_kode_nomor text
)
language sql
security definer
set search_path = public
as $$
  with normalized as (
    select
      lower(trim(regexp_replace(coalesce(p_nama, ''), '\s+', ' ', 'g'))) as nama_norm,
      nullif(lower(trim(coalesce(p_nim, ''))), '') as nim_norm
  )
  select
    p.id,
    p.nama,
    p.nim,
    p.peran,
    p.nomor_sertifikat,
    p.layak,
    p.catatan_kelayakan,
    k.nama as kegiatan_nama,
    k.tema as kegiatan_tema,
    k.tanggal as kegiatan_tanggal,
    k.penyelenggara as kegiatan_penyelenggara,
    k.kode_nomor as kegiatan_kode_nomor
  from public.sertifikat_penerima p
  join public.sertifikat_kegiatan k on k.id = p.kegiatan_id
  cross join normalized n
  where k.id = p_kegiatan_id
    and k.aktif = true
    and n.nama_norm <> ''
    and p.nama_normalized = n.nama_norm
    and (
      n.nim_norm is null
      or lower(trim(coalesce(p.nim, ''))) = n.nim_norm
    )
  limit 10;
$$;

grant execute on function public.cek_kelayakan_sertifikat(uuid, text, text) to anon, authenticated, service_role;
