// Data uji sintetis dan deterministik di Supabase lokal: 2 akun, 600 catatan.
import { psql } from './lib.mjs'

psql(`
  delete from public.spike_catatan;
  delete from auth.users where id in (
    '00000000-0000-0000-0000-0000000000c1', '00000000-0000-0000-0000-0000000000c2');
  insert into auth.users (id, email) values
    ('00000000-0000-0000-0000-0000000000c1', 'satu@contoh.test'),
    ('00000000-0000-0000-0000-0000000000c2', 'dua@contoh.test');
  insert into public.spike_catatan (id, akun_id, nama, metode, nominal, versi)
  select
    md5('catatan-' || i)::uuid,
    case when i % 2 = 0 then '00000000-0000-0000-0000-0000000000c1'::uuid
         else '00000000-0000-0000-0000-0000000000c2'::uuid end,
    'Catatan ' || i,
    (array['tunai', 'bca', 'seabank'])[1 + i % 3],
    ((i * 7919) % 2500000) / 100.0,
    1 + i % 4
  from generate_series(1, 600) as i;
`)
console.log('data uji:', psql('select count(*) from public.spike_catatan'), 'catatan')
