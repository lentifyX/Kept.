-- RPC unggah: konflik berbasis nomor versi (9.11 butir 1) dan penolakan yang
-- tidak memacetkan antrean (9.11 butir 6, sisi database).
begin;
select plan(14);

insert into auth.users (id, email) values ('00000000-0000-0000-0000-00000000000a', 'a@contoh.test');
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000a","role":"authenticated"}', true);

-- Buat data.
select is(
  public.spike_unggah('PUT', '20000000-0000-0000-0000-000000000001', null, '{"nama":"Makan","metode":"tunai","nominal":"50000"}'),
  '{"status":"ok","versi":1}'::jsonb,
  'PUT data baru diterima dengan versi 1'
);
select is(
  (select akun_id from public.spike_catatan where id = '20000000-0000-0000-0000-000000000001'),
  '00000000-0000-0000-0000-00000000000a'::uuid,
  'pemilik diisi dari sesi'
);
select is(
  public.spike_unggah('PUT', '20000000-0000-0000-0000-000000000001', null, '{"nama":"Makan","metode":"tunai","nominal":"1"}') ->> 'status',
  'konflik',
  'PUT ulang ID yang sama menjadi konflik, tidak menimpa'
);

-- Dua perangkat sama-sama mulai dari versi 1.
select is(
  public.spike_unggah('PATCH', '20000000-0000-0000-0000-000000000001', 1, '{"nominal":"60000"}'),
  '{"status":"ok","versi":2}'::jsonb,
  'perangkat 1: perubahan dari versi 1 diterima, versi menjadi 2'
);
select is(
  public.spike_unggah('PATCH', '20000000-0000-0000-0000-000000000001', 1, '{"nominal":"70000"}') ->> 'status',
  'konflik',
  'perangkat 2: perubahan dari versi usang menjadi konflik'
);
select is(
  public.spike_unggah('PATCH', '20000000-0000-0000-0000-000000000001', 1, '{"nominal":"70000"}') -> 'server' ->> 'nominal',
  '60000.00',
  'konflik mengembalikan isi server (versi perangkat 1)'
);
select is(
  (select nominal from public.spike_catatan where id = '20000000-0000-0000-0000-000000000001')::numeric,
  60000::numeric,
  'versi perangkat 1 tidak tertimpa diam-diam'
);
select is(
  public.spike_unggah('PATCH', '20000000-0000-0000-0000-000000000001', 2, '{"nominal":"70000"}'),
  '{"status":"ok","versi":3}'::jsonb,
  'setelah konflik diselesaikan dari versi 2, perubahan diterima'
);

-- Antrean: penolakan di tengah tidak menghentikan perubahan sesudahnya.
select is(
  public.spike_unggah('PUT', '20000000-0000-0000-0000-000000000002', null, '{"nama":"Makan","metode":"bca","nominal":"1"}'),
  '{"status":"ditolak","alasan":"nama_bentrok"}'::jsonb,
  'nama bentrok ditolak beserta alasan'
);
select is(
  public.spike_unggah('PUT', '20000000-0000-0000-0000-000000000003', null, '{"nama":"Transport","metode":"bca","nominal":"abc"}') ->> 'alasan',
  'data_tidak_valid',
  'nominal tidak valid ditolak beserta alasan'
);
select is(
  public.spike_unggah('PUT', '20000000-0000-0000-0000-000000000004', null, '{"nama":"Tagihan","metode":"bca","nominal":"800000"}') ->> 'status',
  'ok',
  'perubahan sesudah penolakan tetap diterima'
);
select is((select count(*) from public.spike_catatan)::int, 2, 'hanya perubahan yang valid tersimpan');

-- Hapus.
select is(
  public.spike_unggah('DELETE', '20000000-0000-0000-0000-000000000001', 2, null) ->> 'status',
  'konflik',
  'hapus dari versi usang menjadi konflik'
);
select is(
  public.spike_unggah('DELETE', '20000000-0000-0000-0000-000000000001', 3, null) ->> 'status',
  'ok',
  'hapus dari versi terbaru diterima'
);

select * from finish();
rollback;
