-- Pengaturan akun (SRS 6.1): bahasa, tema, dan hapus otomatis tong sampah, tersinkron antar perangkat.
-- Satu baris per akun, kunci utamanya akun_id (ERD SRS 6.3). Pengaturan perangkat (diagram terakhir,
-- Last updated) hanya disimpan di perangkat.

create table public.pengaturan_akun (
  akun_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  bahasa text not null default 'en' check (bahasa in ('id', 'en')),
  tema text not null default 'terang' check (tema in ('terang', 'gelap')),
  hapus_otomatis_tong_sampah_hari smallint check (hapus_otomatis_tong_sampah_hari in (7, 30, 90)),
  dibuat_pada timestamptz not null default now(),
  diubah_pada timestamptz not null default now(),
  versi integer not null default 1 check (versi >= 1)
);

comment on table public.pengaturan_akun is 'Pengaturan akun yang tersinkron (SRS 6.1, FR-016, FR-038, FR-039).';

alter table public.pengaturan_akun enable row level security;

-- Klien hanya membaca, membuat, dan mengubah pengaturannya sendiri. Baris terhapus bersama akun.
grant select, insert, update on public.pengaturan_akun to authenticated;

create policy pengaturan_akun_milik_sendiri on public.pengaturan_akun
  for all to authenticated
  using (akun_id = (select auth.uid()))
  with check (akun_id = (select auth.uid()));

create trigger jaga_baris_baru
  before insert on public.pengaturan_akun
  for each row execute function privat.jaga_baris_baru();

create trigger jaga_perubahan
  before update on public.pengaturan_akun
  for each row execute function privat.jaga_perubahan();
