// Memasang hook.sql ke Supabase lokal dan mengisi email Pemilik uji (bukan email asli).
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'

export const EMAIL_PEMILIK_UJI = 'pemilik@contoh.test'

const sql =
  readFileSync(new URL('./hook.sql', import.meta.url), 'utf8') +
  `\ninsert into spike_privat.konfigurasi (kunci, nilai) values ('email_pemilik', '${EMAIL_PEMILIK_UJI}')
   on conflict (kunci) do update set nilai = excluded.nilai;\n`
execFileSync(
  'docker',
  [
    'exec',
    '-i',
    'supabase_db_kept',
    'psql',
    '-U',
    'postgres',
    '-d',
    'postgres',
    '-v',
    'ON_ERROR_STOP=1',
    '-q',
  ],
  { input: sql, stdio: ['pipe', 'inherit', 'inherit'] },
)
console.log('hook spike terpasang')
