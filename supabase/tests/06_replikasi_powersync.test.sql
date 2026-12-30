begin;
select plan(8);

select has_role('powersync_role', 'role replikasi PowerSync ada');
select ok(
  (select rolreplication and rolbypassrls from pg_roles where rolname = 'powersync_role'),
  'role boleh replikasi dan membaca semua baris untuk unduhan awal'
);
select table_privs_are(
  'public', 'pengaturan_akun', 'powersync_role', array['SELECT'],
  'role replikasi hanya membaca pengaturan_akun'
);
select schema_privs_are('privat', 'powersync_role', array[]::text[], 'role replikasi tanpa hak di skema privat');

select ok(exists (select from pg_publication where pubname = 'powersync'), 'publikasi powersync ada');
select ok(
  not (select puballtables from pg_publication where pubname = 'powersync'),
  'publikasi memilih tabel satu per satu, bukan semua tabel'
);
select is(
  (select string_agg(schemaname || '.' || tablename, ',' order by tablename)
   from pg_publication_tables where pubname = 'powersync'),
  'public.pengaturan_akun',
  'publikasi hanya berisi tabel tersinkron'
);
select is(
  (select count(*)::int from pg_publication_tables where pubname = 'powersync' and schemaname <> 'public'),
  0,
  'tabel auth dan privat tidak ikut dikirim'
);

select * from finish();
rollback;
