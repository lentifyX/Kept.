-- Tabel pengaturan_akun (SRS 6.1): struktur, batas nilai (NFR-049), penjaga versi, dan RLS lintas pemilik (NFR-046).
begin;
select plan(24);

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000000a', 'a@contoh.test'),
  ('00000000-0000-0000-0000-00000000000b', 'b@contoh.test');

-- Struktur. Satu baris per akun, kunci utamanya akun_id (ERD SRS 6.3).
select has_table('public', 'pengaturan_akun', 'tabel pengaturan_akun ada');
select col_is_pk('public', 'pengaturan_akun', 'akun_id', 'akun_id kunci utama');
select fk_ok('public', 'pengaturan_akun', 'akun_id', 'auth', 'users', 'id', 'akun_id merujuk ke akun');
select columns_are(
  'public', 'pengaturan_akun',
  array['akun_id', 'bahasa', 'tema', 'hapus_otomatis_tong_sampah_hari', 'dibuat_pada', 'diubah_pada', 'versi'],
  'kolom sesuai SRS 6.1 (atribut perangkat tidak disimpan di server)'
);

-- Sebagai A.
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000a","role":"authenticated"}', true);

insert into public.pengaturan_akun default values;

select results_eq(
  $$select akun_id, bahasa, tema, hapus_otomatis_tong_sampah_hari, versi from public.pengaturan_akun$$,
  $$values ('00000000-0000-0000-0000-00000000000a'::uuid, 'en'::text, 'terang'::text, null::smallint, 1)$$,
  'nilai bawaan: milik A, bahasa en, tema terang, hapus otomatis tidak pernah, versi 1'
);

select lives_ok(
  $$update public.pengaturan_akun set bahasa = 'id', versi = versi + 1$$,
  'A mengubah pengaturannya sendiri dengan menaikkan versi'
);
select is((select versi from public.pengaturan_akun), 2, 'versi menjadi 2');

select throws_ok(
  $$update public.pengaturan_akun set tema = 'gelap'$$,
  'P0001', 'versi_tidak_sesuai', 'ubah tanpa menaikkan versi ditolak'
);

select throws_ok(
  $$delete from public.pengaturan_akun$$,
  '42501', null, 'pengaturan tidak dapat dihapus oleh klien'
);

-- TC-NFR-049-01: batas nilai.
select throws_ok(
  $$update public.pengaturan_akun set bahasa = 'fr', versi = versi + 1$$,
  '23514', null, 'TC-NFR-049-01: bahasa selain id dan en ditolak'
);
select throws_ok(
  $$update public.pengaturan_akun set tema = 'sistem', versi = versi + 1$$,
  '23514', null, 'TC-NFR-049-01: tema selain terang dan gelap ditolak'
);
select throws_ok(
  $$update public.pengaturan_akun set hapus_otomatis_tong_sampah_hari = 14, versi = versi + 1$$,
  '23514', null, 'TC-NFR-049-01: hapus otomatis selain 7, 30, 90 ditolak'
);
select lives_ok(
  $$update public.pengaturan_akun set hapus_otomatis_tong_sampah_hari = 30, versi = versi + 1$$,
  'TC-NFR-049-01: hapus otomatis 30 hari diterima'
);
select lives_ok(
  $$update public.pengaturan_akun set hapus_otomatis_tong_sampah_hari = null, versi = versi + 1$$,
  'TC-NFR-049-01: hapus otomatis kosong (tidak pernah) diterima'
);

-- Waktu dicatat server: dibuat_pada tetap, diubah_pada diisi server.
update public.pengaturan_akun
set dibuat_pada = '2000-01-01', diubah_pada = '2000-01-01', versi = versi + 1;
select ok(
  (select dibuat_pada > '2000-01-01' and diubah_pada > '2000-01-01' from public.pengaturan_akun),
  'dibuat_pada dan diubah_pada tidak dapat diisi klien saat mengubah'
);

-- Sebagai B.
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000b","role":"authenticated"}', true);

select throws_ok(
  $$insert into public.pengaturan_akun (versi) values (2)$$,
  'P0001', 'versi_awal_tidak_sesuai', 'baris baru harus mulai dari versi 1'
);

insert into public.pengaturan_akun default values;

-- TC-NFR-046-02: B tidak dapat membaca atau menulis pengaturan A.
select is(
  (select count(*)::int from public.pengaturan_akun where akun_id = '00000000-0000-0000-0000-00000000000a'),
  0,
  'TC-NFR-046-02: B tidak melihat pengaturan A'
);

with u as (
  update public.pengaturan_akun set tema = 'gelap', versi = versi + 1
  where akun_id = '00000000-0000-0000-0000-00000000000a' returning 1
)
select is((select count(*)::int from u), 0, 'TC-NFR-046-02: B tidak bisa mengubah pengaturan A');

select throws_ok(
  $$insert into public.pengaturan_akun (akun_id) values ('00000000-0000-0000-0000-00000000000a')$$,
  '42501', null, 'TC-NFR-046-02: B tidak bisa membuat pengaturan atas nama A'
);

select throws_ok(
  $$delete from public.pengaturan_akun where akun_id = '00000000-0000-0000-0000-00000000000a'$$,
  '42501', null, 'TC-NFR-046-02: B tidak bisa menghapus pengaturan A'
);

-- Sebagai A lagi: data tetap utuh.
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000a","role":"authenticated"}', true);
select results_eq(
  $$select bahasa, tema, versi from public.pengaturan_akun$$,
  $$values ('id'::text, 'terang'::text, 5)$$,
  'TC-NFR-046-02: pengaturan A utuh setelah percobaan B'
);

-- Tanpa login.
set local role anon;
select throws_ok($$select * from public.pengaturan_akun$$, '42501', null, 'TC-NFR-046-01: anon tidak punya akses');

-- Sebagai pemilik database: penjaga tetap berlaku di luar RLS.
reset role;
select throws_ok(
  $$update public.pengaturan_akun set akun_id = '00000000-0000-0000-0000-00000000000b', versi = versi + 1
    where akun_id = '00000000-0000-0000-0000-00000000000a'$$,
  'P0001', 'pemilik_tidak_boleh_diubah', 'pemilik pengaturan tidak bisa dipindahkan'
);

-- Pengaturan ikut terhapus bersama akunnya.
delete from auth.users where id = '00000000-0000-0000-0000-00000000000b';
select is(
  (select count(*)::int from public.pengaturan_akun where akun_id = '00000000-0000-0000-0000-00000000000b'),
  0,
  'pengaturan terhapus bersama akun'
);

select * from finish();
rollback;
