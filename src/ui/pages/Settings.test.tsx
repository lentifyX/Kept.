import { screen, within } from '@testing-library/react'
import i18n from '@/i18n'
import { renderApp } from '../../../tests/unit/renderApp'
import { FakeAuth, FakeLocalDatabase, setOnline, USER_A } from '../../../tests/unit/fakes'

const t = i18n.t.bind(i18n)

async function openSettings() {
  const auth = new FakeAuth()
  auth.user = USER_A
  const db = new FakeLocalDatabase()
  const app = await renderApp('/app/settings', { auth, db })
  await screen.findByRole('heading', { level: 1, name: t('settings.title') })
  db.write('transaksi A')
  return app
}

const everywhereButton = () => screen.getByRole('button', { name: t('settings.logoutEverywhere') })

async function openDialog(app: Awaited<ReturnType<typeof openSettings>>) {
  await app.user.click(everywhereButton())
  return screen.getByRole('dialog', { name: t('settings.logoutEverywhereTitle') })
}

describe('Keluar dari semua perangkat (FR-053)', () => {
  it('Pengaturan dapat dibuka dari aplikasi', async () => {
    const auth = new FakeAuth()
    auth.user = USER_A
    const { user, router } = await renderApp('/app', { auth })
    await user.click(await screen.findByRole('link', { name: t('home.settings') }))
    expect(router.state.location.pathname).toBe('/app/settings')
  })

  it('TC-FR-053-04: tanpa konfirmasi tidak ada sesi yang diakhiri', async () => {
    const app = await openSettings()
    const dialog = await openDialog(app)
    await app.user.click(within(dialog).getByRole('button', { name: t('common.cancel') }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(app.auth.signOutEverywhere).not.toHaveBeenCalled()
    expect(app.db.clear).not.toHaveBeenCalled()
    expect(app.router.state.location.pathname).toBe('/app/settings')
  })

  it('TC-FR-053-05: saat offline tindakan tidak dapat dijalankan', async () => {
    setOnline(false)
    const app = await openSettings()
    expect(everywhereButton()).toBeDisabled()
    expect(screen.getByText(t('settings.needsInternet'))).toBeInTheDocument()
    await app.user.click(everywhereButton())
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(app.auth.signOutEverywhere).not.toHaveBeenCalled()
  })

  it('TC-FR-053-06: konfirmasi menyampaikan bahwa perangkat hilang yang tidak pernah online tidak terjangkau', async () => {
    const app = await openSettings()
    const dialog = await openDialog(app)
    expect(within(dialog).getByText(t('settings.logoutEverywhereBody'))).toBeInTheDocument()
  })

  it('konfirmasi mengakhiri semua sesi, lalu perangkat ini mengikuti aturan logout (FR-053 KP 7)', async () => {
    const app = await openSettings()
    const dialog = await openDialog(app)
    await app.user.click(within(dialog).getByRole('button', { name: t('settings.logoutEverywhereConfirm') }))
    expect(await screen.findByRole('heading', { level: 1, name: t('login.title') })).toBeInTheDocument()
    expect(app.auth.signOutEverywhere).toHaveBeenCalledOnce()
    expect(app.db.stores.has(USER_A.id)).toBe(false)
    expect(app.db.clear.mock.invocationCallOrder[0]!).toBeGreaterThan(
      app.auth.signOutEverywhere.mock.invocationCallOrder[0]!,
    )
    expect(screen.queryByText(t('login.sessionEnded'))).not.toBeInTheDocument()
  })

  it('koneksi putus saat mengakhiri sesi: sesi dan data perangkat ini tetap', async () => {
    const app = await openSettings()
    app.auth.signOutEverywhere.mockResolvedValueOnce('offline')
    const dialog = await openDialog(app)
    await app.user.click(within(dialog).getByRole('button', { name: t('settings.logoutEverywhereConfirm') }))
    expect(await screen.findByText(t('settings.logoutEverywhereOffline'))).toBeInTheDocument()
    expect(app.db.clear).not.toHaveBeenCalled()
    expect(app.db.stores.get(USER_A.id)).toEqual(['transaksi A'])
    expect(app.router.state.location.pathname).toBe('/app/settings')
  })

  it('logout biasa dari Pengaturan hanya mengakhiri sesi perangkat ini', async () => {
    const app = await openSettings()
    await app.user.click(screen.getByRole('button', { name: t('home.logout') }))
    expect(await screen.findByRole('heading', { level: 1, name: t('login.title') })).toBeInTheDocument()
    expect(app.auth.signOut).toHaveBeenCalledOnce()
    expect(app.auth.signOutEverywhere).not.toHaveBeenCalled()
  })
})
