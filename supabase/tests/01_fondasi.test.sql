-- Fondasi skema: hak bawaan tertutup (F-14), skema privat, dan RLS di setiap tabel (NFR-046).
begin;
select plan(14);

-- Skema privat untuk fungsi dan konfigurasi server, tertutup bagi klien.
select has_schema('privat', 'skema privat ada');
select ok(not has_schema_privilege('anon', 'privat', 'usage'), 'anon tidak bisa memakai skema privat');
select ok(not has_schema_privilege('authenticated', 'privat', 'usage'), 'authenticated tidak bisa memakai skema privat');

-- Penjaga baris umum untuk tabel tersinkron.
select has_function('privat', 'jaga_baris_baru', 'fungsi penjaga baris baru ada');
select has_function('privat', 'jaga_perubahan', 'fungsi penjaga perubahan ada');

-- Tabel dan fungsi baru di public tidak mendapat hak bawaan (F-14).
create table public.uji_hak_bawaan (x integer);
create function public.uji_hak_bawaan_fn() returns integer language sql as 'select 1';

select ok(not has_table_privilege('anon', 'public.uji_hak_bawaan', 'select'), 'tabel baru tertutup bagi anon');
select ok(not has_table_privilege('authenticated', 'public.uji_hak_bawaan', 'select'), 'tabel baru tertutup bagi authenticated');
select ok(not has_function_privilege('anon', 'public.uji_hak_bawaan_fn()', 'execute'), 'fungsi baru tertutup bagi anon');
select ok(not has_function_privilege('authenticated', 'public.uji_hak_bawaan_fn()', 'execute'), 'fungsi baru tertutup bagi authenticated');

drop function public.uji_hak_bawaan_fn();
drop table public.uji_hak_bawaan;

-- TC-NFR-046-01: setiap tabel di public memakai RLS dengan kebijakan untuk pemilik, anon tanpa hak.
select is(
  (select count(*)::int from pg_class c join pg_namespace n on n.oid = c.relnamespace
   where n.nspname = 'public' and c.relkind in ('r', 'p') and not c.relrowsecurity),
  0,
  'TC-NFR-046-01: RLS aktif di setiap tabel public'
);

select is(
  (select count(*)::int from pg_class c join pg_namespace n on n.oid = c.relnamespace
   where n.nspname = 'public' and c.relkind in ('r', 'p')
     and not exists (select 1 from pg_policies p where p.schemaname = 'public' and p.tablename = c.relname)),
  0,
  'TC-NFR-046-01: setiap tabel public punya kebijakan'
);

select is(
  (select count(*)::int from pg_policies
   where schemaname = 'public' and (roles && array['anon', 'public']::name[])),
  0,
  'TC-NFR-046-01: tidak ada kebijakan untuk anon atau public'
);

select is(
  (select count(*)::int from information_schema.role_table_grants
   where table_schema = 'public' and grantee in ('anon', 'PUBLIC')),
  0,
  'TC-NFR-046-01: anon tidak punya hak atas tabel public'
);

select is(
  (select count(*)::int from pg_proc p join pg_namespace n on n.oid = p.pronamespace
   where n.nspname = 'public'
     and not exists (select 1 from pg_depend d where d.objid = p.oid and d.deptype = 'e')
     and has_function_privilege('anon', p.oid, 'execute')),
  0,
  'TC-NFR-046-01: anon tidak bisa menjalankan fungsi public'
);

select * from finish();
rollback;
