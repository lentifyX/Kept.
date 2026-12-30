-- Hook Before User Created (FR-001, NFR-048). Dipasang di supabase/config.jsonc (auth.hook.before_user_created).
--
-- Email Pemilik tidak ditulis di repositori. Di cloud diisi langsung di database:
--   insert into privat.konfigurasi (kunci, nilai) values ('email_pemilik', '<email>')
--   on conflict (kunci) do update set nilai = excluded.nilai;
-- Di lokal diisi supabase/seed.sql dengan email uji.

create table privat.konfigurasi (
  kunci text primary key,
  nilai text not null
);
comment on table privat.konfigurasi is 'Konfigurasi server yang tidak terbuka lewat API.';
revoke all on privat.konfigurasi from public, anon, authenticated, service_role;

create function privat.sebelum_pengguna_dibuat(event jsonb)
returns jsonb
language plpgsql
stable
set search_path = ''
as $$
declare
  v_email text := lower(btrim(event -> 'user' ->> 'email'));
  v_nama text := btrim(coalesce(event -> 'user' -> 'user_metadata' ->> 'nama', ''));
  v_pemilik text;
  -- Satu respons untuk semua alasan agar email dan keberadaan akun tidak bocor (FR-001 KP 12).
  v_tolak constant jsonb := '{"error":{"http_code":403,"message":"signup_rejected"}}'::jsonb;
begin
  select nullif(lower(btrim(nilai)), '') into v_pemilik
  from privat.konfigurasi where kunci = 'email_pemilik';

  if v_pemilik is null or v_email is distinct from v_pemilik then
    return v_tolak;
  end if;
  if char_length(v_nama) not between 1 and 50 then
    return v_tolak;
  end if;
  -- Satu akun. Akun belum terverifikasi yang email verifikasi terakhirnya lebih dari 24 jam lalu
  -- tidak menghalangi (KP 9); aturan yang sama dipakai privat.hapus_akun_belum_terverifikasi.
  if exists (
    select 1 from auth.users
    where deleted_at is null
      and (email_confirmed_at is not null
        or coalesce(confirmation_sent_at, created_at) > now() - interval '24 hours')
  ) then
    return v_tolak;
  end if;
  return '{}'::jsonb;
end;
$$;
revoke all on function privat.sebelum_pengguna_dibuat(jsonb) from public, anon, authenticated, service_role;

-- Layanan Auth memanggil hook sebagai supabase_auth_admin.
grant usage on schema privat to supabase_auth_admin;
grant select on privat.konfigurasi to supabase_auth_admin;
grant execute on function privat.sebelum_pengguna_dibuat(jsonb) to supabase_auth_admin;
