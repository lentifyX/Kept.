// Pembantu tes integrasi Level 2 terhadap Supabase lokal (`npm run db:start`) dan Mailpit.
// URL dan kunci publik dibaca dari `supabase status`, tidak ditulis di repositori.
// Tes ini mengosongkan auth.users dan kotak masuk Mailpit di Supabase lokal.
import { execFileSync } from 'node:child_process'
import { join } from 'node:path'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const root = join(import.meta.dirname, '..', '..')
const cli = join(root, 'node_modules', 'supabase', 'dist', 'supabase.js')

const status = Object.fromEntries(
  execFileSync(process.execPath, [cli, 'status', '-o', 'env'], { cwd: root, encoding: 'utf8' })
    .split('\n')
    .map((baris) => baris.match(/^([A-Z_0-9]+)="?(.*?)"?\r?$/))
    .filter((m): m is RegExpMatchArray => m !== null)
    .map((m) => [m[1], m[2]]),
)

const API_URL = status.API_URL
const KUNCI_PUBLIK = status.PUBLISHABLE_KEY
const MAILPIT_URL = status.MAILPIT_URL
if (!API_URL || !KUNCI_PUBLIK || !MAILPIT_URL) {
  throw new Error('Supabase lokal belum berjalan: jalankan npm run db:start')
}

/** Email Pemilik uji. Email Pemilik asli tidak pernah ditulis di repositori. */
export const EMAIL_PEMILIK = 'pemilik@contoh.test'
export const NAMA = 'Pemilik Uji'
export const KATA_SANDI = 'kata-sandi-uji-1'

/** Klien seperti di aplikasi: kunci publik, tanpa penyimpanan sesi. */
export function klien(): SupabaseClient {
  return createClient(API_URL, KUNCI_PUBLIK, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  })
}

/** Menjalankan SQL sebagai postgres di kontainer database lokal. */
export function sql(perintah: string): string {
  return execFileSync(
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
      '-At',
      '-v',
      'ON_ERROR_STOP=1',
    ],
    { input: perintah, encoding: 'utf8' },
  ).trim()
}

/** Keadaan awal setiap tes: tanpa akun, email Pemilik uji di konfigurasi, kotak masuk kosong. */
export async function keadaanAwal(): Promise<void> {
  sql(`delete from auth.users;
       insert into privat.konfigurasi (kunci, nilai) values ('email_pemilik', '${EMAIL_PEMILIK}')
       on conflict (kunci) do update set nilai = excluded.nilai;`)
  await kosongkanKotakMasuk()
}

export async function kosongkanKotakMasuk(): Promise<void> {
  await fetch(`${MAILPIT_URL}/api/v1/messages`, { method: 'DELETE' })
}

export function jumlahAkun(): number {
  return Number(sql('select count(*) from auth.users'))
}

type RingkasanEmail = { ID: string; Subject: string }

async function cariEmail(kepada: string): Promise<RingkasanEmail[]> {
  const res = await fetch(`${MAILPIT_URL}/api/v1/search?query=${encodeURIComponent(`to:"${kepada}"`)}`)
  const json = (await res.json()) as { messages: RingkasanEmail[] }
  return json.messages
}

/** Menunggu sampai kotak masuk alamat itu berisi paling sedikit `jumlah` email, lalu mengembalikannya. */
export async function tungguEmail(kepada: string, jumlah = 1): Promise<RingkasanEmail[]> {
  for (let i = 0; i < 50; i++) {
    const daftar = await cariEmail(kepada)
    if (daftar.length >= jumlah) return daftar
    await jeda(200)
  }
  throw new Error(`Email ke ${kepada} tidak datang`)
}

/** Jumlah email untuk alamat itu setelah memberi waktu pengiriman. */
export async function jumlahEmailSetelahJeda(kepada: string): Promise<number> {
  await jeda(1500)
  return (await cariEmail(kepada)).length
}

/** Tautan verifikasi atau atur ulang dari email terbaru ke alamat itu. */
export async function tautanTerbaru(kepada: string): Promise<string> {
  const [terbaru] = await tungguEmail(kepada)
  const res = await fetch(`${MAILPIT_URL}/api/v1/message/${terbaru.ID}`)
  const { Text } = (await res.json()) as { Text: string }
  const tautan = Text.match(/https?:\/\/\S+\/auth\/v1\/verify\?\S+/)?.[0]
  if (!tautan) throw new Error('Tautan tidak ada di email')
  return tautan.replace(/[)\]>]+$/, '')
}

/** Membuka tautan email seperti browser dan membaca parameter pada alamat tujuan. */
export async function bukaTautan(tautan: string): Promise<URLSearchParams> {
  const res = await fetch(tautan, { redirect: 'manual' })
  const tujuan = res.headers.get('location')
  if (!tujuan) throw new Error(`Tautan tidak mengalihkan (status ${res.status})`)
  const url = new URL(tujuan)
  const hasil = new URLSearchParams(url.search)
  new URLSearchParams(url.hash.replace(/^#/, '')).forEach((nilai, kunci) => hasil.set(kunci, nilai))
  return hasil
}

export function jeda(ms: number): Promise<void> {
  return new Promise((selesai) => setTimeout(selesai, ms))
}
