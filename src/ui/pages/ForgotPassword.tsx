import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { validateEmail, type EmailError } from '@/domain/account'
import { useSession } from '../session/context'
import { useOnline } from '../useOnline'
import { AuthHeading, AuthLayout, buttonPrimary, Notice, OfflineBadge, TextField } from '../components'

export function ForgotPassword() {
  const { t } = useTranslation()
  const { auth } = useSession()
  const online = useOnline()
  const [error, setError] = useState<EmailError | null>(null)
  const [result, setResult] = useState<'sent' | 'offline' | null>(null)
  const [pending, setPending] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!online || pending) return
    const email = String(new FormData(event.currentTarget).get('email')).trim()
    const invalid = validateEmail(email)
    setError(invalid)
    setResult(null)
    if (invalid) return
    setPending(true)
    const failure = await auth.requestPasswordReset(email)
    setPending(false)
    setResult(failure === 'offline' ? 'offline' : 'sent')
  }

  return (
    <AuthLayout>
      <AuthHeading title={t('forgot.title')} subtitle={t('forgot.subtitle')} />
      {!online && (
        <div className="mt-6">
          <OfflineBadge />
        </div>
      )}
      <form onSubmit={(e) => void submit(e)} noValidate className="mt-8 space-y-5">
        <TextField
          label={t('auth.email')}
          name="email"
          type="email"
          autoComplete="email"
          placeholder={t('auth.emailPlaceholder')}
          error={error ? t(`validation.${error}`) : undefined}
        />
        {(!online || result === 'offline') && <Notice tone="warning">{t('forgot.offline')}</Notice>}
        {result === 'sent' && <Notice tone="success">{t('forgot.sent')}</Notice>}
        <button type="submit" disabled={!online || pending} className={buttonPrimary}>
          {t('forgot.submit')}
        </button>
        <Link to="/login" className="block text-center text-sm font-semibold">
          {t('forgot.backToLogin')}
        </Link>
      </form>
    </AuthLayout>
  )
}
