// Menjalankan semua tes berurutan sesuai SRS 9.8: Level 1, tes database dan integrasi, lalu tes browser.
// Tes database dan integrasi butuh Supabase lokal (`npm run db:start`, Docker Desktop menyala).
import { spawnSync } from 'node:child_process'

const steps = [
  ['Tipe', 'npm run typecheck'],
  ['Lint', 'npm run lint'],
  ['Unit (Level 1)', 'npm run test:coverage'],
  ['Database dan RLS (Level 2)', 'npm run test:db'],
  ['Integrasi Auth (Level 2)', 'npm run test:integration'],
  ['Browser (Level 3)', 'npm run test:e2e'],
]

for (const [name, command] of steps) {
  console.log(`\n=== ${name}: ${command}`)
  const result = spawnSync(command, { stdio: 'inherit', shell: true })
  if (result.status !== 0) {
    console.error(`\nGagal di langkah "${name}".`)
    if (name.startsWith('Database') || name.startsWith('Integrasi')) {
      console.error('Pastikan Docker Desktop menyala dan Supabase lokal berjalan: npm run db:start')
    }
    process.exit(result.status ?? 1)
  }
}
console.log('\nSemua tes lolos.')
