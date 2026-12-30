import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate } from 'react-router'
import { validateSignUp, type SignUpErrors } from '@/domain/account'
import type { AuthErrorCode } from '@/services/auth/types'
import { useSession } from '../session/context'
import { useOnline } from '../useOnline'
import {
  AuthHeading,
  AuthLayout,
  buttonPrimary,
  Notice,
  OfflineBadge,
  PasswordField,
  TextField,
} from '../components'

export function SignUp() {
  const { t } = useTranslation()
  const { auth } = useSession()
  const online = useOnline()
  const navigate = useNavigate()
  const [errors, setErrors] = useState<SignUpErrors>({})
  const [failure, setFailure] = useState<AuthErrorCode | null>(null)
  const [pending, setPending] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!online || pending) return
    const form = new FormData(event.currentTarget)
    const result = validateSignUp({
      name: String(form.get('name')),
      email: String(form.get('email')),
      password: String(form.get('password')),
      confirm: String(form.get('confirm')),
    })
    setFailure(null)
    if (!result.ok) return setErrors(result.errors)
    setErrors({})
    setPending(true)
    const error = await auth.signUp(result.value)
    setPending(false)
    if (error) return setFailure(error)
    void navigate('/signup/check-email', { state: { email: result.value.email } })
  }

  const fieldError = (key: keyof SignUpErrors) => (errors[key] ? t(`validation.${errors[key]}`) : undefined)

  return (
    <AuthLayout>
      <AuthHeading title={t('signUp.title')} subtitle={t('signUp.subtitle')} />
      {!online && (
        <div className="mt-6">
          <OfflineBadge />
        </div>
      )}
      <form onSubmit={(e) => void submit(e)} noValidate className="mt-8 space-y-4">
        <TextField
          label={t('auth.name')}
          name="name"
          autoComplete="name"
          placeholder={t('auth.namePlaceholder')}
          error={fieldError('name')}
        />
        <TextField
          label={t('auth.email')}
          name="email"
          type="email"
          autoComplete="email"
          placeholder={t('auth.emailPlaceholder')}
          error={fieldError('email')}
        />
        <PasswordField
          label={t('auth.password')}
          name="password"
          autoComplete="new-password"
          placeholder={t('auth.passwordPlaceholder')}
          error={fieldError('password')}
        />
        <PasswordField
          label={t('auth.confirmPassword')}
          name="confirm"
          autoComplete="new-password"
          placeholder={t('auth.confirmPlaceholder')}
          error={fieldError('confirm')}
        />
        {(!online || failure === 'offline') && <Notice tone="warning">{t('signUp.offline')}</Notice>}
        {failure && failure !== 'offline' && <Notice tone="error">{t('signUp.rejected')}</Notice>}
        <button type="submit" disabled={!online || pending} className={buttonPrimary}>
          {t('signUp.submit')}
        </button>
      </form>
      <p className="mt-6 text-center text-sm text-[#173F32]/80">
        {t('signUp.haveAccount')}{' '}
        <Link to="/login" className="font-semibold text-[#173F32]">
          {t('signUp.login')}
        </Link>
      </p>
    </AuthLayout>
  )
}
