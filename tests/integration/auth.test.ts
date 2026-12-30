// Level 2: Supabase Auth lokal dengan hook pendaftaran, konfigurasi supabase/config.jsonc, dan Mailpit.
// FR-001, FR-002, FR-003, FR-053, NFR-048.
import type { AuthError } from '@supabase/supabase-js'
import { beforeEach, describe, expect, it } from 'vitest'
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

const ringkas = (e: AuthError | null) => e && { status: e.status, code: e.code, message: e.message }

function daftar(email: string, data: Record<string, unknown> = { nama: NAMA }, password = KATA_SANDI) {
  return klien().auth.signUp({ email, password, options: { data } })
}

/** Akun Pemilik terverifikasi tanpa lewat tautan (dipakai bila verifikasi bukan yang dites). */
async function akunTerverifikasi() {
  const { error } = await daftar(EMAIL_PEMILIK)
  expect(error).toBeNull()
  sql(`update auth.users set email_confirmed_at = now() where email = '${EMAIL_PEMILIK}'`)
  await tungguEmail(EMAIL_PEMILIK)
}

async function masuk(password = KATA_SANDI) {
  const k = klien()
  const hasil = await k.auth.signInWithPassword({ email: EMAIL_PEMILIK, password })
  return { k, ...hasil }
}

beforeEach(keadaanAwal)

describe('FR-001 registrasi', () => {
  it('TC-FR-001-01: email Pemilik dengan nama: akun dibuat dan email verifikasi terkirim', async () => {
    const { data, error } = await daftar(EMAIL_PEMILIK)
    expect(error).toBeNull()
    expect(data.user?.email).toBe(EMAIL_PEMILIK)
    expect(data.user?.user_metadata.nama).toBe(NAMA)
    expect(data.session).toBeNull()
    expect(jumlahAkun()).toBe(1)
    expect(await tungguEmail(EMAIL_PEMILIK)).toHaveLength(1)
  })

  it('TC-FR-001-08, NFR-048: email lain ditolak server tanpa akun dan tanpa email', async () => {
    const { data, error } = await daftar('orang.lain@contoh.test')
    expect(ringkas(error)).toMatchObject({ status: 403, message: 'signup_rejected' })
    expect(data.user).toBeNull()
    expect(jumlahAkun()).toBe(0)
    expect(await jumlahEmailSetelahJeda('orang.lain@contoh.test')).toBe(0)
  })

  it('TC-FR-001-12: respons penolakan sama untuk email lain, tanpa nama, nama 51 karakter, dan akun kedua', async () => {
    const penolakan = [
      ringkas((await daftar('orang.lain@contoh.test')).error),
      ringkas((await daftar(EMAIL_PEMILIK, {})).error),
      ringkas((await daftar(EMAIL_PEMILIK, { nama: 'n'.repeat(51) })).error),
    ]
    await akunTerverifikasi()
    penolakan.push(ringkas((await daftar('orang.kedua@contoh.test')).error))

    expect(penolakan[0]).toMatchObject({ status: 403, message: 'signup_rejected' })
    for (const p of penolakan) expect(p).toEqual(penolakan[0])
    expect(jumlahAkun()).toBe(1)
  })

  it('TC-FR-001-02: setelah akun ada, pendaftaran lagi tidak membuat akun atau email baru', async () => {
    await akunTerverifikasi()
    const lain = await daftar('orang.kedua@contoh.test')
    expect(ringkas(lain.error)).toMatchObject({ status: 403, message: 'signup_rejected' })
    const sama = await daftar(EMAIL_PEMILIK, { nama: 'Penyusup' }, 'kata-sandi-lain-1')
    expect(sama.data.session).toBeNull()
    expect(jumlahAkun()).toBe(1)
    expect(await jumlahEmailSetelahJeda(EMAIL_PEMILIK)).toBe(1)
    expect((await masuk('kata-sandi-lain-1')).error).not.toBeNull()
  })

  it('TC-FR-001-03: akun belum terverifikasi tidak dapat login, lalu dapat login setelah tautan dibuka', async () => {
    await daftar(EMAIL_PEMILIK)
    const sebelum = await masuk()
    expect(sebelum.error?.code).toBe('email_not_confirmed')
    expect(sebelum.data.session).toBeNull()

    const hasil = await bukaTautan(await tautanTerbaru(EMAIL_PEMILIK))
    expect(hasil.get('error_code')).toBeNull()
    expect(hasil.get('access_token')).toBeTruthy()
    const sesudah = await masuk()
    expect(sesudah.error).toBeNull()
    expect(sesudah.data.session).not.toBeNull()
  })

  it('TC-FR-001-04: kata sandi 7 karakter ditolak, 8 karakter diterima', async () => {
    const pendek = await daftar(EMAIL_PEMILIK, { nama: NAMA }, '1234567')
    expect(pendek.error?.code).toBe('weak_password')
    expect(jumlahAkun()).toBe(0)

    const cukup = await daftar(EMAIL_PEMILIK, { nama: NAMA }, '12345678')
    expect(cukup.error).toBeNull()
    expect(jumlahAkun()).toBe(1)
  })

  it('TC-FR-001-06: tautan verifikasi yang lewat 1 jam tidak dapat dipakai', async () => {
    await daftar(EMAIL_PEMILIK)
    const tautan = await tautanTerbaru(EMAIL_PEMILIK)
    sql(
      `update auth.users set confirmation_sent_at = now() - interval '61 minutes' where email = '${EMAIL_PEMILIK}'`,
    )

    const hasil = await bukaTautan(tautan)
    expect(hasil.get('error_code')).toBe('otp_expired')
    expect(hasil.get('access_token')).toBeNull()
    expect(sql(`select email_confirmed_at is null from auth.users where email = '${EMAIL_PEMILIK}'`)).toBe(
      't',
    )
  })

  it('TC-FR-001-07: email verifikasi dapat dikirim ulang dan tautan barunya berlaku', async () => {
    await daftar(EMAIL_PEMILIK)
    await tungguEmail(EMAIL_PEMILIK)
    await jeda(1100) // auth.email.max_frequency
    const { error } = await klien().auth.resend({ type: 'signup', email: EMAIL_PEMILIK })
    expect(error).toBeNull()
    await tungguEmail(EMAIL_PEMILIK, 2)

    const hasil = await bukaTautan(await tautanTerbaru(EMAIL_PEMILIK))
    expect(hasil.get('access_token')).toBeTruthy()
  })
})

describe('FR-002 login', () => {
  it('TC-FR-002-02: kata sandi salah ditolak tanpa sesi', async () => {
    await akunTerverifikasi()
    const { data, error } = await masuk('kata-sandi-salah-1')
    expect(error?.code).toBe('invalid_credentials')
    expect(data.session).toBeNull()
  })
})

describe('FR-003 lupa kata sandi', () => {
  async function sesiAturUlang() {
    const { error } = await klien().auth.resetPasswordForEmail(EMAIL_PEMILIK)
    expect(error).toBeNull()
    const hasil = await bukaTautan(await tautanTerbaru(EMAIL_PEMILIK))
    expect(hasil.get('type')).toBe('recovery')
    const k = klien()
    const sesi = await k.auth.setSession({
      access_token: hasil.get('access_token') ?? '',
      refresh_token: hasil.get('refresh_token') ?? '',
    })
    expect(sesi.error).toBeNull()
    return k
  }

  beforeEach(async () => {
    await akunTerverifikasi()
    await kosongkanKotakMasuk()
    await jeda(1100) // auth.email.max_frequency
  })

  it('TC-FR-003-01, TC-FR-003-02: tautan atur ulang terkirim; kata sandi baru berlaku, yang lama ditolak', async () => {
    const k = await sesiAturUlang()
    expect((await k.auth.updateUser({ password: 'kata-sandi-baru-1' })).error).toBeNull()

    expect((await masuk('kata-sandi-baru-1')).error).toBeNull()
    expect((await masuk()).error?.code).toBe('invalid_credentials')
  })

  it('TC-FR-003-03: tautan atur ulang yang lewat 1 jam tidak dapat dipakai', async () => {
    await klien().auth.resetPasswordForEmail(EMAIL_PEMILIK)
    const tautan = await tautanTerbaru(EMAIL_PEMILIK)
    sql(
      `update auth.users set recovery_sent_at = now() - interval '61 minutes' where email = '${EMAIL_PEMILIK}'`,
    )

    const hasil = await bukaTautan(tautan)
    expect(hasil.get('error_code')).toBe('otp_expired')
    expect(hasil.get('access_token')).toBeNull()
  })

  it('TC-FR-003-04: email tidak terdaftar mendapat jawaban yang sama dan tidak menerima email', async () => {
    const terdaftar = await klien().auth.resetPasswordForEmail(EMAIL_PEMILIK)
    const lain = await klien().auth.resetPasswordForEmail('tidak.terdaftar@contoh.test')
    expect(lain.error).toBeNull()
    expect(lain).toEqual(terdaftar)
    expect(await jumlahEmailSetelahJeda('tidak.terdaftar@contoh.test')).toBe(0)
  })

  it('TC-FR-003-05: kata sandi baru 7 karakter ditolak', async () => {
    const k = await sesiAturUlang()
    expect((await k.auth.updateUser({ password: '1234567' })).error?.code).toBe('weak_password')
    expect((await masuk()).error).toBeNull()
  })

  it('TC-FR-003-06: setelah atur ulang, sesi di perangkat lain berakhir', async () => {
    const lain = await masuk()
    expect(lain.error).toBeNull()

    const k = await sesiAturUlang()
    expect((await k.auth.updateUser({ password: 'kata-sandi-baru-1' })).error).toBeNull()

    const segarkan = await lain.k.auth.refreshSession()
    expect(segarkan.error).not.toBeNull()
    expect(segarkan.data.session).toBeNull()
  })
})

describe('FR-053 keluar dari semua perangkat', () => {
  it('TC-FR-053-01: setelah keluar global, perangkat lain tidak dapat memperbarui token', async () => {
    await akunTerverifikasi()
    const a = await masuk()
    const b = await masuk()
    expect(a.error).toBeNull()
    expect(b.error).toBeNull()

    expect((await a.k.auth.signOut({ scope: 'global' })).error).toBeNull()

    const segarkan = await b.k.auth.refreshSession()
    expect(segarkan.error).not.toBeNull()
    expect(segarkan.data.session).toBeNull()
  })
})
