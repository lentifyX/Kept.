/// <reference lib="dom" />
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test, type Page } from '@playwright/test'

// Alur akun di browser terhadap Supabase lokal dan PowerSync tiruan (tests/e2e/powersync-tiruan.mjs).
type Teks = { [kunci: string]: string | Teks }
const en = JSON.parse(
  readFileSync(join(import.meta.dirname, '..', '..', 'src', 'i18n', 'locales', 'en.json'), 'utf8'),
) as Teks
function t(kunci: string, nilai: Record<string, string> = {}): string {
  const teks = kunci.split('.').reduce<string | Teks>((isi, bagian) => (isi as Teks)[bagian]!, en)
  return (teks as string).replace(/\{\{(\w+)\}\}/g, (_, nama: string) => nilai[nama]!)
}

type Lokal = typeof import('../integration/lokal.ts')
let lokal: Lokal
const EMAIL_KEDUA = 'kedua@contoh.test'
const NAMA_KEDUA = 'Pengguna Kedua'

test.describe.configure({ mode: 'serial' })
test.skip(!process.env.KEPT_E2E_SUPABASE_LOKAL, 'Supabase lokal belum berjalan (npm run db:start)')

test.beforeAll(async () => {
  lokal = await import('../integration/lokal.ts')
  await lokal.keadaanAwal()
})

test.afterAll(async () => {
  await lokal.keadaanAwal()
})

const sapaan = (nama = lokal.NAMA) => t('home.greeting', { name: nama })

async function masuk(page: Page, email = lokal.EMAIL_PEMILIK) {
  if (!page.url().endsWith('/login')) await page.goto('/login')
  await page.getByLabel(t('auth.email')).fill(email)
  await page.getByLabel(t('auth.password'), { exact: true }).fill(lokal.KATA_SANDI)
  await page.getByRole('button', { name: t('login.submit') }).click()
}

/** Mencatat apakah layar unduhan pertama (G2a) sempat tampil sejak dipanggil. */
async function pantauUnduhan(page: Page) {
  await page.evaluate((judul) => {
    const w = window as unknown as { unduhanTampil: boolean }
    w.unduhanTampil = false
    new MutationObserver(() => {
      if ([...document.querySelectorAll('h1')].some((h) => h.textContent === judul)) w.unduhanTampil = true
    }).observe(document.body, { childList: true, subtree: true })
  }, t('firstSync.title'))
  return () => page.evaluate(() => (window as unknown as { unduhanTampil: boolean }).unduhanTampil)
}

async function sesiDisimpan(page: Page) {
  return page.evaluate(() => Object.keys(localStorage).find((k) => /^sb-.*-auth-token$/.test(k))!)
}

test('alur 1: daftar, verifikasi email, lalu login pertama mengunduh data (TC-FR-001-01, TC-FR-002-05)', async ({
  page,
}) => {
  await page.goto('/signup')
  await page.getByLabel(t('auth.name')).fill(lokal.NAMA)
  await page.getByLabel(t('auth.email')).fill(lokal.EMAIL_PEMILIK)
  await page.getByLabel(t('auth.password'), { exact: true }).fill(lokal.KATA_SANDI)
  await page.getByLabel(t('auth.confirmPassword')).fill(lokal.KATA_SANDI)
  await page.getByRole('button', { name: t('signUp.submit') }).click()
  await expect(page).toHaveURL(/\/signup\/check-email$/)

  await page.goto(await lokal.tautanTerbaru(lokal.EMAIL_PEMILIK))
  await expect(page.getByRole('heading', { level: 1, name: t('firstSync.title') })).toBeVisible()
  await expect(page.getByRole('progressbar', { name: t('firstSync.downloading') })).toBeVisible()
  await expect(page.getByText(sapaan())).toBeVisible()
})

test('TC-FR-002-06: login saat offline di perangkat baru ditolak', async ({ page, context }) => {
  await page.goto('/login')
  await context.setOffline(true)
  await masuk(page)
  await expect(page.getByText(t('login.offline'))).toBeVisible()
  await expect(page).toHaveURL(/\/login$/)
  await context.setOffline(false)
})

test('skenario browser 4: logout menghapus data lokal, login lagi mengunduh ulang (TC-FR-002-01, 04, 08, 11)', async ({
  page,
}) => {
  await masuk(page)
  await expect(page.getByText(sapaan())).toBeVisible()

  await page.getByRole('button', { name: t('home.logout') }).click()
  await expect(page.getByRole('heading', { level: 1, name: t('login.title') })).toBeVisible()
  await page.goto('/app')
  await expect(page).toHaveURL(/\/login$/)

  const unduhanTampil = await pantauUnduhan(page)
  await masuk(page)
  await expect(page.getByText(sapaan())).toBeVisible()
  expect(await unduhanTampil()).toBe(true)
})

test('alur 16 bagian keluar dari semua perangkat: perangkat lain diminta login ulang, datanya tetap (TC-FR-053-01, 02, 05)', async ({
  browser,
}) => {
  const laptop = await browser.newContext()
  const ponsel = await browser.newContext()
  const a = await laptop.newPage()
  const b = await ponsel.newPage()
  await masuk(a)
  await expect(a.getByText(sapaan())).toBeVisible()
  await masuk(b)
  await expect(b.getByText(sapaan())).toBeVisible()

  await a.getByRole('link', { name: t('home.settings') }).click()
  const tombol = a.getByRole('button', { name: t('settings.logoutEverywhere') })
  await laptop.setOffline(true)
  await expect(tombol).toBeDisabled()
  await laptop.setOffline(false)
  await tombol.click()
  await a
    .getByRole('dialog', { name: t('settings.logoutEverywhereTitle') })
    .getByRole('button', { name: t('settings.logoutEverywhereConfirm') })
    .click()
  await expect(a.getByRole('heading', { level: 1, name: t('login.title') })).toBeVisible()

  // Token akses perangkat lain berlaku sampai habis (1 jam); masa berlakunya dimundurkan agar diperbarui sekarang.
  const kunci = await sesiDisimpan(b)
  await b.evaluate((k) => {
    const sesi = JSON.parse(localStorage.getItem(k)!) as { expires_at: number }
    sesi.expires_at = Math.floor(Date.now() / 1000) - 60
    localStorage.setItem(k, JSON.stringify(sesi))
  }, kunci)
  await b.reload()
  await expect(b.getByRole('heading', { level: 1, name: t('login.sessionEndedTitle') })).toBeVisible()
  await expect(b.getByText(sapaan())).toHaveCount(0)

  const unduhanTampil = await pantauUnduhan(b)
  await masuk(b)
  await expect(b.getByText(sapaan())).toBeVisible()
  expect(await unduhanTampil()).toBe(false)
  await laptop.close()
  await ponsel.close()
})

test('TC-FR-002-16: akun lain di browser yang sama tidak membuka data akun sebelumnya, dan data itu tetap utuh', async ({
  page,
}) => {
  lokal.aturMode('publik')
  const { error } = await lokal.klien().auth.signUp({
    email: EMAIL_KEDUA,
    password: lokal.KATA_SANDI,
    options: { data: { nama: NAMA_KEDUA } },
  })
  expect(error).toBeNull()
  lokal.sql(`update auth.users set email_confirmed_at = now() where email = '${EMAIL_KEDUA}'`)

  await masuk(page)
  await expect(page.getByText(sapaan())).toBeVisible()
  // Sesi A berakhir tanpa logout, sehingga data A tetap di browser.
  const kunci = await sesiDisimpan(page)
  await page.evaluate((k) => localStorage.removeItem(k), kunci)
  await page.reload()
  await expect(page.getByRole('heading', { level: 1, name: t('login.sessionEndedTitle') })).toBeVisible()

  const unduhanB = await pantauUnduhan(page)
  await masuk(page, EMAIL_KEDUA)
  await expect(page.getByText(sapaan(NAMA_KEDUA))).toBeVisible()
  await expect(page.getByText(sapaan())).toHaveCount(0)
  expect(await unduhanB()).toBe(true)
  const berkas = await page.evaluate(async () =>
    (await indexedDB.databases()).map((d) => d.name).filter((n) => n?.startsWith('kept-')),
  )
  expect(berkas).toHaveLength(2)

  await page.getByRole('button', { name: t('home.logout') }).click()
  await expect(page.getByRole('heading', { level: 1, name: t('login.title') })).toBeVisible()
  const unduhanA = await pantauUnduhan(page)
  await masuk(page)
  await expect(page.getByText(sapaan())).toBeVisible()
  expect(await unduhanA()).toBe(false)
})
