-- Migrasi Hero Foto Kepengurusan
-- Jalankan di Supabase Dashboard -> SQL Editor setelah 001_initial_schema.sql.

alter table public.site_settings
  add column if not exists hero_foto_url text;
