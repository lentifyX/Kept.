// Memasang schema.sql ke Supabase lokal (container supabase_db_kept).
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'

const sql = readFileSync(new URL('./schema.sql', import.meta.url))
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
console.log('schema spike terpasang')
