import { afterAll, beforeEach, describe, expect, it } from 'vitest'
import { KATA_SANDI, aturMode, jeda, jumlahAkun, keadaanAwal, klien, sql, tungguEmail } from './lokal.ts'

const SATU = 'satu@contoh.test'
const DUA = 'dua@contoh.test'

function daftar(email: string, nama: string) {
  return klien().auth.signUp({ email, password: KATA_SANDI, options: { data: { nama } } })
}

async function akunMasuk(email: string, nama: string) {
  expect((await daftar(email, nama)).error).toBeNull()
  sql(`update auth.users set email_confirmed_at = now() where email = '${email}'`)
  const k = klien()
  const { data, error } = await k.auth.signInWithPassword({ email, password: KATA_SANDI })
  expect(error).toBeNull()
  return { k, id: data.user?.id ?? '' }
}

beforeEach(async () => {
  await keadaanAwal()
  aturMode('publik')
})

// Jangan tinggalkan Supabase lokal dalam mode publik.
afterAll(keadaanAwal)

describe('FR-001 mode publik', () => {
  it('TC-FR-001-17: dua email berbeda dapat mendaftar; satu email tetap satu akun', async () => {
    expect((await daftar(SATU, 'Satu')).error).toBeNull()
    expect((await daftar(DUA, 'Dua')).error).toBeNull()
    expect(jumlahAkun()).toBe(2)
    expect(await tungguEmail(SATU)).toHaveLength(1)
    expect(await tungguEmail(DUA)).toHaveLength(1)

    await jeda(1100) // auth.email.max_frequency
    await daftar(SATU, 'Satu Lagi')
    expect(jumlahAkun()).toBe(2)
  })
})

describe('NFR-046 isolasi data antarakun', () => {
  it('TC-NFR-046-04: lewat API, akun tidak dapat membaca, mengubah, atau menghapus data akun lain', async () => {
    const a = await akunMasuk(SATU, 'Satu')
    const b = await akunMasuk(DUA, 'Dua')

    const milikA = await a.k.from('pengaturan_akun').insert({ bahasa: 'en' }).select('akun_id').single()
    expect(milikA.error).toBeNull()
    expect(milikA.data?.akun_id).toBe(a.id)

    const atasNamaB = await a.k.from('pengaturan_akun').insert({ akun_id: b.id, bahasa: 'id' })
    expect(atasNamaB.error?.code).toBe('42501')

    expect((await b.k.from('pengaturan_akun').insert({ bahasa: 'id' })).error).toBeNull()

    const dibacaA = await a.k.from('pengaturan_akun').select('akun_id')
    expect(dibacaA.data).toEqual([{ akun_id: a.id }])
    const dibacaB = await b.k.from('pengaturan_akun').select('akun_id')
    expect(dibacaB.data).toEqual([{ akun_id: b.id }])

    const ubah = await a.k
      .from('pengaturan_akun')
      .update({ tema: 'gelap', versi: 2 })
      .eq('akun_id', b.id)
      .select('akun_id')
    expect(ubah.error).toBeNull()
    expect(ubah.data).toEqual([])

    const hapus = await a.k.from('pengaturan_akun').delete().eq('akun_id', b.id)
    expect(hapus.error).not.toBeNull()

    const tanpaSesi = await klien().from('pengaturan_akun').select('akun_id')
    expect(tanpaSesi.data ?? []).toEqual([])

    expect(
      sql(
        `select bahasa || ',' || tema || ',' || versi from public.pengaturan_akun where akun_id = '${b.id}'`,
      ),
    ).toBe('id,terang,1')
    expect(sql(`select count(*) from public.pengaturan_akun`)).toBe('2')
  })
})
