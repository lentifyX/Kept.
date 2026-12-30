import { useTranslation } from 'react-i18next'
import type { ResendResult } from './useResend'
import { Notice } from '../components'

export function ResendStatus({ result, offline }: { result: ResendResult; offline: boolean }) {
  const { t } = useTranslation()
  if (offline || result === 'offline') return <Notice tone="warning">{t('checkEmail.offline')}</Notice>
  if (result === 'sent') return <Notice tone="success">{t('checkEmail.resent')}</Notice>
  if (result === 'rate_limited') return <Notice tone="warning">{t('checkEmail.rateLimited')}</Notice>
  if (result) return <Notice tone="error">{t('common.unknown')}</Notice>
  return null
}
