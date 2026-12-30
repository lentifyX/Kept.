import { useEffect, useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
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
  TextField,
} from '../components'
import { ResendStatus } from './ResendStatus'
import { useResend } from './useResend'

export function Login() {
  const { t } = useTranslation()
  const { auth, signIn, ended, link, consumeLink } = useSession()
  const online = useOnline()
  const resend = useResend(auth)
  const [linkInvalid] = useState(link === 'invalid')
  const [email, setEmail] = useState('')
  const [failure, setFailure] = useState<AuthErrorCode | 'required' | null>(null)
  const [pending, setPending] = useState(false)

  useEffect(consumeLink, [consumeLink])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!online || pending) return
    const form = new FormData(event.currentTarget)
    const address = String(form.get('email')).trim()
    const password = String(form.get('password'))
    if (!address || !password) return setFailure('required')
    setFailure(null)
    setPending(true)
    setEmail(address)
    const error = await signIn(address, password)
    setPending(false)
    setFailure(error)
  }

  return (
    <AuthLayout>
      <AuthHeading title={t('login.title')} subtitle={t('login.subtitle')} />
      {!online && (
        <div className="mt-6">
          <OfflineBadge />
        </div>
      )}
      <div className="mt-6 space-y-3 empty:hidden">
        {ended && (
          <>
            <Notice tone="warning" title={t('login.sessionEndedTitle')}>
              {t('login.sessionEnded')}
            </Notice>
            <Notice tone="info">{t('login.dataKept')}</Notice>
          </>
        )}
        {linkInvalid && <Notice tone="warning">{t('login.linkInvalid')}</Notice>}
      </div>
      <form onSubmit={(e) => void submit(e)} noValidate className="mt-6 space-y-4">
        <TextField
          label={t('auth.email')}
          name="email"
          type="email"
          autoComplete="email"
          placeholder={t('auth.emailPlaceholder')}
        />
        <PasswordField label={t('auth.password')} name="password" autoComplete="current-password" />
        <div className="text-right">
          <Link to="/forgot-password" className="text-xs font-semibold">
            {t('login.forgot')}
          </Link>
        </div>
        {(!online || failure === 'offline') && <Notice tone="warning">{t('login.offline')}</Notice>}
        <FailureNotice failure={failure} />
        <button type="submit" disabled={!online || pending} className={buttonPrimary}>
          {t('login.submit')}
        </button>
        {failure === 'email_not_confirmed' && (
          <>
            <button
              type="button"
              onClick={() => void resend.send(email)}
              disabled={!online || resend.pending}
              className={buttonSecondary}
            >
              {t('login.resendVerification')}
            </button>
            <ResendStatus result={resend.result} offline={!online} />
          </>
        )}
      </form>
      <p className="mt-6 text-center text-sm text-[#173F32]/80">
        {t('login.noAccount')}{' '}
        <Link to="/signup" className="font-semibold text-[#173F32]">
          {t('login.signUpNow')}
        </Link>
      </p>
    </AuthLayout>
  )
}

function FailureNotice({ failure }: { failure: AuthErrorCode | 'required' | null }) {
  const { t } = useTranslation()
  switch (failure) {
    case null:
    case 'offline':
      return null
    case 'required':
      return <Notice tone="error">{t('validation.credentials_required')}</Notice>
    case 'invalid_credentials':
      return <Notice tone="error">{t('login.invalidCredentials')}</Notice>
    case 'email_not_confirmed':
      return <Notice tone="warning">{t('login.notConfirmed')}</Notice>
    case 'rate_limited':
      return <Notice tone="warning">{t('login.rateLimited')}</Notice>
    default:
      return <Notice tone="error">{t('common.unknown')}</Notice>
  }
}
