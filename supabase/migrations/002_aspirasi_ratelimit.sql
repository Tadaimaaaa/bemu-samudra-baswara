-- Migrasi Fase 6: Dukungan tindak lanjut aspirasi & rate limiting server-side
-- Jalankan di Supabase Dashboard -> SQL Editor setelah 001_initial_schema.sql.

alter table public.aspirasi
  add column if not exists catatan_admin text,
  add column if not exists updated_at timestamptz not null default now();

drop trigger if exists trg_aspirasi_updated on public.aspirasi;
create trigger trg_aspirasi_updated
before update on public.aspirasi
for each row execute function public.set_updated_at();

-- Tabel log rate limit berdasarkan hash IP (tanpa menyimpan IP mentah)
create table if not exists public.aspirasi_rate_limits (
  id bigserial primary key,
  ip_hash text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_aspirasi_rate_limits_ip_created
on public.aspirasi_rate_limits (ip_hash, created_at desc);

-- Aktifkan RLS tanpa policy publik: hanya diakses oleh service role / fungsi security definer
alter table public.aspirasi_rate_limits enable row level security;

create or replace function public.check_and_record_aspirasi_rate_limit(
  p_ip_hash text,
  p_window_seconds int default 900,
  p_max_requests int default 5
)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_count int;
  v_cutoff timestamptz;
begin
  v_cutoff := now() - make_interval(secs => p_window_seconds);

  delete from public.aspirasi_rate_limits
  where created_at < v_cutoff;

  select count(*) into v_count
  from public.aspirasi_rate_limits
  where ip_hash = p_ip_hash
    and created_at >= v_cutoff;

  if v_count >= p_max_requests then
    return false;
  end if;

  insert into public.aspirasi_rate_limits (ip_hash)
  values (p_ip_hash);

  return true;
end;
$$;
