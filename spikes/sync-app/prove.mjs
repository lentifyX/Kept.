// Pembuktian SRS 9.11 butir 1 (D1.5) dan sisi antrean butir 6 (D6.1) memakai Supabase dan PowerSync asli.
// Jalankan dari akar repo: node spikes/sync-app/prove.mjs
// Butuh .env.cloud.local (URL dan kunci publik) dan .env.spike.local (dua akun uji).
import { mkdir, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import * as playwright from '@playwright/test'
import { build, loadEnv, preview } from 'vite'

const root = fileURLToPath(new URL('../../', import.meta.url))
const configFile = fileURLToPath(new URL('./vite.config.ts', import.meta.url))
const env = { ...loadEnv('cloud', root, ''), ...loadEnv('spike', root, 'SPIKE_') }
const wajib = [
  'VITE_SUPABASE_URL',
  'VITE_SUPABASE_PUBLISHABLE_KEY',
  'VITE_POWERSYNC_URL',
  'SPIKE_A_EMAIL',
  'SPIKE_A_SANDI',
  'SPIKE_B_EMAIL',
  'SPIKE_B_SANDI',
]
const kosong = wajib.filter((k) => !env[k])
if (kosong.length) {
  console.error('Belum diisi:', kosong.join(', '))
  process.exit(1)
}

// Cek login dulu agar salah isi akun uji langsung terlihat.
let loginGagal = false
for (const akun of ['A', 'B']) {
  const res = await fetch(`${env.VITE_SUPABASE_URL}/auth/v1/token?grant_type=password`, {
    method: 'POST',
    headers: { apikey: env.VITE_SUPABASE_PUBLISHABLE_KEY, 'content-type': 'application/json' },
    body: JSON.stringify({ email: env[`SPIKE_${akun}_EMAIL`], password: env[`SPIKE_${akun}_SANDI`] }),
  })
  const { error_code: kode } = await res.json().catch(() => ({}))
  console.log(`Login akun ${akun}:`, res.ok ? 'berhasil' : `GAGAL (${res.status} ${kode ?? '-'})`)
  if (!res.ok) loginGagal = true
}
if (loginGagal) {
  console.error('Samakan email dan kata sandi di .env.spike.local dengan akun di Supabase, lalu ulangi.')
  process.exit(1)
}

const hasil = []
const periksa = (nama, lolos, rincian = '') => {
  hasil.push({ pemeriksaan: nama, hasil: lolos ? 'Lolos' : 'GAGAL', rincian: String(rincian) })
  console.log(lolos ? 'Lolos ' : 'GAGAL ', nama, rincian)
}

async function tunggu(nama, baca, cocok, batas = 60_000) {
  const akhir = Date.now() + batas
  let nilai
  while (Date.now() < akhir) {
    nilai = await baca()
    if (cocok(nilai)) return nilai
    await new Promise((r) => setTimeout(r, 300))
  }
  throw new Error(`waktu habis: ${nama}; terakhir ${JSON.stringify(nilai)}`)
}

await build({ configFile, mode: 'cloud', logLevel: 'warn' })
const server = await preview({ configFile, mode: 'cloud', preview: { port: 4191, strictPort: true } })
const peramban = []

// Tiap perangkat adalah proses browser sendiri, jadi penyimpanannya terpisah.
async function perangkat(jenis, akun) {
  const browser = await playwright[jenis].launch()
  peramban.push(browser)
  const context = await browser.newContext()
  const page = await context.newPage()
  page.on('pageerror', (e) => console.log(`[${jenis}] ${e.message}`))
  await page.goto('http://localhost:4191/')
  await page.waitForFunction(() => window.spike, undefined, { timeout: 60_000 })
  const panggil = (fungsi, ...args) =>
    page.evaluate(([f, a]) => Promise.resolve(window.spike[f](...a)).then((h) => h ?? null), [fungsi, args])
  await panggil('masuk', env[`SPIKE_${akun}_EMAIL`], env[`SPIKE_${akun}_SANDI`])
  return {
    panggil,
    catatan: () => panggil('semua', 'SELECT id, nama, nominal, versi FROM spike_catatan ORDER BY nama'),
    teks: (id) => page.textContent(id),
    async online() {
      await context.setOffline(false)
      await panggil('sambung')
    },
    async offline() {
      await panggil('putus')
      await context.setOffline(true)
    },
  }
}

const angka = (n) => Number(n)
let kode = 0
try {
  const satu = await perangkat('chromium', 'A')
  const dua = await perangkat(process.env.SPIKE_BROWSER_DUA ?? 'firefox', 'A')
  const lain = await perangkat('chromium', 'B')
  await satu.panggil('bersihkanServer')
  console.log('Menyambungkan tiga browser ke PowerSync...')
  for (const p of [satu, dua, lain]) {
    await p.online()
    await tunggu(
      'sinkronisasi pertama (periksa log PowerSync dan JWT Audience "authenticated")',
      () => p.panggil('sudahSinkron'),
      Boolean,
      45_000,
    )
  }

  const id = await satu.panggil('buat', 'Kopi', '20000.00')
  await tunggu('catatan sampai di perangkat dua', dua.catatan, (c) => c.length === 1 && c[0].id === id)
  periksa('Catatan dari perangkat satu muncul di perangkat dua', true)

  // Butir 1: ubah baris yang sama saat offline, lalu online satu per satu.
  await satu.offline()
  await dua.offline()
  await satu.panggil('ubah', id, '25000.00')
  await dua.panggil('ubah', id, '30000.00')
  periksa('Kedua perubahan tersimpan saat offline', (await dua.panggil('antrean')) === 1)

  await satu.online()
  await tunggu(
    'antrean perangkat satu kosong',
    () => satu.panggil('antrean'),
    (n) => n === 0,
  )
  await dua.online()
  const [konflik] = await tunggu(
    'konflik tercatat',
    () => dua.panggil('semua', 'SELECT isi_lokal, isi_server FROM konflik'),
    (k) => k.length > 0,
  )
  const lokal = JSON.parse(konflik.isi_lokal)
  const serverIsi = JSON.parse(konflik.isi_server)
  periksa(
    'Versi kedua ditolak sebagai konflik, kedua versi tersimpan',
    angka(lokal.nominal) === 30000 && angka(serverIsi.nominal) === 25000,
    `perangkat ${lokal.nominal}, server ${serverIsi.nominal}`,
  )
  const teksKonflik = await tunggu(
    'konflik tampil',
    () => dua.teks('#konflik'),
    (t) => t.includes('30000') && t.includes('25000'),
  )
  periksa('Kedua versi tampil di halaman', Boolean(teksKonflik))

  const [diServer] = await satu.panggil('bacaServer')
  periksa(
    'Data perangkat satu tidak tertimpa di server',
    angka(diServer.nominal) === 25000 && diServer.versi === 2,
  )
  await tunggu('perangkat dua menerima versi server', dua.catatan, (c) => angka(c[0]?.nominal) === 25000)
  periksa('Kedua perangkat menampilkan versi server', true)

  // Butir 6: satu perubahan ditolak di tengah antrean.
  await dua.offline()
  await dua.panggil('buat', 'Kopi', '1000.00')
  await dua.panggil('buat', 'Teh', '5000.00')
  await dua.online()
  await tunggu(
    'antrean perangkat dua kosong',
    () => dua.panggil('antrean'),
    (n) => n === 0,
  )
  const tolak = await dua.panggil('semua', 'SELECT alasan, isi_lokal FROM ditolak')
  periksa(
    'Nama bentrok ditolak beserta alasan dan isinya tersimpan',
    tolak.length === 1 && tolak[0].alasan === 'nama_bentrok' && tolak[0].isi_lokal.includes('1000'),
    tolak[0]?.alasan,
  )
  await tunggu('Teh sampai di perangkat satu', satu.catatan, (c) => c.some((x) => x.nama === 'Teh'))
  periksa('Perubahan sesudahnya tetap terunggah dan sampai di perangkat lain', true)
  await tunggu('isi kedua perangkat sama', dua.catatan, (c) => c.length === 2)
  periksa('Baris yang ditolak tidak ikut dihitung', true)

  // NFR-046: akun lain, lewat Sync Streams dan lewat API.
  periksa('Sync Streams tidak mengirim data ke akun lain', (await lain.catatan()).length === 0)
  periksa('RLS menolak baca akun lain lewat API', (await lain.panggil('bacaServer')).length === 0)
} catch (e) {
  periksa('Pembuktian berjalan sampai akhir', false, e.message)
} finally {
  await Promise.all(peramban.map((b) => b.close()))
  await server.close()
}

if (hasil.some((h) => h.hasil !== 'Lolos')) kode = 1
const out = new URL('./out/', import.meta.url)
await mkdir(out, { recursive: true })
await writeFile(
  new URL('hasil.json', out),
  JSON.stringify({ waktu: new Date().toISOString(), hasil }, null, 2) + '\n',
)
console.log(kode ? 'ADA YANG GAGAL' : 'SEMUA LOLOS', '- rincian di spikes/sync-app/out/hasil.json')
process.exit(kode)
