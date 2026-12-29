// Uji hook pembatas pendaftaran lewat API Auth Supabase lokal (tanpa aplikasi).
// Mengubah auth.users di Supabase lokal. Kunci dibaca dari `supabase status`, tidak dicetak.
import { execFileSync } from 'node:child_process'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { EMAIL_PEMILIK_UJI as PEMILIK } from './apply.mjs'

const root = fileURLToPath(new URL('../../', import.meta.url))
const cli = join(root, 'node_modules', 'supabase', 'dist', 'supabase.js')
const env = Object.fromEntries(
  execFileSync(process.execPath, [cli, 'status', '-o', 'env'], { cwd: root, encoding: 'utf8' })
    .split('\n')
    .map((l) => l.match(/^([A-Z_]+)="?(.*?)"?$/))
    .filter(Boolean)
    .map((m) => [m[1], m[2]]),
)
const API = env.API_URL
const sql = (q) =>
  execFileSync(
    'docker',
    ['exec', '-i', 'supabase_db_kept', 'psql', '-U', 'postgres', '-At', '-v', 'ON_ERROR_STOP=1'],
    {
      input: q,
      encoding: 'utf8',
    },
  ).trim()

async function call(path, body, key = env.PUBLISHABLE_KEY) {
  const res = await fetch(API + path, {
    method: 'POST',
    headers: { apikey: key, authorization: `Bearer ${key}`, 'content-type': 'application/json' },
    body: JSON.stringify(body),
  })
  const json = await res.json().catch(() => ({}))
  return {
    status: res.status,
    kode: json.error_code ?? json.code ?? '-',
    pesan: json.msg ?? json.message ?? '-',
  }
}
const daftar = (email, nama, password = 'kata-sandi-uji-12') =>
  call('/auth/v1/signup', { email, password, data: nama === undefined ? {} : { nama } })

const hasil = []
const catat = (skenario, harapan, r) => {
  hasil.push({ skenario, harapan, status: r.status, kode: r.kode, pesan: String(r.pesan).slice(0, 60) })
}

// Keadaan awal: hapus akun uji; akun sintetis dari spike cadangan dibuat tua (> 24 jam, belum terverifikasi).
sql(`delete from auth.users where email in ('${PEMILIK}', 'orang.lain@contoh.test', 'tertunda@contoh.test', 'admin.buat@contoh.test');
     update auth.users set created_at = now() - interval '25 hours', email_confirmed_at = null;`)

catat('1 email lain, nama ada', 'ditolak', await daftar('orang.lain@contoh.test', 'Orang Lain'))
catat('2 email Pemilik tanpa nama', 'ditolak', await daftar(PEMILIK))
catat('3 email Pemilik, nama 51 karakter', 'ditolak', await daftar(PEMILIK, 'x'.repeat(51)))

sql(
  `insert into auth.users (id, email, created_at) values (gen_random_uuid(), 'tertunda@contoh.test', now());`,
)
catat('4 ada akun belum terverifikasi < 24 jam', 'ditolak', await daftar(PEMILIK, 'Pemilik'))

sql(`update auth.users set created_at = now() - interval '25 hours' where email = 'tertunda@contoh.test';`)
sql(`delete from spike_privat.konfigurasi where kunci = 'email_pemilik';`)
catat('5 email Pemilik belum diisi di konfigurasi', 'ditolak', await daftar(PEMILIK, 'Pemilik'))
sql(`insert into spike_privat.konfigurasi values ('email_pemilik', '${PEMILIK}');`)

catat(
  '6 email Pemilik huruf besar, akun lama > 24 jam',
  'diterima',
  await daftar(PEMILIK.toUpperCase(), 'Pemilik'),
)
catat('7 email lain setelah akun ada', 'ditolak', await daftar('orang.lain@contoh.test', 'Orang Lain'))
// Jeda agar tidak terkena batas kirim ulang email verifikasi (429).
await new Promise((r) => setTimeout(r, 3000))
catat('8 email Pemilik lagi, akun belum terverifikasi', 'amati', await daftar(PEMILIK, 'Pemilik'))
catat(
  '9 masuk sebelum verifikasi',
  'ditolak',
  await call('/auth/v1/token?grant_type=password', { email: PEMILIK, password: 'kata-sandi-uji-12' }),
)

sql(`update auth.users set email_confirmed_at = now() where email = '${PEMILIK}';`)
catat('10 email Pemilik lagi, akun terverifikasi', 'amati', await daftar(PEMILIK, 'Pemilik'))
catat('11 email lain, akun terverifikasi', 'ditolak', await daftar('orang.lain@contoh.test', 'Orang Lain'))
catat(
  '12 API admin (kunci rahasia) membuat akun lain',
  'amati',
  await call(
    '/auth/v1/admin/users',
    { email: 'admin.buat@contoh.test', password: 'kata-sandi-uji-12', user_metadata: { nama: 'Admin' } },
    env.SECRET_KEY,
  ),
)

console.table(hasil)
console.log(
  'akun di auth.users:',
  sql(
    `select string_agg(email || case when email_confirmed_at is null then ' (belum)' else ' (terverifikasi)' end, ', ' order by email) from auth.users`,
  ),
)
