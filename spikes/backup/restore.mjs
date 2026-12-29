// D6.3: pulihkan cadangan ke database Supabase lokal yang dikosongkan, lalu bandingkan
// dengan ringkasan saat dicadangkan. HANYA untuk Supabase lokal: `supabase db reset`
// menghapus seluruh isi database lokal.
import { execFileSync } from 'node:child_process'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { psql, snapshot } from './lib.mjs'

const root = fileURLToPath(new URL('../../', import.meta.url))
const cli = join(root, 'node_modules', 'supabase', 'dist', 'supabase.js')
const backups = join(root, 'backups')
const dir = process.argv[2] ?? join(backups, readdirSync(backups).sort().at(-1))
const manifest = JSON.parse(readFileSync(join(dir, 'manifest.json'), 'utf8'))
console.log('cadangan:', dir)

// 1. Database kosong: hanya migrasi di supabase/migrations.
execFileSync(process.execPath, [cli, 'db', 'reset'], { cwd: root, stdio: ['ignore', 'ignore', 'pipe'] })
const kosong = psql(
  `select to_regclass('public.spike_catatan') is null and (select count(*) from auth.users) = 0`,
)
console.log('database kosong setelah reset:', kosong === 't')
if (kosong !== 't') process.exit(1)

// 2. Pulihkan dalam satu transaksi; trigger dimatikan selama data dimuat.
const input = [
  readFileSync(join(dir, 'roles.sql'), 'utf8'),
  // pg_dump tidak menulis REVOKE terhadap hak bawaan Supabase (GRANT ALL ke anon dan
  // authenticated untuk objek baru di public). Tanpa ini, objek yang dibuat ulang kembali
  // terbuka untuk anon. schema.sql memasang ulang hak bawaan itu di bagian akhirnya.
  ...['TABLES', 'FUNCTIONS', 'SEQUENCES'].map(
    (t) =>
      `ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public REVOKE ALL ON ${t} FROM anon, authenticated, service_role;`,
  ),
  readFileSync(join(dir, 'schema.sql'), 'utf8'),
  'SET session_replication_role = replica;',
  readFileSync(join(dir, 'data.sql'), 'utf8'),
].join('\n')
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
    '--single-transaction',
    '-v',
    'ON_ERROR_STOP=1',
    '-X',
    '-q',
  ],
  { input, stdio: ['pipe', 'ignore', 'pipe'], maxBuffer: 256 * 1024 * 1024 },
)

// 3. Bandingkan.
const sesudah = snapshot()
const kunci = Object.keys(sesudah)
const beda = kunci.filter((k) => JSON.stringify(sesudah[k]) !== JSON.stringify(manifest[k]))
for (const k of kunci) {
  const nilai = typeof sesudah[k] === 'object' ? `${Object.keys(sesudah[k]).length} baris` : sesudah[k]
  console.log(`${beda.includes(k) ? 'BEDA ' : 'sama '} ${k}: ${nilai}`)
}
if (beda.length) {
  console.error('Pemulihan TIDAK sama dengan cadangan:', beda.join(', '))
  process.exit(1)
}
console.log('Pemulihan sama dengan cadangan.')
