import { createClient } from '@supabase/supabase-js'
import { beforeEach, describe, expect, it } from 'vitest'
import { createSupabaseAuthService } from '../../src/services/auth/supabase.ts'
import type { User } from '../../src/services/auth/types.ts'
import {
  EMAIL_PEMILIK,
  KATA_SANDI,
  NAMA,
  bukaTautan,
  jeda,
  jumlahAkun,
  jumlahEmailSetelahJeda,
  keadaanAwal,
  klien,
  kosongkanKotakMasuk,
  sql,
  tautanTerbaru,
  tungguEmail,
} from './lokal.ts'

const ALAMAT_APLIKASI = 'http://localhost:5173'

const layanan = () => createSupabaseAuthService(klien(), { redirectBase: ALAMAT_APLIKASI })

async function akunTerverifikasi() {
  expect(await layanan().signUp({ name: NAMA, email: EMAIL_PEMILIK, password: KATA_SANDI })).toBeNull()
  sql(`update auth.users set email_confirmed_at = now() where email = '${EMAIL_PEMILIK}'`)
  await tungguEmail(EMAIL_PEMILIK)
  await kosongkanKotakMasuk()
  await jeda(1100) // auth.email.max_frequency
}

async function masuk(password = KATA_SANDI) {
  const auth = layanan()
  return { auth, hasil: await auth.signIn(EMAIL_PEMILIK, password) }
}

beforeEach(keadaanAwal)

describe('AuthService Supabase: pendaftaran (FR-001)', () => {
  it('TC-FR-001-01: akun dibuat dan tautan verifikasi kembali ke halaman masuk aplikasi', async () => {
    expect(await layanan().signUp({ name: NAMA, email: EMAIL_PEMILIK, password: KATA_SANDI })).toBeNull()
    expect(jumlahAkun()).toBe(1)
    expect(sql(`select raw_user_meta_data ->> 'nama' from auth.users`)).toBe(NAMA)
    const tautan = await tautanTerbaru(EMAIL_PEMILIK)
    expect(new URL(tautan).searchParams.get('redirect_to')).toBe(`${ALAMAT_APLIKASI}/login`)
  })

  it('TC-FR-001-12: setiap alasan penolakan menjadi satu kode', async () => {
    const auth = layanan()
    const hasil = [
      await auth.signUp({ name: NAMA, email: 'orang.lain@contoh.test', password: KATA_SANDI }),
      await auth.signUp({ name: '', email: EMAIL_PEMILIK, password: KATA_SANDI }),
      await auth.signUp({ name: 'n'.repeat(51), email: EMAIL_PEMILIK, password: KATA_SANDI }),
    ]
    await akunTerverifikasi()
    hasil.push(await auth.signUp({ name: NAMA, email: 'orang.kedua@contoh.test', password: KATA_SANDI }))
    expect(hasil).toEqual(['rejected', 'rejected', 'rejected', 'rejected'])
    expect(jumlahAkun()).toBe(1)
  })

  it('TC-FR-001-07: kirim ulang verifikasi berhasil, dan terlalu cepat menjadi rate_limited', async () => {
    const auth = layanan()
    await auth.signUp({ name: NAMA, email: EMAIL_PEMILIK, password: KATA_SANDI })
    expect(await auth.resendVerification(EMAIL_PEMILIK)).toBe('rate_limited')
    await tungguEmail(EMAIL_PEMILIK)
    await jeda(1100) // auth.email.max_frequency
    expect(await auth.resendVerification(EMAIL_PEMILIK)).toBeNull()
    await tungguEmail(EMAIL_PEMILIK, 2)
    const tautan = await tautanTerbaru(EMAIL_PEMILIK)
    expect(new URL(tautan).searchParams.get('redirect_to')).toBe(`${ALAMAT_APLIKASI}/login`)
  })
})

describe('AuthService Supabase: masuk dan keluar (FR-002)', () => {
  it('TC-FR-001-03: akun belum terverifikasi menjadi email_not_confirmed', async () => {
    await layanan().signUp({ name: NAMA, email: EMAIL_PEMILIK, password: KATA_SANDI })
    expect((await masuk()).hasil).toEqual({ error: 'email_not_confirmed' })
  })

  it('TC-FR-002-01, TC-FR-002-02: kredensial benar memberi pengguna dengan nama, salah menjadi invalid_credentials', async () => {
    await akunTerverifikasi()
    expect((await masuk('kata-sandi-salah-1')).hasil).toEqual({ error: 'invalid_credentials' })

    const { auth, hasil } = await masuk()
    expect(hasil).toEqual({ user: { id: expect.any(String), email: EMAIL_PEMILIK, name: NAMA } })
    expect((await auth.start()).user).toEqual((hasil as { user: User }).user)
  })

  it('perubahan sesi diteruskan ke pendengar', async () => {
    await akunTerverifikasi()
    const auth = layanan()
    const terlihat: (string | null)[] = []
    const berhenti = auth.onChange((user) => terlihat.push(user?.email ?? null))
    await auth.signIn(EMAIL_PEMILIK, KATA_SANDI)
    await auth.signOut()
    berhenti()
    expect(terlihat).toContain(EMAIL_PEMILIK)
    expect(terlihat.at(-1)).toBeNull()
  })

  it('TC-FR-002-04: logout hanya mengakhiri sesi perangkat ini', async () => {
    await akunTerverifikasi()
    const ini = await masuk()
    const lain = klien()
    expect(
      (await lain.auth.signInWithPassword({ email: EMAIL_PEMILIK, password: KATA_SANDI })).error,
    ).toBeNull()

    await ini.auth.signOut()
    expect((await ini.auth.start()).user).toBeNull()
    const segarkan = await lain.auth.refreshSession()
    expect(segarkan.error).toBeNull()
  })

  it('token akses untuk PowerSync hanya ada selama sesi berjalan', async () => {
    await akunTerverifikasi()
    const { auth } = await masuk()
    expect(await auth.accessToken()).toMatch(/^ey/)
    await auth.signOut()
    expect(await auth.accessToken()).toBeNull()
  })
})

describe('AuthService Supabase: keluar dari semua perangkat (FR-053)', () => {
  beforeEach(akunTerverifikasi)

  it('TC-FR-053-01: sesi perangkat ini dan perangkat lain berakhir', async () => {
    const ini = await masuk()
    const lain = klien()
    expect(
      (await lain.auth.signInWithPassword({ email: EMAIL_PEMILIK, password: KATA_SANDI })).error,
    ).toBeNull()

    expect(await ini.auth.signOutEverywhere()).toBeNull()
    expect((await ini.auth.start()).user).toBeNull()
    expect((await lain.auth.refreshSession()).error).not.toBeNull()
  })

  it('TC-FR-053-05: tanpa koneksi tidak ada sesi yang diakhiri', async () => {
    let putus = false
    const auth = createSupabaseAuthService(
      klien((...args) => (putus ? Promise.reject(new TypeError('Failed to fetch')) : fetch(...args))),
      { redirectBase: ALAMAT_APLIKASI },
    )
    expect(await auth.signIn(EMAIL_PEMILIK, KATA_SANDI)).toHaveProperty('user')
    putus = true
    expect(await auth.signOutEverywhere()).toBe('offline')
    putus = false
    expect((await auth.start()).user).not.toBeNull()
    expect(sql(`select count(*) from auth.sessions`)).toBe('1')
  })
})

describe('AuthService Supabase: kata sandi (FR-003)', () => {
  beforeEach(akunTerverifikasi)

  it('TC-FR-003-01, TC-FR-003-04: email terdaftar dan tidak terdaftar sama-sama berhasil; tautan ke halaman atur kata sandi', async () => {
    const auth = layanan()
    expect(await auth.requestPasswordReset(EMAIL_PEMILIK)).toBeNull()
    expect(await auth.requestPasswordReset('tidak.terdaftar@contoh.test')).toBeNull()
    expect(await jumlahEmailSetelahJeda('tidak.terdaftar@contoh.test')).toBe(0)
    const tautan = await tautanTerbaru(EMAIL_PEMILIK)
    expect(new URL(tautan).searchParams.get('redirect_to')).toBe(`${ALAMAT_APLIKASI}/reset-password`)
    expect((await bukaTautan(tautan)).get('type')).toBe('recovery')
  })

  it('TC-FR-003-04: permintaan beruntun untuk email terdaftar tetap berhasil', async () => {
    const auth = layanan()
    expect(await auth.requestPasswordReset(EMAIL_PEMILIK)).toBeNull()
    expect(await auth.requestPasswordReset(EMAIL_PEMILIK)).toBeNull()
  })

  it('TC-FR-003-02, TC-FR-003-05: kata sandi baru diganti; pendek, sama, atau tanpa sesi ditolak', async () => {
    expect(await layanan().updatePassword('kata-sandi-baru-1')).toBe('link_invalid')

    const { auth } = await masuk()
    expect(await auth.updatePassword('1234567')).toBe('invalid_password')
    expect(await auth.updatePassword(KATA_SANDI)).toBe('same_password')
    expect(await auth.updatePassword('kata-sandi-baru-1')).toBeNull()
    expect((await masuk('kata-sandi-baru-1')).hasil).toHaveProperty('user')
    expect((await masuk()).hasil).toEqual({ error: 'invalid_credentials' })
  })
})

describe('AuthService Supabase: tanpa koneksi', () => {
  it('TC-FR-001-14, TC-FR-002-06, TC-FR-003-07: layanan tidak terjangkau menjadi offline', async () => {
    const terputus = createSupabaseAuthService(
      createClient('http://127.0.0.1:9', 'sb_publishable_uji', {
        auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
      }),
      { redirectBase: ALAMAT_APLIKASI },
    )
    expect(await terputus.signUp({ name: NAMA, email: EMAIL_PEMILIK, password: KATA_SANDI })).toBe('offline')
    expect(await terputus.signIn(EMAIL_PEMILIK, KATA_SANDI)).toEqual({ error: 'offline' })
    expect(await terputus.resendVerification(EMAIL_PEMILIK)).toBe('offline')
    expect(await terputus.requestPasswordReset(EMAIL_PEMILIK)).toBe('offline')
    expect(jumlahAkun()).toBe(0)
  })
})
