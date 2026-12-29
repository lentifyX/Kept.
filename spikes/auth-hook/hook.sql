-- Spike SRS 9.11 butir 5: hook Before User Created membatasi pendaftaran (FR-001, NFR-048).
-- Bukan migrasi fitur. Dipasang ke Supabase lokal dengan: node spikes/auth-hook/apply.mjs
--
-- Email Pemilik TIDAK ditulis di repo. Isi langsung di database:
--   insert into spike_privat.konfigurasi (kunci, nilai) values ('email_pemilik', '<email>')
--   on conflict (kunci) do update set nilai = excluded.nilai;

create schema if not exists spike_privat;
revoke all on schema spike_privat from public, anon, authenticated;
grant usage on schema spike_privat to supabase_auth_admin;

create table if not exists spike_privat.konfigurasi (
  kunci text primary key,
  nilai text not null
);
revoke all on spike_privat.konfigurasi from public, anon, authenticated;
grant select on spike_privat.konfigurasi to supabase_auth_admin;

create or replace function spike_privat.sebelum_pengguna_dibuat(event jsonb)
returns jsonb
language plpgsql
stable
set search_path = ''
as $$
declare
  v_email text := lower(btrim(event -> 'user' ->> 'email'));
  v_nama text := btrim(coalesce(event -> 'user' -> 'user_metadata' ->> 'nama', ''));
  v_pemilik text;
  -- Satu pesan untuk semua alasan (FR-001 KP 12).
  v_tolak constant jsonb := jsonb_build_object(
    'error', jsonb_build_object('http_code', 403, 'message', 'signup_rejected'));
begin
  select lower(btrim(nilai)) into v_pemilik
  from spike_privat.konfigurasi where kunci = 'email_pemilik';

  -- Tanpa email Pemilik di konfigurasi, semua pendaftaran ditolak.
  if v_pemilik is null or v_email is distinct from v_pemilik then
    return v_tolak;
  end if;
  if char_length(v_nama) = 0 or char_length(v_nama) > 50 then
    return v_tolak;
  end if;
  -- Satu akun (NFR-048). Akun belum terverifikasi yang lebih tua dari 24 jam tidak
  -- menghalangi (KP 9); penghapusannya tugas terpisah.
  if exists (
    select 1 from auth.users
    where deleted_at is null
      and (email_confirmed_at is not null or created_at > now() - interval '24 hours')
  ) then
    return v_tolak;
  end if;
  return '{}'::jsonb;
end;
$$;

revoke all on function spike_privat.sebelum_pengguna_dibuat(jsonb) from public, anon, authenticated;
grant execute on function spike_privat.sebelum_pengguna_dibuat(jsonb) to supabase_auth_admin;
