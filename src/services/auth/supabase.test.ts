import { parseAuthRedirect } from './supabase'

const base = 'https://kept.test'

describe('parseAuthRedirect', () => {
  it('mengenali tautan atur ulang kata sandi yang berhasil', () => {
    expect(parseAuthRedirect(`${base}/reset-password#access_token=x&refresh_token=y&type=recovery`)).toBe(
      'recovery',
    )
  })

  it('TC-FR-001-06, TC-FR-003-03: tautan kedaluwarsa atau sudah dipakai dianggap tidak berlaku', () => {
    expect(
      parseAuthRedirect(
        `${base}/login#error=access_denied&error_code=otp_expired&error_description=Email+link+is+invalid+or+has+expired`,
      ),
    ).toBe('invalid')
    expect(parseAuthRedirect(`${base}/reset-password?error=access_denied&error_code=otp_expired`)).toBe(
      'invalid',
    )
  })

  it('tautan verifikasi yang berhasil dan alamat biasa tidak ditandai', () => {
    expect(parseAuthRedirect(`${base}/login#access_token=x&refresh_token=y&type=signup`)).toBeNull()
    expect(parseAuthRedirect(`${base}/login`)).toBeNull()
    expect(parseAuthRedirect(`${base}/#fitur`)).toBeNull()
  })
})
