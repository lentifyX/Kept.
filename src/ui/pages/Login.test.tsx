import { screen, waitFor } from '@testing-library/react'
import i18n from '@/i18n'
import { renderApp } from '../../../tests/unit/renderApp'
import { FakeAuth, setOnline, USER_A } from '../../../tests/unit/fakes'

const t = i18n.t.bind(i18n)

async function login(
  user: Awaited<ReturnType<typeof renderApp>>['user'],
  email = 'a@contoh.test',
  password = 'kata-sandi-1',
) {
  await user.type(screen.getByLabelText(t('auth.email')), email)
  await user.type(screen.getByLabelText(t('auth.password')), password)
  await user.click(screen.getByRole('button', { name: t('login.submit') }))
}

const greeting = (name = USER_A.name) => t('home.greeting', { name })

describe('Halaman masuk (FR-002)', () => {
  it('TC-FR-002-01: kredensial benar membuka aplikasi dengan database lokal akun itu', async () => {
    const { auth, db, user, router } = await renderApp('/login')
    await login(user, ' a@contoh.test ')
    expect(auth.signIn).toHaveBeenCalledWith('a@contoh.test', 'kata-sandi-1')
    expect(await screen.findByText(greeting())).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/app')
    expect(db.open).toHaveBeenCalledWith(USER_A.id)
  })

  it('TC-FR-002-02: kredensial salah menampilkan pesan tanpa membuka data', async () => {
    const { auth, db, user, router } = await renderApp('/login')
    auth.signIn.mockResolvedValue({ error: 'invalid_credentials' })
    await login(user)
    expect(await screen.findByText(t('login.invalidCredentials'))).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/login')
    expect(db.open).not.toHaveBeenCalled()
  })

  it('isian kosong ditolak sebelum dikirim', async () => {
    const { auth, user } = await renderApp('/login')
    await user.click(screen.getByRole('button', { name: t('login.submit') }))
    expect(screen.getByText(t('validation.credentials_required'))).toBeInTheDocument()
    expect(auth.signIn).not.toHaveBeenCalled()
  })

  it('TC-FR-001-03: akun belum terverifikasi ditolak dan dapat mengirim ulang email verifikasi', async () => {
    const { auth, user } = await renderApp('/login')
    auth.signIn.mockResolvedValue({ error: 'email_not_confirmed' })
    await login(user)
    expect(await screen.findByText(t('login.notConfirmed'))).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: t('login.resendVerification') }))
    expect(auth.resendVerification).toHaveBeenCalledWith('a@contoh.test')
    expect(await screen.findByText(t('checkEmail.resent'))).toBeInTheDocument()
  })

  it('NFR-024: percobaan dibatasi meminta pengguna menunggu', async () => {
    const { auth, user } = await renderApp('/login')
    auth.signIn.mockResolvedValue({ error: 'rate_limited' })
    await login(user)
    expect(await screen.findByText(t('login.rateLimited'))).toBeInTheDocument()
  })

  it('TC-FR-002-06: saat offline di perangkat baru login ditolak', async () => {
    setOnline(false)
    const { auth, user } = await renderApp('/login')
    expect(screen.getByText(t('common.offlineBadge'))).toBeInTheDocument()
    expect(screen.getByText(t('login.offline'))).toBeInTheDocument()
    // K12: tombol tetap aktif seperti desain G2b; tombol daftar tetap mati saat offline.
    expect(screen.getByRole('button', { name: t('login.submit') })).toBeEnabled()
    await login(user)
    expect(auth.signIn).not.toHaveBeenCalled()
    expect(screen.getByText(t('login.offline'))).toBeInTheDocument()
  })

  it('TC-FR-002-06: koneksi putus saat masuk menampilkan pesan offline', async () => {
    const { auth, user } = await renderApp('/login')
    auth.signIn.mockResolvedValue({ error: 'offline' })
    await login(user)
    expect(await screen.findByText(t('login.offline'))).toBeInTheDocument()
  })

  it('TC-FR-001-06: tautan verifikasi kedaluwarsa menampilkan pesan di halaman masuk', async () => {
    const auth = new FakeAuth()
    auth.link = 'invalid'
    await renderApp('/login', { auth })
    expect(await screen.findByText(t('login.linkInvalid'))).toBeInTheDocument()
  })

  it('pengguna yang sudah masuk diarahkan ke aplikasi', async () => {
    const auth = new FakeAuth()
    auth.user = USER_A
    const { router } = await renderApp('/login', { auth })
    expect(await screen.findByText(greeting())).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/app')
  })

  it('tautan ke lupa kata sandi dan daftar tersedia', async () => {
    const { user, router } = await renderApp('/login')
    await user.click(screen.getByRole('link', { name: t('login.forgot') }))
    expect(router.state.location.pathname).toBe('/forgot-password')
    await waitFor(() => screen.getByRole('link', { name: t('forgot.backToLogin') }))
    await user.click(screen.getByRole('link', { name: t('forgot.backToLogin') }))
    await user.click(screen.getByRole('link', { name: t('login.signUpNow') }))
    expect(router.state.location.pathname).toBe('/signup')
  })
})
