-- Penghapusan akun belum terverifikasi setelah 24 jam (FR-001), dijadwalkan pg_cron (keputusan K3 Sprint 1).
begin;
select plan(10);

delete from auth.users;

select has_extension('pg_cron', 'pg_cron terpasang');
select has_function('privat', 'hapus_akun_belum_terverifikasi', array[]::text[], 'fungsi penghapusan ada');

insert into auth.users (id, email, created_at, confirmation_sent_at, email_confirmed_at) values
  -- Dihapus: belum terverifikasi dan email verifikasi terakhir lebih dari 24 jam lalu.
  ('00000000-0000-0000-0000-0000000000c1', 'tua@contoh.test', now() - interval '25 hours', now() - interval '25 hours', null),
  ('00000000-0000-0000-0000-0000000000c2', 'tua.tanpa.kirim@contoh.test', now() - interval '25 hours', null, null),
  -- Tetap: masih dalam 24 jam, dikirim ulang baru-baru ini, atau sudah terverifikasi.
  ('00000000-0000-0000-0000-0000000000c3', 'muda@contoh.test', now() - interval '23 hours', now() - interval '23 hours', null),
  ('00000000-0000-0000-0000-0000000000c4', 'kirim.ulang@contoh.test', now() - interval '30 hours', now() - interval '1 hour', null),
  ('00000000-0000-0000-0000-0000000000c5', 'terverifikasi@contoh.test', now() - interval '40 days', now() - interval '40 days', now() - interval '40 days');

insert into public.pengaturan_akun (akun_id) values ('00000000-0000-0000-0000-0000000000c1');

select is(privat.hapus_akun_belum_terverifikasi(), 2, 'dua akun belum terverifikasi lebih dari 24 jam dihapus');
select results_eq(
  $$select email::text from auth.users order by email$$,
  $$values ('kirim.ulang@contoh.test'), ('muda@contoh.test'), ('terverifikasi@contoh.test')$$,
  'akun muda, akun yang baru dikirimi ulang email verifikasi, dan akun terverifikasi tetap ada'
);
select is((select count(*)::int from public.pengaturan_akun), 0, 'data akun yang dihapus ikut terhapus');
select is(privat.hapus_akun_belum_terverifikasi(), 0, 'dijalankan lagi: tidak ada yang dihapus');

-- Jadwal.
select is(
  (select schedule from cron.job where jobname = 'hapus_akun_belum_terverifikasi'),
  '0 * * * *',
  'dijadwalkan setiap jam'
);
select is(
  (select command from cron.job where jobname = 'hapus_akun_belum_terverifikasi'),
  'select privat.hapus_akun_belum_terverifikasi()',
  'jadwal menjalankan fungsi penghapusan'
);

-- Hak akses.
select ok(
  not has_function_privilege('anon', 'privat.hapus_akun_belum_terverifikasi()', 'execute')
  and not has_function_privilege('authenticated', 'privat.hapus_akun_belum_terverifikasi()', 'execute')
  and not has_function_privilege('service_role', 'privat.hapus_akun_belum_terverifikasi()', 'execute'),
  'anon, authenticated, dan service_role tidak boleh menjalankan penghapusan'
);
select ok(
  not has_function_privilege('supabase_auth_admin', 'privat.hapus_akun_belum_terverifikasi()', 'execute'),
  'layanan Auth tidak boleh menjalankan penghapusan'
);

select * from finish();
rollback;
