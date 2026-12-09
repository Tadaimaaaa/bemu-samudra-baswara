-- Migrasi Dukungan Desain Template Sertifikat Kustom
-- Jalankan di Supabase Dashboard -> SQL Editor setelah 006_sertifikat_kegiatan.sql.

alter table public.sertifikat_kegiatan
  add column if not exists template_url text,
  add column if not exists nama_posisi_y numeric not null default 47,
  add column if not exists nama_warna text not null default '#081b30',
  add column if not exists nama_ukuran int not null default 46,
  add column if not exists tampilkan_nomor boolean not null default false,
  add column if not exists nomor_posisi_y numeric not null default 33,
  add column if not exists tampilkan_peran boolean not null default false,
  add column if not exists peran_posisi_y numeric not null default 56;

drop function if exists public.cek_kelayakan_sertifikat(uuid, text, text);

create function public.cek_kelayakan_sertifikat(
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
  kegiatan_kode_nomor text,
  template_url text,
  nama_posisi_y numeric,
  nama_warna text,
  nama_ukuran int,
  tampilkan_nomor boolean,
  nomor_posisi_y numeric,
  tampilkan_peran boolean,
  peran_posisi_y numeric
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
    k.kode_nomor as kegiatan_kode_nomor,
    k.template_url,
    k.nama_posisi_y,
    k.nama_warna,
    k.nama_ukuran,
    k.tampilkan_nomor,
    k.nomor_posisi_y,
    k.tampilkan_peran,
    k.peran_posisi_y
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
