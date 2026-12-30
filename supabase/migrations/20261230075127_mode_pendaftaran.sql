-- FR-001 KP 16 sampai 18 (K9).
create or replace function privat.sebelum_pengguna_dibuat(event jsonb)
returns jsonb
language plpgsql
stable
set search_path = ''
as $$
declare
  v_email text := lower(btrim(event -> 'user' ->> 'email'));
  v_nama text := btrim(coalesce(event -> 'user' -> 'user_metadata' ->> 'nama', ''));
  v_mode text;
  v_pemilik text;
  v_tolak constant jsonb := '{"error":{"http_code":403,"message":"signup_rejected"}}'::jsonb;
begin
  if v_email is null or char_length(v_nama) not between 1 and 50 then
    return v_tolak;
  end if;

  select lower(btrim(nilai)) into v_mode from privat.konfigurasi where kunci = 'mode_pendaftaran';
  v_mode := coalesce(v_mode, 'pemilik');

  if v_mode = 'publik' then
    return '{}'::jsonb;
  end if;
  if v_mode <> 'pemilik' then
    return v_tolak;
  end if;

  select nullif(lower(btrim(nilai)), '') into v_pemilik
  from privat.konfigurasi where kunci = 'email_pemilik';
  if v_pemilik is null or v_email <> v_pemilik then
    return v_tolak;
  end if;
  -- Batas 24 jam sama dengan privat.hapus_akun_belum_terverifikasi (K6).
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
