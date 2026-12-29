// D6.2: cadangan database ke backups/<waktu>/ dengan Supabase CLI (pg_dump di Docker).
// Bawaan: Supabase lokal. Untuk proyek cloud, isi KEPT_DB_URL di berkas env lokal
// (tidak masuk repo). Folder backups/ dikecualikan dari repo karena berisi data asli.
import { execFileSync } from 'node:child_process'
import { mkdirSync, statSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { LOCAL_URL, snapshot } from './lib.mjs'

const root = fileURLToPath(new URL('../../', import.meta.url))
const cli = join(root, 'node_modules', 'supabase', 'dist', 'supabase.js')
const dbUrl = process.env.KEPT_DB_URL
const target = dbUrl ? ['--remote=' + dbUrl] : []
const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\..+/, '').replace('T', '-')
const dir = join(root, 'backups', stamp)
mkdirSync(dir, { recursive: true })

const dump = (file, ...flags) => {
  // Tanpa shell: argumen (termasuk URL berisi kata sandi) tidak ditafsirkan ulang.
  execFileSync(process.execPath, [cli, 'db', 'dump', ...target, ...flags, '-f', join(dir, file)], {
    cwd: root,
    stdio: ['ignore', 'ignore', 'pipe'],
  })
  console.log(`${file}: ${statSync(join(dir, file)).size} byte`)
}

dump('roles.sql', '--role-only')
dump('schema.sql')
dump('data.sql', '--data-only', '--use-copy')

const manifest = {
  dibuat: new Date().toISOString(),
  sumber: dbUrl ? 'remote' : 'lokal',
  ...snapshot(dbUrl ?? LOCAL_URL),
}
writeFileSync(join(dir, 'manifest.json'), JSON.stringify(manifest, null, 2))
console.log('ringkasan:', JSON.stringify({ akun: manifest.akun, catatan: manifest.catatan }))
console.log('cadangan:', dir)
