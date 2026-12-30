import { act, screen, waitFor } from '@testing-library/react'
import i18n from '@/i18n'
import { renderApp } from '../../tests/unit/renderApp'
import { FakeAuth, FakeLocalDatabase, USER_A, USER_B } from '../../tests/unit/fakes'

const t = i18n.t.bind(i18n)
const greeting = (name: string) => t('home.greeting', { name })

function signedIn(user = USER_A) {
  const auth = new FakeAuth()
  auth.user = user
  return auth
}

async function login(app: Awaited<ReturnType<typeof renderApp>>, user = USER_A) {
  app.auth.signIn.mockResolvedValueOnce({ user })
  await app.user.type(await screen.findByLabelText(t('auth.email')), user.email)
  await app.user.type(screen.getByLabelText(t('auth.password')), 'kata-sandi-1')
  await app.user.click(screen.getByRole('button', { name: t('login.submit') }))
  await screen.findByText(greeting(user.name))
}

async function logout(app: Awaited<ReturnType<typeof renderApp>>) {
  await app.user.click(screen.getByRole('button', { name: t('home.logout') }))
  await screen.findByRole('button', { name: t('login.submit') })
}

describe('Halaman depan dan pembagian halaman (K2, SRS 5.1)', () => {
  afterEach(() => i18n.changeLanguage('en'))

  it('halaman depan menampilkan pengenalan, masuk, dan daftar tanpa data pengguna', async () => {
    const { user, router } = await renderApp('/')
    expect(await screen.findByRole('heading', { level: 1, name: t('landing.title') })).toBeInTheDocument()
    await user.click(screen.getAllByRole('link', { name: t('landing.signUp') })[0]!)
    expect(router.state.location.pathname).toBe('/signup')
  })

  it('pilihan bahasa mengganti teks ke bahasa Indonesia', async () => {
    const { user } = await renderApp('/')
    await user.click(await screen.findByRole('button', { name: 'Bahasa Indonesia' }))
    expect(
      screen.getByRole('heading', { level: 1, name: i18n.t('landing.title', { lng: 'id' }) }),
    ).toBeInTheDocument()
    expect(document.documentElement.lang).toBe('id')
  })

  it('halaman aplikasi tanpa sesi diarahkan ke halaman masuk', async () => {
    const { db, router } = await renderApp('/app')
    expect(await screen.findByRole('button', { name: t('login.submit') })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/login')
    expect(db.open).not.toHaveBeenCalled()
  })

  it('sesi tersimpan membuka aplikasi langsung dengan database lokal akun itu', async () => {
    const { db, router } = await renderApp('/', { auth: signedIn() })
    expect(await screen.findByText(greeting(USER_A.name))).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/app')
    expect(db.open).toHaveBeenCalledWith(USER_A.id)
  })

  it('alamat yang tidak dikenal kembali ke halaman depan', async () => {
    const { router } = await renderApp('/tidak-ada')
    await waitFor(() => expect(router.state.location.pathname).toBe('/'))
  })
})

describe('Sesi (FR-002, FR-053)', () => {
  it('TC-FR-002-04: logout mengakhiri sesi dan menampilkan halaman masuk', async () => {
    const app = await renderApp('/app', { auth: signedIn() })
    await screen.findByText(greeting(USER_A.name))
    await logout(app)
    expect(app.auth.signOut).toHaveBeenCalledTimes(1)
    expect(app.router.state.location.pathname).toBe('/login')
    expect(screen.queryByText(greeting(USER_A.name))).not.toBeInTheDocument()
  })

  it('TC-FR-002-11: logout menghapus data lokal akun itu sebelum sesi diakhiri', async () => {
    const app = await renderApp('/app', { auth: signedIn() })
    await screen.findByText(greeting(USER_A.name))
    app.db.write('transaksi A')
    await logout(app)
    expect(app.db.stores.has(USER_A.id)).toBe(false)
    expect(app.db.clear.mock.invocationCallOrder[0]!).toBeLessThan(
      app.auth.signOut.mock.invocationCallOrder[0]!,
    )
  })

  it('TC-FR-053-02: sesi diakhiri dari luar menyembunyikan data tanpa menghapusnya', async () => {
    const app = await renderApp('/app', { auth: signedIn() })
    await screen.findByText(greeting(USER_A.name))
    app.db.write('transaksi A')
    act(() => app.auth.emit(null))
    expect(await screen.findByText(t('login.sessionEnded'))).toBeInTheDocument()
    expect(screen.getByText(t('login.dataKept'))).toBeInTheDocument()
    expect(screen.queryByText(greeting(USER_A.name))).not.toBeInTheDocument()
    expect(app.router.state.location.pathname).toBe('/login')
    expect(app.db.close).toHaveBeenCalled()
    expect(app.db.clear).not.toHaveBeenCalled()
    expect(app.db.stores.get(USER_A.id)).toEqual(['transaksi A'])
  })

  it('G3: halaman sesi berakhir berjudul Sesi berakhir tanpa tautan daftar', async () => {
    const app = await renderApp('/app', { auth: signedIn() })
    await screen.findByText(greeting(USER_A.name))
    act(() => app.auth.emit(null))
    expect(
      await screen.findByRole('heading', { level: 1, name: t('login.sessionEndedTitle') }),
    ).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: t('login.signUpNow') })).not.toBeInTheDocument()
  })

  it('TC-FR-002-16: akun B tidak melihat data A, dan data A utuh saat A masuk lagi', async () => {
    const db = new FakeLocalDatabase()
    const app = await renderApp('/app', { auth: signedIn(), db })
    await screen.findByText(greeting(USER_A.name))
    db.write('transaksi A')
    act(() => app.auth.emit(null))
    await screen.findByText(t('login.sessionEnded'))

    await login(app, USER_B)
    expect(db.current).toBe(USER_B.id)
    expect(db.stores.get(USER_B.id)).toEqual([])
    db.write('transaksi B')

    await logout(app)
    expect(db.clear).toHaveBeenCalledWith(USER_B.id)
    expect(db.clear).not.toHaveBeenCalledWith(USER_A.id)

    await login(app, USER_A)
    expect(db.current).toBe(USER_A.id)
    expect(db.stores.get(USER_A.id)).toEqual(['transaksi A'])
    expect(db.stores.has(USER_B.id)).toBe(false)
  })

  it('perpindahan sesi ke akun lain dari luar menutup database lama dan membuka milik akun baru', async () => {
    const app = await renderApp('/app', { auth: signedIn() })
    await screen.findByText(greeting(USER_A.name))
    app.db.write('transaksi A')
    act(() => app.auth.emit(USER_B))
    expect(await screen.findByText(greeting(USER_B.name))).toBeInTheDocument()
    expect(app.db.current).toBe(USER_B.id)
    expect(app.db.stores.get(USER_A.id)).toEqual(['transaksi A'])
  })

  it('pembaruan token untuk akun yang sama tidak membuka ulang database', async () => {
    const app = await renderApp('/app', { auth: signedIn() })
    await screen.findByText(greeting(USER_A.name))
    act(() => app.auth.emit({ ...USER_A }))
    expect(app.db.open).toHaveBeenCalledTimes(1)
  })
})
