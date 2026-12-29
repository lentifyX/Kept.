// Pembuktian SRS 9.11 butir 4 (D4.1): minta email verifikasi dan reset, masing-masing 3 kali.
// Jalankan dari akar repo:
//   node spikes/auth-hook/prove-email.mjs verifikasi
//   (klik tautan di salah satu email verifikasi)
//   node spikes/auth-hook/prove-email.mjs reset
// Syarat: SMTP terpasang di Supabase, email Pemilik terisi di spike_privat.konfigurasi, tidak ada akun lain,
// dan SPIKE_PEMILIK_EMAIL terisi di .env.spike.local. Skrip hanya memeriksa bahwa email diterima untuk dikirim;
// kotak masuk atau spam dicatat Pemilik (D4.2).
import { fileURLToPath } from 'node:url'
import { loadEnv } from 'vite'

const root = fileURLToPath(new URL('../../', import.meta.url))
const env = { ...loadEnv('cloud', root, 'VITE_'), ...loadEnv('spike', root, 'SPIKE_') }
const { VITE_SUPABASE_URL: url, VITE_SUPABASE_PUBLISHABLE_KEY: kunci, SPIKE_PEMILIK_EMAIL: email } = env
const mode = process.argv[2]
if (!url || !kunci || !email || !['verifikasi', 'reset'].includes(mode)) {
  console.error('Pakai: prove-email.mjs verifikasi | reset. Isi SPIKE_PEMILIK_EMAIL di .env.spike.local.')
  process.exit(1)
}

async function kirim(path, body) {
  const res = await fetch(url + path, {
    method: 'POST',
    headers: { apikey: kunci, 'content-type': 'application/json' },
    body: JSON.stringify(body),
  })
  const json = await res.json().catch(() => ({}))
  return { ok: res.ok, status: res.status, kode: json.error_code ?? json.msg ?? '-' }
}

const permintaan =
  mode === 'reset'
    ? Array(3).fill(() => kirim('/auth/v1/recover', { email }))
    : [
        // Kata sandi acak: ganti lewat email reset bila akun ini mau dipakai.
        () =>
          kirim('/auth/v1/signup', { email, password: crypto.randomUUID(), data: { nama: 'Pemilik (uji)' } }),
        ...Array(2).fill(() => kirim('/auth/v1/resend', { type: 'signup', email })),
      ]

let gagal = false
for (const [i, minta] of permintaan.entries()) {
  if (i > 0) {
    console.log('Menunggu 65 detik (batas kirim per pengguna)...')
    await new Promise((r) => setTimeout(r, 65_000))
  }
  const h = await minta()
  if (!h.ok) gagal = true
  console.log(
    `${new Date().toLocaleTimeString('id-ID')} ${mode} ${i + 1}/3: ${h.ok ? 'diminta' : `GAGAL ${h.status} ${h.kode}`}`,
  )
  if (!h.ok) break
}
process.exit(gagal ? 1 : 0)
