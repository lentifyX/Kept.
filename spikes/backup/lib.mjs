// Fungsi bersama untuk spike cadangan (SRS 9.11 butir 6, NFR-028).
import { execFileSync } from 'node:child_process'

export const CONTAINER = 'supabase_db_kept'
export const LOCAL_URL = 'postgresql://postgres:postgres@127.0.0.1:5432/postgres'

/** Menjalankan psql di dalam container Supabase lokal; dbUrl boleh menunjuk database lain. */
export function psql(sql, { dbUrl = LOCAL_URL, input } = {}) {
  const args = ['exec', '-i', CONTAINER, 'psql', dbUrl, '-v', 'ON_ERROR_STOP=1', '-X', '-q', '-A', '-t']
  if (sql) args.push('-c', sql)
  return execFileSync('docker', args, { input, encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 }).trim()
}

/** Ringkasan yang harus sama sebelum dan sesudah pemulihan. */
export function snapshot(dbUrl) {
  const q = (sql) => psql(sql, { dbUrl })
  return {
    akun: Number(q('select count(*) from auth.users')),
    catatan: Number(q('select count(*) from public.spike_catatan')),
    saldoPerMetode: Object.fromEntries(
      q(
        `select akun_id || '/' || metode, sum(nominal)::text from public.spike_catatan
         group by akun_id, metode order by 1`,
      )
        .split('\n')
        .filter(Boolean)
        .map((line) => line.split('|')),
    ),
    // Sidik isi seluruh baris, termasuk versi dan waktu.
    sidikCatatan: q(
      `select md5(coalesce(string_agg(t::text, ',' order by id), '')) from public.spike_catatan t`,
    ),
    rlsAktif: q(`select relrowsecurity from pg_class where oid = 'public.spike_catatan'::regclass`) === 't',
    jumlahKebijakan: Number(q(`select count(*) from pg_policies where tablename = 'spike_catatan'`)),
    hakAkses: q(
      `select concat_ws(',',
         'anon_baca=' || has_table_privilege('anon', 'public.spike_catatan', 'select'),
         'auth_baca=' || has_table_privilege('authenticated', 'public.spike_catatan', 'select'),
         'anon_rpc=' || has_function_privilege('anon', 'public.spike_unggah(text,uuid,integer,jsonb)', 'execute'),
         'auth_rpc=' || has_function_privilege('authenticated', 'public.spike_unggah(text,uuid,integer,jsonb)', 'execute'),
         'trigger=' || exists (select 1 from pg_trigger where tgname = 'spike_jaga_versi'))`,
    ),
  }
}
