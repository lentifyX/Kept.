import { screen, waitFor } from '@testing-library/react'
import i18n from '@/i18n'
import { renderApp } from '../../../tests/unit/renderApp'
import { setOnline } from '../../../tests/unit/fakes'

const t = i18n.t.bind(i18n)

async function fill(
  user: Awaited<ReturnType<typeof renderApp>>['user'],
  {
    name = 'Pemilik Uji',
    email = 'a@contoh.test',
    password = 'kata-sandi-1',
    confirm = password,
  }: { name?: string; email?: string; password?: string; confirm?: string } = {},
) {
  if (name) await user.type(screen.getByLabelText(t('auth.name')), name)
  if (email) await user.type(screen.getByLabelText(t('auth.email')), email)
  if (password) await user.type(screen.getByLabelText(t('auth.password')), password)
  if (confirm) await user.type(screen.getByLabelText(t('auth.confirmPassword')), confirm)
}

const submit = () => screen.getByRole('button', { name: t('signUp.submit') })

describe('Halaman daftar (FR-001)', () => {
  it('TC-FR-001-01: data valid dikirim rapi lalu halaman periksa email tampil', async () => {
    const { auth, user, router } = await renderApp('/signup')
    await fill(user, { name: '  Pemilik Uji ', email: ' a@contoh.test ' })
    await user.click(submit())

    expect(auth.signUp).toHaveBeenCalledWith({
      name: 'Pemilik Uji',
      email: 'a@contoh.test',
      password: 'kata-sandi-1',
    })
    expect(await screen.findByRole('heading', { name: t('checkEmail.title') })).toBeInTheDocument()
    expect(screen.getByText(/a@contoh\.test/)).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/signup/check-email')
  })

  it('TC-FR-001-10: tanpa nama ditolak sebelum dikirim', async () => {
    const { auth, user } = await renderApp('/signup')
    await fill(user, { name: '' })
    await user.click(submit())
    expect(screen.getByText(t('validation.name_required'))).toBeInTheDocument()
    expect(auth.signUp).not.toHaveBeenCalled()
  })

  it('TC-FR-001-13: nama 51 karakter ditolak sebelum dikirim', async () => {
    const { auth, user } = await renderApp('/signup')
    await fill(user, { name: 'n'.repeat(51) })
    await user.click(submit())
    expect(screen.getByText(t('validation.name_too_long'))).toBeInTheDocument()
    expect(auth.signUp).not.toHaveBeenCalled()
  })

  it('TC-FR-001-04: kata sandi 7 karakter ditolak sebelum dikirim', async () => {
    const { auth, user } = await renderApp('/signup')
    await fill(user, { password: '1234567' })
    await user.click(submit())
    expect(screen.getByText(t('validation.password_too_short'))).toBeInTheDocument()
    expect(auth.signUp).not.toHaveBeenCalled()
  })

  it('K7: kata sandi lebih dari 72 karakter ditolak sebelum dikirim', async () => {
    const { auth, user } = await renderApp('/signup')
    await fill(user, { password: 'a'.repeat(73) })
    await user.click(submit())
    expect(screen.getByText(t('validation.password_too_long'))).toBeInTheDocument()
    expect(auth.signUp).not.toHaveBeenCalled()
  })

  it('email tidak valid dan konfirmasi berbeda ditolak sebelum dikirim', async () => {
    const { auth, user } = await renderApp('/signup')
    await fill(user, { email: 'nama@contoh', confirm: 'kata-sandi-2' })
    await user.click(submit())
    expect(screen.getByText(t('validation.email_invalid'))).toBeInTheDocument()
    expect(screen.getByText(t('validation.password_mismatch'))).toBeInTheDocument()
    expect(auth.signUp).not.toHaveBeenCalled()
  })

  it('TC-FR-001-12: penolakan server menampilkan satu pesan umum dan tetap di halaman daftar', async () => {
    const { auth, user, router } = await renderApp('/signup')
    auth.signUp.mockResolvedValue('rejected')
    await fill(user)
    await user.click(submit())
    expect(await screen.findByText(t('signUp.rejected'))).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/signup')
  })

  it('TC-FR-001-14: saat offline tombol mati dan tidak ada pendaftaran yang dikirim', async () => {
    setOnline(false)
    const { auth, user } = await renderApp('/signup')
    await fill(user)
    expect(submit()).toBeDisabled()
    expect(screen.getByText(t('signUp.offline'))).toBeInTheDocument()
    await user.type(screen.getByLabelText(t('auth.confirmPassword')), '{Enter}')
    expect(auth.signUp).not.toHaveBeenCalled()
  })

  it('TC-FR-001-14: koneksi putus saat dikirim menampilkan pesan offline', async () => {
    const { auth, user } = await renderApp('/signup')
    auth.signUp.mockResolvedValue('offline')
    await fill(user)
    await user.click(submit())
    expect(await screen.findByText(t('signUp.offline'))).toBeInTheDocument()
  })

  it('tombol mati selama permintaan berjalan', async () => {
    const { auth, user } = await renderApp('/signup')
    let selesai: (v: null) => void = () => {}
    auth.signUp.mockReturnValue(new Promise((r) => (selesai = r)))
    await fill(user)
    await user.click(submit())
    expect(submit()).toBeDisabled()
    selesai(null)
    await waitFor(() => expect(auth.signUp).toHaveBeenCalledTimes(1))
  })
})

describe('Halaman periksa email (FR-001 KP 7)', () => {
  async function toCheckEmail() {
    const app = await renderApp('/signup')
    await fill(app.user)
    await app.user.click(submit())
    await screen.findByRole('heading', { name: t('checkEmail.title') })
    return app
  }

  const resend = () => screen.getByRole('button', { name: t('checkEmail.resend') })

  it('TC-FR-001-07: email verifikasi dapat dikirim ulang', async () => {
    const { auth, user } = await toCheckEmail()
    await user.click(resend())
    expect(auth.resendVerification).toHaveBeenCalledWith('a@contoh.test')
    expect(await screen.findByText(t('checkEmail.resent'))).toBeInTheDocument()
  })

  it('TC-FR-001-07: batas kirim ulang menampilkan pesan tunggu', async () => {
    const { auth, user } = await toCheckEmail()
    auth.resendVerification.mockResolvedValue('rate_limited')
    await user.click(resend())
    expect(await screen.findByText(t('checkEmail.rateLimited'))).toBeInTheDocument()
  })

  it('saat offline kirim ulang tidak dapat dipakai', async () => {
    const { auth } = await toCheckEmail()
    setOnline(false)
    await waitFor(() => expect(resend()).toBeDisabled())
    expect(auth.resendVerification).not.toHaveBeenCalled()
  })

  it('dibuka langsung tanpa email kembali ke halaman daftar', async () => {
    const { router } = await renderApp('/signup/check-email')
    await waitFor(() => expect(router.state.location.pathname).toBe('/signup'))
  })
})
