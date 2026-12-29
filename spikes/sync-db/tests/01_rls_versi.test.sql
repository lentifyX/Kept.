-- RLS lintas pemilik dan penjaga versi pada spike_catatan.
begin;
select plan(9);

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000000a', 'a@contoh.test'),
  ('00000000-0000-0000-0000-00000000000b', 'b@contoh.test');
insert into public.spike_catatan (id, akun_id, nama, metode, nominal) values
  ('10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-00000000000a', 'Makan', 'tunai', 50000);

-- Sebagai B.
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000b","role":"authenticated"}', true);

select is((select count(*) from public.spike_catatan)::int, 0, 'B tidak melihat data A');

with u as (update public.spike_catatan set nominal = 1, versi = versi + 1 returning 1)
select is((select count(*) from u)::int, 0, 'B tidak bisa mengubah data A');

with d as (delete from public.spike_catatan returning 1)
select is((select count(*) from d)::int, 0, 'B tidak bisa menghapus data A');

select throws_ok(
  $$insert into public.spike_catatan (akun_id, nama, metode, nominal)
    values ('00000000-0000-0000-0000-00000000000a', 'Titipan', 'tunai', 1)$$,
  '42501', null, 'B tidak bisa membuat data atas nama A'
);

select is(
  public.spike_unggah('PATCH', '10000000-0000-0000-0000-000000000001', 1, '{"nominal":1}') ->> 'alasan',
  'tidak_ditemukan',
  'RPC menolak perubahan B pada data A'
);

-- Sebagai A.
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000a","role":"authenticated"}', true);

select is((select nominal from public.spike_catatan)::numeric, 50000::numeric, 'data A tetap utuh setelah percobaan B');

select throws_ok(
  $$update public.spike_catatan set nominal = 1$$,
  'P0001', 'versi_tidak_sesuai', 'ubah langsung tanpa menaikkan versi ditolak'
);

select throws_ok(
  $$update public.spike_catatan set akun_id = '00000000-0000-0000-0000-00000000000b', versi = versi + 1$$,
  'P0001', 'pemilik_tidak_boleh_diubah', 'pemilik tidak bisa dipindahkan'
);

-- Tanpa login.
set local role anon;
select throws_ok($$select * from public.spike_catatan$$, '42501', null, 'anon tidak punya akses');

select * from finish();
rollback;
