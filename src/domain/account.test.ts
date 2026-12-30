import { validateEmail, validateName, validateNewPassword, validatePassword, validateSignUp } from './account'

describe('validateName (FR-001)', () => {
  it('TC-FR-001-10: nama kosong atau hanya spasi ditolak', () => {
    expect(validateName('')).toBe('name_required')
    expect(validateName('   ')).toBe('name_required')
  })

  it('TC-FR-001-13: nama 51 karakter ditolak, 50 karakter diterima', () => {
    expect(validateName('n'.repeat(51))).toBe('name_too_long')
    expect(validateName('n'.repeat(50))).toBeNull()
  })

  it('panjang nama dihitung per karakter setelah spasi di tepi dibuang', () => {
    expect(validateName(`  ${'n'.repeat(50)}  `)).toBeNull()
    expect(validateName('😀'.repeat(50))).toBeNull()
    expect(validateName('😀'.repeat(51))).toBe('name_too_long')
  })
})

describe('validateEmail', () => {
  it('menerima email yang valid, termasuk dengan spasi di tepi', () => {
    expect(validateEmail('nama@contoh.test')).toBeNull()
    expect(validateEmail('  nama.panjang+tag@sub.contoh.test ')).toBeNull()
  })

  it('menolak email yang tidak valid', () => {
    for (const email of ['', 'nama', 'nama@', '@contoh.test', 'nama@contoh', 'na ma@contoh.test']) {
      expect(validateEmail(email), email).toBe('email_invalid')
    }
  })
})

describe('validatePassword (FR-001, K7)', () => {
  it('TC-FR-001-04: kata sandi 7 karakter ditolak, 8 karakter diterima', () => {
    expect(validatePassword('1234567')).toBe('password_too_short')
    expect(validatePassword('12345678')).toBeNull()
  })

  it('batas minimal dihitung per karakter seperti Supabase Auth', () => {
    expect(validatePassword('éééé')).toBe('password_too_short')
    expect(validatePassword('éééééééé')).toBeNull()
  })

  it('batas 72 dihitung dalam byte seperti Supabase Auth', () => {
    expect(validatePassword('a'.repeat(72))).toBeNull()
    expect(validatePassword('a'.repeat(73))).toBe('password_too_long')
    expect(validatePassword('é'.repeat(36))).toBeNull()
    expect(validatePassword('é'.repeat(37))).toBe('password_too_long')
  })
})

describe('validateNewPassword (FR-003)', () => {
  it('TC-FR-003-05: kata sandi baru kurang dari 8 karakter ditolak', () => {
    expect(validateNewPassword('1234567', '1234567')).toBe('password_too_short')
  })

  it('konfirmasi harus sama', () => {
    expect(validateNewPassword('kata-sandi-1', 'kata-sandi-2')).toBe('password_mismatch')
    expect(validateNewPassword('kata-sandi-1', 'kata-sandi-1')).toBeNull()
  })
})

describe('validateSignUp', () => {
  const valid = {
    name: 'Pemilik Uji',
    email: 'nama@contoh.test',
    password: 'kata-sandi-1',
    confirm: 'kata-sandi-1',
  }

  it('data lengkap lolos dan dirapikan untuk dikirim', () => {
    expect(validateSignUp({ ...valid, name: ' Pemilik Uji ', email: ' nama@contoh.test ' })).toEqual({
      ok: true,
      value: { name: 'Pemilik Uji', email: 'nama@contoh.test', password: 'kata-sandi-1' },
    })
  })

  it('mengumpulkan semua kesalahan per isian', () => {
    expect(validateSignUp({ name: '', email: 'nama', password: '123', confirm: '123' })).toEqual({
      ok: false,
      errors: { name: 'name_required', email: 'email_invalid', password: 'password_too_short' },
    })
    expect(validateSignUp({ ...valid, confirm: 'lain' })).toEqual({
      ok: false,
      errors: { confirm: 'password_mismatch' },
    })
  })
})
