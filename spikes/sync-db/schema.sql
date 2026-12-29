-- Spike SRS 9.11 butir 1 dan 6 (sisi database). Bukan migrasi fitur.
-- Dipasang ke Supabase lokal dengan: node spikes/sync-db/apply.mjs

create table if not exists public.spike_catatan (
  id uuid primary key default gen_random_uuid(),
  akun_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  nama text not null check (length(btrim(nama)) > 0),
  metode text not null,
  nominal numeric(16, 2) not null,
  dibuat_pada timestamptz not null default now(),
  diubah_pada timestamptz not null default now(),
  versi integer not null default 1 check (versi >= 1),
  unique (akun_id, nama)
);

alter table public.spike_catatan enable row level security;

revoke all on public.spike_catatan from anon, authenticated;
grant select, insert, update, delete on public.spike_catatan to authenticated;

drop policy if exists spike_catatan_milik_sendiri on public.spike_catatan;
create policy spike_catatan_milik_sendiri on public.spike_catatan
  for all to authenticated
  using (akun_id = (select auth.uid()))
  with check (akun_id = (select auth.uid()));

-- Setiap perubahan wajib menaikkan versi tepat satu, lewat jalur mana pun.
create or replace function public.spike_jaga_versi()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.versi <> old.versi + 1 then
    raise exception 'versi_tidak_sesuai' using errcode = 'P0001';
  end if;
  if new.akun_id <> old.akun_id then
    raise exception 'pemilik_tidak_boleh_diubah' using errcode = 'P0001';
  end if;
  new.dibuat_pada := old.dibuat_pada;
  new.diubah_pada := now();
  return new;
end;
$$;

drop trigger if exists spike_jaga_versi on public.spike_catatan;
create trigger spike_jaga_versi
  before update on public.spike_catatan
  for each row execute function public.spike_jaga_versi();

-- Satu perubahan dari antrean unggah. Tidak pernah melempar galat untuk kasus yang
-- diketahui, supaya antrean tetap berjalan (FR-050):
--   {status: ok, versi}            perubahan diterima
--   {status: konflik, server}      versi dasar sudah usang; isi server dikembalikan (FR-042)
--   {status: ditolak, alasan}      melanggar batasan data
create or replace function public.spike_unggah(
  p_op text,
  p_id uuid,
  p_versi_dasar integer,
  p_data jsonb
)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_row public.spike_catatan;
begin
  if p_op = 'PUT' then
    insert into public.spike_catatan (id, nama, metode, nominal)
    values (p_id, p_data ->> 'nama', p_data ->> 'metode', (p_data ->> 'nominal')::numeric(16, 2))
    on conflict (id) do nothing
    returning * into v_row;
    if v_row.id is not null then
      return jsonb_build_object('status', 'ok', 'versi', v_row.versi);
    end if;
  elsif p_op = 'PATCH' then
    update public.spike_catatan
    set nama = coalesce(p_data ->> 'nama', nama),
        metode = coalesce(p_data ->> 'metode', metode),
        nominal = coalesce((p_data ->> 'nominal')::numeric(16, 2), nominal),
        versi = versi + 1
    where id = p_id and versi = p_versi_dasar
    returning * into v_row;
    if found then
      return jsonb_build_object('status', 'ok', 'versi', v_row.versi);
    end if;
  elsif p_op = 'DELETE' then
    delete from public.spike_catatan where id = p_id and versi = p_versi_dasar;
    if found then
      return jsonb_build_object('status', 'ok', 'versi', null);
    end if;
  else
    return jsonb_build_object('status', 'ditolak', 'alasan', 'operasi_tidak_dikenal');
  end if;

  -- Tidak ada baris yang berubah: bedakan konflik dari baris yang tidak terlihat.
  select * into v_row from public.spike_catatan where id = p_id;
  if found then
    return jsonb_build_object('status', 'konflik', 'server', to_jsonb(v_row));
  elsif p_op = 'DELETE' then
    return jsonb_build_object('status', 'ok', 'versi', null);
  end if;
  return jsonb_build_object('status', 'ditolak', 'alasan', 'tidak_ditemukan');
exception
  when unique_violation then
    return jsonb_build_object('status', 'ditolak', 'alasan', 'nama_bentrok');
  when check_violation or not_null_violation or invalid_text_representation or numeric_value_out_of_range then
    return jsonb_build_object('status', 'ditolak', 'alasan', 'data_tidak_valid');
  when insufficient_privilege then
    return jsonb_build_object('status', 'ditolak', 'alasan', 'tidak_diizinkan');
end;
$$;

revoke all on function public.spike_unggah(text, uuid, integer, jsonb) from public, anon;
grant execute on function public.spike_unggah(text, uuid, integer, jsonb) to authenticated;
