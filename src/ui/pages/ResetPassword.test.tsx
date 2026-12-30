import { screen } from '@testing-library/react'
import i18n from '@/i18n'
import type { AuthLink } from '@/services/auth/types'
import { renderApp } from '../../../tests/unit/renderApp'
import { FakeAuth, setOnline, USER_A } from '../../../tests/unit/fakes'

const t = i18n.t.bind(i18n)

async function openFromLink(link: AuthLink = 'recovery', user = link === 'recovery' ? USER_A : null) {
  const auth = new FakeAuth()
  auth.link = link
  auth.user = user
  return await renderApp('/reset-password', { auth })
}

async function fill(
  user: Awaited<ReturnType<typeof renderApp>>['user'],
  password: string,
  confirm = password,
) {
  await user.type(await screen.findByLabelText(t('reset.newPassword')), password)
  await user.type(screen.getByLabelText(t('auth.confirmPassword')), confirm)
}

const submit = () => screen.getByRole('button', { name: t('reset.submit') })

describe('Atur kata sandi baru (FR-003)', () => {
  it('TC-FR-003-02: kata sandi baru disimpan lalu aplikasi terbuka dengan pemberitahuan', async () => {
    const { auth, user, router } = await openFromLink()
    expect(await screen.findByText(t('reset.note'))).toBeInTheDocument()
    await fill(user, 'kata-sandi-baru-1')
    await user.click(submit())
    expect(auth.updatePassword).toHaveBeenCalledWith('kata-sandi-baru-1')
    expect(await screen.findByText(t('home.passwordChanged'))).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/app')
  })

  it('TC-FR-003-05: kata sandi baru kurang dari 8 karakter ditolak', async () => {
    const { auth, user } = await openFromLink()
    await fill(user, '1234567')
    await user.click(submit())
    expect(screen.getByText(t('validation.password_too_short'))).toBeInTheDocument()
    expect(auth.updatePassword).not.toHaveBeenCalled()
  })

  it('konfirmasi berbeda ditolak', async () => {
    const { auth, user } = await openFromLink()
    await fill(user, 'kata-sandi-baru-1', 'kata-sandi-baru-2')
    await user.click(submit())
    expect(screen.getByText(t('validation.password_mismatch'))).toBeInTheDocument()
    expect(auth.updatePassword).not.toHaveBeenCalled()
  })

  it('kata sandi sama dengan yang lama ditolak dengan pesan', async () => {
    const { auth, user } = await openFromLink()
    auth.updatePassword.mockResolvedValue('same_password')
    await fill(user, 'kata-sandi-lama-1')
    await user.click(submit())
    expect(await screen.findByText(t('reset.samePassword'))).toBeInTheDocument()
  })

  it('TC-FR-003-03: tautan kedaluwarsa menampilkan keadaan tautan tidak berlaku', async () => {
    const { user, router } = await openFromLink('invalid')
    expect(await screen.findByRole('heading', { name: t('reset.expiredTitle') })).toBeInTheDocument()
    expect(screen.getByText(t('reset.expiredBody'))).toBeInTheDocument()
    expect(screen.queryByLabelText(t('reset.newPassword'))).not.toBeInTheDocument()
    await user.click(screen.getByRole('link', { name: t('reset.requestNew') }))
    expect(router.state.location.pathname).toBe('/forgot-password')
  })

  it('dibuka tanpa tautan pemulihan menampilkan keadaan tautan tidak berlaku', async () => {
    await openFromLink(null)
    expect(await screen.findByRole('heading', { name: t('reset.expiredTitle') })).toBeInTheDocument()
  })

  it('sesi pemulihan habis saat menyimpan menampilkan keadaan tautan tidak berlaku', async () => {
    const { auth, user } = await openFromLink()
    auth.updatePassword.mockResolvedValue('link_invalid')
    await fill(user, 'kata-sandi-baru-1')
    await user.click(submit())
    expect(await screen.findByRole('heading', { name: t('reset.expiredTitle') })).toBeInTheDocument()
  })

  it('saat offline kata sandi tidak dikirim', async () => {
    setOnline(false)
    const { auth, user } = await openFromLink()
    await fill(user, 'kata-sandi-baru-1')
    expect(submit()).toBeDisabled()
    expect(screen.getByText(t('reset.offline'))).toBeInTheDocument()
    expect(auth.updatePassword).not.toHaveBeenCalled()
  })

  it('kembali ke login mengakhiri sesi pemulihan di perangkat ini', async () => {
    const { auth, db, user, router } = await openFromLink()
    await user.click(await screen.findByRole('button', { name: t('forgot.backToLogin') }))
    expect(auth.signOut).toHaveBeenCalled()
    expect(db.clear).toHaveBeenCalledWith(USER_A.id)
    expect(router.state.location.pathname).toBe('/login')
  })
})
