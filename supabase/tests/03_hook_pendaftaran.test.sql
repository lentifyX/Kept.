-- Hook Before User Created (FR-001, NFR-048): hanya email Pemilik, nama 1 sampai 50 karakter, satu akun,
-- dan satu respons untuk semua penolakan.
begin;
select plan(26);

-- Keadaan awal yang pasti: tanpa akun, email Pemilik uji di konfigurasi (bukan email asli).
delete from auth.users;

select has_table('privat', 'konfigurasi', 'tabel privat.konfigurasi ada');
select has_function('privat', 'sebelum_pengguna_dibuat', array['jsonb'], 'fungsi hook ada');

delete from privat.konfigurasi;
insert into privat.konfigurasi (kunci, nilai) values ('email_pemilik', 'pemilik@contoh.test');

create function pg_temp.daftar(p_email text, p_metadata jsonb default '{"nama":"Pemilik"}')
returns jsonb language sql as $$
  select privat.sebelum_pengguna_dibuat(jsonb_build_object(
    'metadata', jsonb_build_object('name', 'before-user-created'),
    'user', jsonb_build_object('email', p_email, 'user_metadata', p_metadata)))
$$;

create function pg_temp.tolak() returns jsonb language sql as $$
  select '{"error":{"http_code":403,"message":"signup_rejected"}}'::jsonb
$$;

-- Diterima.
select is(pg_temp.daftar('pemilik@contoh.test'), '{}'::jsonb,
  'TC-FR-001-01: email Pemilik dengan nama, belum ada akun: diterima');
select is(pg_temp.daftar('  Pemilik@Contoh.TEST '), '{}'::jsonb,
  'email Pemilik dengan huruf besar dan spasi di tepi: diterima');
select is(pg_temp.daftar('pemilik@contoh.test', jsonb_build_object('nama', repeat('n', 50))), '{}'::jsonb,
  'nama tepat 50 karakter: diterima');

-- Ditolak, semuanya dengan respons yang sama (TC-FR-001-12).
select is(pg_temp.daftar('orang.lain@contoh.test'), pg_temp.tolak(),
  'TC-FR-001-08: email selain email Pemilik ditolak');
select is(pg_temp.daftar('pemilik@contoh.test.id'), pg_temp.tolak(),
  'TC-FR-001-08: email yang hanya mirip email Pemilik ditolak');
select is(pg_temp.daftar(null), pg_temp.tolak(), 'tanpa email ditolak');
select is(pg_temp.daftar('pemilik@contoh.test', '{}'), pg_temp.tolak(),
  'TC-FR-001-10: tanpa nama ditolak');
select is(pg_temp.daftar('pemilik@contoh.test', '{"nama":"   "}'), pg_temp.tolak(),
  'TC-FR-001-10: nama berisi spasi saja ditolak');
select is(pg_temp.daftar('pemilik@contoh.test', jsonb_build_object('nama', repeat('n', 51))), pg_temp.tolak(),
  'TC-FR-001-13: nama 51 karakter ditolak');

-- Satu akun (NFR-048).
insert into auth.users (id, email, created_at, email_confirmed_at)
values ('00000000-0000-0000-0000-0000000000a1', 'lama@contoh.test', now() - interval '30 days', now() - interval '30 days');
select is(pg_temp.daftar('pemilik@contoh.test'), pg_temp.tolak(),
  'TC-FR-001-02: akun terverifikasi sudah ada: ditolak');

update auth.users set email_confirmed_at = null, created_at = now() - interval '1 hour',
  confirmation_sent_at = now() - interval '1 hour';
select is(pg_temp.daftar('pemilik@contoh.test'), pg_temp.tolak(),
  'akun belum terverifikasi berumur 1 jam: ditolak');

update auth.users set created_at = now() - interval '25 hours', confirmation_sent_at = now() - interval '2 hours';
select is(pg_temp.daftar('pemilik@contoh.test'), pg_temp.tolak(),
  'akun belum terverifikasi yang email verifikasinya dikirim ulang 2 jam lalu: ditolak');

update auth.users set confirmation_sent_at = now() - interval '25 hours';
select is(pg_temp.daftar('pemilik@contoh.test'), '{}'::jsonb,
  'TC-FR-001-09: akun belum terverifikasi lebih dari 24 jam tidak menghalangi');

update auth.users set confirmation_sent_at = null;
select is(pg_temp.daftar('pemilik@contoh.test'), '{}'::jsonb,
  'TC-FR-001-09: akun lama tanpa email verifikasi juga tidak menghalangi');

-- Penolakan sebelum dan sesudah akun ada tetap sama.
update auth.users set email_confirmed_at = now();
select is(pg_temp.daftar('orang.lain@contoh.test', '{}'), pg_temp.tolak(),
  'TC-FR-001-12: beberapa alasan sekaligus: respons tetap sama');
delete from auth.users;

-- Tanpa email Pemilik di konfigurasi, semua pendaftaran ditolak.
delete from privat.konfigurasi where kunci = 'email_pemilik';
select is(pg_temp.daftar('pemilik@contoh.test'), pg_temp.tolak(),
  'konfigurasi kosong: email apa pun ditolak');
insert into privat.konfigurasi (kunci, nilai) values ('email_pemilik', '   ');
select is(pg_temp.daftar('pemilik@contoh.test'), pg_temp.tolak(),
  'email Pemilik kosong di konfigurasi: ditolak');

-- Hak akses: hanya layanan Auth yang memanggil hook dan membaca konfigurasi.
select ok(has_function_privilege('supabase_auth_admin', 'privat.sebelum_pengguna_dibuat(jsonb)', 'execute'),
  'supabase_auth_admin boleh menjalankan hook');
select ok(has_schema_privilege('supabase_auth_admin', 'privat', 'usage'),
  'supabase_auth_admin boleh memakai skema privat');
select ok(has_table_privilege('supabase_auth_admin', 'privat.konfigurasi', 'select'),
  'supabase_auth_admin boleh membaca konfigurasi');
select ok(not has_table_privilege('supabase_auth_admin', 'privat.konfigurasi', 'insert, update, delete'),
  'supabase_auth_admin tidak boleh mengubah konfigurasi');
select ok(
  not has_function_privilege('anon', 'privat.sebelum_pengguna_dibuat(jsonb)', 'execute')
  and not has_function_privilege('authenticated', 'privat.sebelum_pengguna_dibuat(jsonb)', 'execute'),
  'anon dan authenticated tidak boleh menjalankan hook');
select ok(
  not has_table_privilege('anon', 'privat.konfigurasi', 'select')
  and not has_table_privilege('authenticated', 'privat.konfigurasi', 'select')
  and not has_table_privilege('service_role', 'privat.konfigurasi', 'select'),
  'email Pemilik tidak terbaca lewat API (anon, authenticated, service_role)');
select ok(
  not has_function_privilege('supabase_auth_admin', 'privat.jaga_perubahan()', 'execute'),
  'hak layanan Auth tidak meluas ke fungsi privat lain');

select * from finish();
rollback;
