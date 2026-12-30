begin;
select plan(18);

delete from auth.users;
delete from privat.konfigurasi;
insert into privat.konfigurasi (kunci, nilai) values ('email_pemilik', 'pemilik@contoh.test');

create function pg_temp.daftar(p_email text, p_metadata jsonb default '{"nama":"Pengguna"}')
returns jsonb language sql as $$
  select privat.sebelum_pengguna_dibuat(jsonb_build_object(
    'metadata', jsonb_build_object('name', 'before-user-created'),
    'user', jsonb_build_object('email', p_email, 'user_metadata', p_metadata)))
$$;

create function pg_temp.tolak() returns jsonb language sql as $$
  select '{"error":{"http_code":403,"message":"signup_rejected"}}'::jsonb
$$;

create function pg_temp.mode(p_nilai text) returns void language sql as $$
  delete from privat.konfigurasi where kunci = 'mode_pendaftaran';
  insert into privat.konfigurasi (kunci, nilai) select 'mode_pendaftaran', p_nilai where p_nilai is not null;
$$;

select is(pg_temp.daftar('pemilik@contoh.test'), '{}'::jsonb,
  'TC-FR-001-16: tanpa nilai mode, email Pemilik diterima');
select is(pg_temp.daftar('orang.lain@contoh.test'), pg_temp.tolak(),
  'TC-FR-001-16: tanpa nilai mode, email lain ditolak');

select pg_temp.mode('pemilik');
select is(pg_temp.daftar('pemilik@contoh.test'), '{}'::jsonb, 'mode pemilik: email Pemilik diterima');
select is(pg_temp.daftar('orang.lain@contoh.test'), pg_temp.tolak(), 'mode pemilik: email lain ditolak');

select pg_temp.mode('tertutup');
select is(pg_temp.daftar('pemilik@contoh.test'), pg_temp.tolak(),
  'TC-FR-001-16: nilai tidak dikenal: email Pemilik pun ditolak');
select pg_temp.mode('   ');
select is(pg_temp.daftar('pemilik@contoh.test'), pg_temp.tolak(),
  'TC-FR-001-16: nilai kosong dianggap tidak dikenal: ditolak');

select pg_temp.mode('publik');
select is(pg_temp.daftar('orang.lain@contoh.test'), '{}'::jsonb,
  'TC-FR-001-17: mode publik, email selain email Pemilik diterima');
select is(pg_temp.daftar('pemilik@contoh.test'), '{}'::jsonb, 'mode publik: email Pemilik juga diterima');

insert into auth.users (id, email, created_at, email_confirmed_at)
values ('00000000-0000-0000-0000-0000000000d1', 'pertama@contoh.test', now() - interval '3 days', now() - interval '3 days');
select is(pg_temp.daftar('kedua@contoh.test'), '{}'::jsonb,
  'TC-FR-001-17: mode publik, akun terverifikasi lain sudah ada: tetap diterima');
insert into auth.users (id, email, created_at, confirmation_sent_at)
values ('00000000-0000-0000-0000-0000000000d2', 'baru@contoh.test', now(), now());
select is(pg_temp.daftar('ketiga@contoh.test'), '{}'::jsonb,
  'TC-FR-001-17: mode publik, akun belum terverifikasi lain sudah ada: tetap diterima');

select pg_temp.mode('  Publik ');
select is(pg_temp.daftar('keempat@contoh.test'), '{}'::jsonb, 'nilai mode tidak peka huruf besar dan spasi');

delete from privat.konfigurasi where kunci = 'email_pemilik';
select is(pg_temp.daftar('kelima@contoh.test'), '{}'::jsonb,
  'mode publik tidak memerlukan email Pemilik di konfigurasi');

select is(pg_temp.daftar('orang.lain@contoh.test', '{}'), pg_temp.tolak(),
  'TC-FR-001-18: mode publik, tanpa nama ditolak');
select is(pg_temp.daftar('orang.lain@contoh.test', '{"nama":"  "}'), pg_temp.tolak(),
  'TC-FR-001-18: mode publik, nama berisi spasi saja ditolak');
select is(pg_temp.daftar('orang.lain@contoh.test', jsonb_build_object('nama', repeat('n', 51))), pg_temp.tolak(),
  'TC-FR-001-18: mode publik, nama 51 karakter ditolak');
select is(pg_temp.daftar('orang.lain@contoh.test', jsonb_build_object('nama', repeat('n', 50))), '{}'::jsonb,
  'mode publik, nama tepat 50 karakter diterima');
select is(pg_temp.daftar(null), pg_temp.tolak(), 'mode publik, tanpa email ditolak');

select ok(
  not has_table_privilege('anon', 'privat.konfigurasi', 'select, insert, update, delete')
  and not has_table_privilege('authenticated', 'privat.konfigurasi', 'select, insert, update, delete')
  and not has_table_privilege('service_role', 'privat.konfigurasi', 'select, insert, update, delete')
  and not has_table_privilege('supabase_auth_admin', 'privat.konfigurasi', 'insert, update, delete'),
  'mode pendaftaran tidak dapat dibaca atau diubah lewat API maupun layanan Auth'
);

select * from finish();
rollback;
