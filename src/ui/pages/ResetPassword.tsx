import { useEffect, useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate } from 'react-router'
import { validateNewPassword, type ConfirmError, type PasswordError } from '@/domain/account'
import type { AuthErrorCode } from '@/services/auth/types'
import { useSession } from '../session/context'
import { useOnline } from '../useOnline'
import {
  AuthHeading,
  AuthLayout,
  buttonPrimary,
  buttonSecondary,
  Notice,
  OfflineBadge,
  PasswordField,
} from '../components'

export function ResetPassword() {
  const { t } = useTranslation()
  const { auth, user, link, consumeLink, logout } = useSession()
  const online = useOnline()
  const navigate = useNavigate()
  const [expired, setExpired] = useState(!(link === 'recovery' && user))
  const [error, setError] = useState<PasswordError | ConfirmError | null>(null)
  const [failure, setFailure] = useState<AuthErrorCode | null>(null)
  const [pending, setPending] = useState(false)

  // Tautan hanya berlaku untuk kunjungan ini, agar halaman ini tidak menjadi jalan ganti kata sandi tanpa kata sandi lama.
  useEffect(consumeLink, [consumeLink])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!online || pending) return
    const form = new FormData(event.currentTarget)
    const password = String(form.get('password'))
    const invalid = validateNewPassword(password, String(form.get('confirm')))
    setError(invalid)
    setFailure(null)
    if (invalid) return
    setPending(true)
    const result = await auth.updatePassword(password)
    setPending(false)
    if (result === 'link_invalid') return setExpired(true)
    if (result) return setFailure(result)
    void navigate('/app', { replace: true, state: { notice: 'passwordChanged' } })
  }

  async function backToLogin() {
    await logout()
    void navigate('/login', { replace: true })
  }

  if (expired) {
    return (
      <AuthLayout>
        <AuthHeading title={t('reset.expiredTitle')} subtitle={t('reset.expiredInfo')} />
        <div className="mt-8 space-y-4">
          <Notice tone="warning">{t('reset.expiredBody')}</Notice>
          <Link to="/forgot-password" className={buttonPrimary}>
            {t('reset.requestNew')}
          </Link>
          <Link to="/login" className={buttonSecondary}>
            {t('forgot.backToLogin')}
          </Link>
        </div>
      </AuthLayout>
    )
  }

  const passwordError = error && error !== 'password_mismatch' ? t(`validation.${error}`) : undefined
  return (
    <AuthLayout>
      <AuthHeading title={t('reset.title')} subtitle={t('reset.subtitle')} />
      {!online && (
        <div className="mt-6">
          <OfflineBadge />
        </div>
      )}
      <form onSubmit={(e) => void submit(e)} noValidate className="mt-8 space-y-4">
        <PasswordField
          label={t('reset.newPassword')}
          name="password"
          autoComplete="new-password"
          placeholder={t('auth.passwordPlaceholder')}
          error={passwordError}
        />
        <PasswordField
          label={t('auth.confirmPassword')}
          name="confirm"
          autoComplete="new-password"
          placeholder={t('auth.confirmPlaceholder')}
          error={error === 'password_mismatch' ? t('validation.password_mismatch') : undefined}
        />
        <Notice tone="info">{t('reset.note')}</Notice>
        {(!online || failure === 'offline') && <Notice tone="warning">{t('reset.offline')}</Notice>}
        {failure === 'same_password' && <Notice tone="error">{t('reset.samePassword')}</Notice>}
        {failure && failure !== 'offline' && failure !== 'same_password' && (
          <Notice tone="error">{t('common.unknown')}</Notice>
        )}
        <button type="submit" disabled={!online || pending} className={buttonPrimary}>
          {t('reset.submit')}
        </button>
        <button
          type="button"
          onClick={() => void backToLogin()}
          className="block w-full text-center text-sm font-semibold"
        >
          {t('forgot.backToLogin')}
        </button>
      </form>
    </AuthLayout>
  )
}
