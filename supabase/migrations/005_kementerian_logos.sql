-- Migrasi Daftar Logo Kementerian (Marquee di bawah Sambutan Presma)
-- Jalankan di Supabase Dashboard -> SQL Editor setelah 001_initial_schema.sql.

create table if not exists public.kementerian_logos (
  id uuid primary key default gen_random_uuid(),
  nama text not null,
  singkatan text,
  logo_url text not null,
  urutan int not null default 0,
  created_at timestamptz not null default now()
);

grant select on public.kementerian_logos to anon, authenticated;
grant select, insert, update, delete on public.kementerian_logos to authenticated;

alter table public.kementerian_logos enable row level security;

drop policy if exists "Publik baca kementerian_logos" on public.kementerian_logos;
create policy "Publik baca kementerian_logos"
on public.kementerian_logos for select to public
using (true);

drop policy if exists "Admin kelola kementerian_logos" on public.kementerian_logos;
create policy "Admin kelola kementerian_logos"
on public.kementerian_logos for all to authenticated
using (public.is_admin())
with check (public.is_admin());
