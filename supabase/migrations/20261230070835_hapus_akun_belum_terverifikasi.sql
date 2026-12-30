-- Akun yang belum terverifikasi dihapus server setelah 24 jam (FR-001). Dijalankan pg_cron setiap jam,
-- sehingga akun terhapus antara 24 dan 25 jam setelah email verifikasi terakhir.

create extension if not exists pg_cron with schema pg_catalog;

create function privat.hapus_akun_belum_terverifikasi()
returns integer
language plpgsql
set search_path = ''
as $$
declare
  v_jumlah integer;
begin
  -- Batasnya sama dengan hook pendaftaran: email verifikasi terakhir, atau waktu dibuat bila tidak ada.
  delete from auth.users
  where email_confirmed_at is null
    and coalesce(confirmation_sent_at, created_at) < now() - interval '24 hours';
  get diagnostics v_jumlah = row_count;
  return v_jumlah;
end;
$$;
revoke all on function privat.hapus_akun_belum_terverifikasi() from public, anon, authenticated, service_role;

select cron.schedule(
  'hapus_akun_belum_terverifikasi',
  '0 * * * *',
  'select privat.hapus_akun_belum_terverifikasi()'
);
