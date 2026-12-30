-- Hak bawaan Supabase di public dicabut agar pemulihan cadangan tidak membuka akses anon lagi (F-14);
-- setiap tabel dan fungsi memberi hak secara eksplisit.

alter default privileges for role postgres in schema public
  revoke all on tables from anon, authenticated, service_role;
alter default privileges for role postgres in schema public
  revoke all on sequences from anon, authenticated, service_role;
alter default privileges for role postgres in schema public
  revoke all on functions from anon, authenticated, service_role;
-- Hak EXECUTE untuk PUBLIC adalah bawaan global Postgres; pencabutan per skema tidak menghapusnya.
alter default privileges for role postgres
  revoke execute on functions from public;

create schema privat;
revoke all on schema privat from public, anon, authenticated, service_role;

-- dibuat_pada memakai waktu perangkat bila dikirim, karena data bisa dibuat saat offline.
create function privat.jaga_baris_baru()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.versi is distinct from 1 then
    raise exception 'versi_awal_tidak_sesuai' using errcode = 'P0001';
  end if;
  new.diubah_pada := now();
  return new;
end;
$$;

create function privat.jaga_perubahan()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.versi is distinct from old.versi + 1 then
    raise exception 'versi_tidak_sesuai' using errcode = 'P0001';
  end if;
  if new.akun_id is distinct from old.akun_id then
    raise exception 'pemilik_tidak_boleh_diubah' using errcode = 'P0001';
  end if;
  new.dibuat_pada := old.dibuat_pada;
  new.diubah_pada := now();
  return new;
end;
$$;

revoke all on function privat.jaga_baris_baru() from public, anon, authenticated, service_role;
revoke all on function privat.jaga_perubahan() from public, anon, authenticated, service_role;
