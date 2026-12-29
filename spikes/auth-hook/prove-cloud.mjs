// Pembuktian SRS 9.11 butir 5 di proyek cloud: D5.2 (pendaftaran email lain) dan D5.3 (batas login).
// Jalankan dari akar repo: node spikes/auth-hook/prove-cloud.mjs
// Memakai URL dan kunci publik di .env.cloud.local. Hook harus sudah menyala di proyek itu.
// Setelah dijalankan, login dari IP ini tertahan sampai 5 menit.
import { fileURLToPath } from 'node:url'
import { loadEnv } from 'vite'

const env = loadEnv('cloud', fileURLToPath(new URL('../../', import.meta.url)), 'VITE_')
const { VITE_SUPABASE_URL: url, VITE_SUPABASE_PUBLISHABLE_KEY: kunci } = env
if (!url || !kunci) {
  console.error('Isi .env.cloud.local dulu')
  process.exit(1)
}

async function panggil(path, body) {
  const res = await fetch(url + path, {
    method: 'POST',
    headers: { apikey: kunci, 'content-type': 'application/json' },
    body: JSON.stringify(body),
  })
  const json = await res.json().catch(() => ({}))
  return {
    status: res.status,
    kode: json.error_code ?? json.code ?? '-',
    pesan: json.msg ?? json.message ?? '-',
  }
}

// D5.2: semua ditolak hook, jadi tidak ada akun atau email yang dibuat.
const password = crypto.randomUUID()
const tolak = [
  await panggil('/auth/v1/signup', {
    email: 'orang.lain@contoh.test',
    password,
    data: { nama: 'Orang Lain' },
  }),
  await panggil('/auth/v1/signup', { email: 'orang.kedua@contoh.test', password, data: {} }),
  await panggil('/auth/v1/signup', {
    email: 'orang.ketiga@contoh.test',
    password,
    data: { nama: 'x'.repeat(51) },
  }),
]
console.table(tolak)
const sama = tolak.every((r) => r.status === 403 && JSON.stringify(r) === JSON.stringify(tolak[0]))
console.log(sama ? 'Lolos' : 'GAGAL', 'D5.2: pendaftaran lain ditolak dengan respons yang sama')

// D5.3: login salah berulang sampai layanan menolak.
const batas = 400
let ke = 0
let terakhir
while (ke < batas) {
  ke += 1
  terakhir = await panggil('/auth/v1/token?grant_type=password', {
    email: 'orang.lain@contoh.test',
    password,
  })
  if (terakhir.status !== 400) break
}
const tertahan = terakhir.status === 429
console.log(
  tertahan ? 'Lolos' : 'GAGAL',
  `D5.3: percobaan ke-${ke} dijawab ${terakhir.status} ${terakhir.kode}; ${ke - 1} percobaan diterima sebelumnya`,
)
process.exit(sama && tertahan ? 0 : 1)
