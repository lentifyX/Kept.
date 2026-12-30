import { screen } from '@testing-library/react'
import i18n from '@/i18n'
import { renderApp } from '../../../tests/unit/renderApp'
import { setOnline } from '../../../tests/unit/fakes'

const t = i18n.t.bind(i18n)
const submit = () => screen.getByRole('button', { name: t('forgot.submit') })

describe('Lupa kata sandi (FR-003)', () => {
  it('TC-FR-003-01: email dikirim dan pesan terkirim tampil', async () => {
    const { auth, user } = await renderApp('/forgot-password')
    await user.type(screen.getByLabelText(t('auth.email')), ' a@contoh.test ')
    await user.click(submit())
    expect(auth.requestPasswordReset).toHaveBeenCalledWith('a@contoh.test')
    expect(await screen.findByText(t('forgot.sent'))).toBeInTheDocument()
  })

  it('TC-FR-003-04: jawaban layanan selain offline menampilkan pesan yang sama', async () => {
    const { auth, user } = await renderApp('/forgot-password')
    auth.requestPasswordReset.mockResolvedValue('rate_limited')
    await user.type(screen.getByLabelText(t('auth.email')), 'b@contoh.test')
    await user.click(submit())
    expect(await screen.findByText(t('forgot.sent'))).toBeInTheDocument()
  })

  it('email tidak valid ditolak sebelum dikirim', async () => {
    const { auth, user } = await renderApp('/forgot-password')
    await user.type(screen.getByLabelText(t('auth.email')), 'nama')
    await user.click(submit())
    expect(screen.getByText(t('validation.email_invalid'))).toBeInTheDocument()
    expect(auth.requestPasswordReset).not.toHaveBeenCalled()
  })

  it('TC-FR-003-07: saat offline tidak ada email yang dikirim', async () => {
    setOnline(false)
    const { auth, user } = await renderApp('/forgot-password')
    expect(submit()).toBeDisabled()
    expect(screen.getByText(t('forgot.offline'))).toBeInTheDocument()
    await user.type(screen.getByLabelText(t('auth.email')), 'a@contoh.test{Enter}')
    expect(auth.requestPasswordReset).not.toHaveBeenCalled()
  })

  it('TC-FR-003-07: koneksi putus saat dikirim menampilkan pesan offline', async () => {
    const { auth, user } = await renderApp('/forgot-password')
    auth.requestPasswordReset.mockResolvedValue('offline')
    await user.type(screen.getByLabelText(t('auth.email')), 'a@contoh.test')
    await user.click(submit())
    expect(await screen.findByText(t('forgot.offline'))).toBeInTheDocument()
    expect(screen.queryByText(t('forgot.sent'))).not.toBeInTheDocument()
  })
})
