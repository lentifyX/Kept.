import { isSecretKey, readEnv } from './env'

const jwt = (payload: object) => `x.${btoa(JSON.stringify(payload))}.y`

describe('readEnv', () => {
  it('mengembalikan null bila konfigurasi belum diisi', () => {
    expect(readEnv({})).toBeNull()
  })

  it('membaca konfigurasi lengkap', () => {
    expect(
      readEnv({
        VITE_SUPABASE_URL: 'http://127.0.0.1:54321',
        VITE_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_abc',
        VITE_POWERSYNC_URL: 'https://contoh.powersync.journeyapps.com',
      }),
    ).toEqual({
      supabaseUrl: 'http://127.0.0.1:54321',
      supabasePublishableKey: 'sb_publishable_abc',
      powersyncUrl: 'https://contoh.powersync.journeyapps.com',
    })
  })

  it('menolak kunci rahasia (NFR-047)', () => {
    expect(() => readEnv({ VITE_SUPABASE_PUBLISHABLE_KEY: 'sb_secret_abc' })).toThrow()
  })
})

describe('isSecretKey', () => {
  it('mengenali kunci secret dan service_role', () => {
    expect(isSecretKey('sb_secret_abc')).toBe(true)
    expect(isSecretKey(jwt({ role: 'service_role' }))).toBe(true)
  })

  it('menerima kunci publik', () => {
    expect(isSecretKey('sb_publishable_abc')).toBe(false)
    expect(isSecretKey(jwt({ role: 'anon' }))).toBe(false)
    expect(isSecretKey('bukan.jwt!.valid')).toBe(false)
  })
})
