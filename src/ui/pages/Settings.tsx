import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { AuthErrorCode } from '@/services/auth/types'
import { useSession } from '../session/context'
import { useOnline } from '../useOnline'
import { AppHeader, buttonSecondary, Notice } from '../components'

const accountButton =
  'rounded-xl border border-[#173F32]/30 bg-white px-4 py-2.5 text-sm font-semibold transition hover:bg-[#173F32]/5 disabled:cursor-not-allowed disabled:opacity-50'

export function Settings() {
  const { t } = useTranslation()
  const { logout } = useSession()
  const online = useOnline()
  const [confirming, setConfirming] = useState(false)

  return (
    <div className="min-h-dvh bg-[#F4F1E9] text-[#173F32]">
      <AppHeader showLogout={false} />
      <main className="mx-auto w-full max-w-5xl space-y-4 px-5 py-6">
        <h1 className="text-2xl font-bold tracking-tight">{t('settings.title')}</h1>
        <section aria-labelledby="settings-account" className="rounded-3xl bg-white p-5">
          <h2 id="settings-account" className="mb-3 font-semibold">
            {t('settings.account')}
          </h2>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={!online}
              onClick={() => setConfirming(true)}
              className={accountButton}
            >
              {t('settings.logoutEverywhere')}
            </button>
            <button type="button" onClick={() => void logout()} className={accountButton}>
              {t('home.logout')}
            </button>
          </div>
          {!online && <p className="mt-3 text-xs text-[#173F32]/80">{t('settings.needsInternet')}</p>}
        </section>
      </main>
      {confirming && <LogoutEverywhereDialog onClose={() => setConfirming(false)} />}
    </div>
  )
}

function LogoutEverywhereDialog({ onClose }: { onClose: () => void }) {
  const { t } = useTranslation()
  const { logoutEverywhere } = useSession()
  const [pending, setPending] = useState(false)
  const [failure, setFailure] = useState<AuthErrorCode | null>(null)
  const cancel = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    cancel.current?.focus()
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  async function confirm() {
    setPending(true)
    const error = await logoutEverywhere()
    setPending(false)
    setFailure(error)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#173F32]/40 md:items-center md:p-6">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="logout-everywhere-title"
        className="w-full rounded-t-3xl bg-[#F4F1E9] md:max-w-lg md:rounded-3xl"
      >
        <div className="border-b border-[#173F32]/10 p-5">
          <h2 id="logout-everywhere-title" className="text-lg font-bold">
            {t('settings.logoutEverywhereTitle')}
          </h2>
        </div>
        <div className="space-y-4 p-5">
          <p className="text-sm">{t('settings.logoutEverywhereBody')}</p>
          {failure === 'offline' && <Notice tone="error">{t('settings.logoutEverywhereOffline')}</Notice>}
          {failure && failure !== 'offline' && <Notice tone="error">{t('common.unknown')}</Notice>}
        </div>
        <div className="flex gap-3 border-t border-[#173F32]/10 p-4">
          <button ref={cancel} type="button" onClick={onClose} className={`${buttonSecondary} flex-1`}>
            {t('common.cancel')}
          </button>
          <button
            type="button"
            disabled={pending}
            onClick={() => void confirm()}
            className="block flex-1 rounded-xl bg-[#a74343] p-3.5 text-center text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            {t('settings.logoutEverywhereConfirm')}
          </button>
        </div>
      </div>
    </div>
  )
}
