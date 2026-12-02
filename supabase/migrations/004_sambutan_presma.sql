-- Migrasi Sambutan Presiden Mahasiswa
-- Jalankan di Supabase Dashboard -> SQL Editor setelah 003_hero_foto.sql.

alter table public.site_settings
  add column if not exists presma_nama text,
  add column if not exists presma_foto_url text,
  add column if not exists presma_sambutan text;
