-- Role dan publikasi untuk replikasi PowerSync (BE7). Hak LOGIN dan kata sandi diberikan di luar
-- repositori pada setiap proyek: alter role powersync_role with login password '...';
-- Setiap tabel tersinkron baru perlu grant select ke role ini dan masuk publikasi powersync.

do $$
begin
  if not exists (select from pg_roles where rolname = 'powersync_role') then
    create role powersync_role with replication bypassrls nologin;
  else
    alter role powersync_role with replication bypassrls;
  end if;
end;
$$;

grant usage on schema public to powersync_role;
grant select on public.pengaturan_akun to powersync_role;

do $$
begin
  if not exists (select from pg_publication where pubname = 'powersync') then
    create publication powersync for table public.pengaturan_akun;
  elsif not exists (
    select from pg_publication_tables
    where pubname = 'powersync' and schemaname = 'public' and tablename = 'pengaturan_akun'
  ) then
    alter publication powersync add table public.pengaturan_akun;
  end if;
end;
$$;
