import { useTranslation } from 'react-i18next'
import { Link, Navigate, useLocation } from 'react-router'
import { useSession } from '../session/context'
import { useOnline } from '../useOnline'
import { AuthHeading, AuthLayout, buttonPrimary, buttonSecondary, OfflineBadge } from '../components'
import { ResendStatus } from './ResendStatus'
import { useResend } from './useResend'

export function CheckEmail() {
  const { t } = useTranslation()
  const { auth } = useSession()
  const online = useOnline()
  const email = (useLocation().state as { email?: string } | null)?.email
  const resend = useResend(auth)

  if (!email) return <Navigate to="/signup" replace />

  return (
    <AuthLayout>
      <AuthHeading title={t('checkEmail.title')} />
      <p className="mt-3 text-sm leading-6 text-[#173F32]/80">{t('checkEmail.body', { email })}</p>
      {!online && (
        <div className="mt-6">
          <OfflineBadge />
        </div>
      )}
      <div className="mt-6 space-y-3">
        <ResendStatus result={resend.result} offline={!online} />
        <Link to="/login" className={buttonPrimary}>
          {t('checkEmail.toLogin')}
        </Link>
        <button
          type="button"
          onClick={() => void resend.send(email)}
          disabled={!online || resend.pending}
          className={buttonSecondary}
        >
          {t('checkEmail.resend')}
        </button>
      </div>
    </AuthLayout>
  )
}
