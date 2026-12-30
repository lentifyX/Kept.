import { useTranslation } from 'react-i18next'
import { useLocation } from 'react-router'
import { useSession } from '../session/context'
import { Logo, Notice } from '../components'

export function Home() {
  const { t } = useTranslation()
  const { user, logout } = useSession()
  const notice = (useLocation().state as { notice?: string } | null)?.notice

  return (
    <div className="min-h-dvh bg-[#F4F1E9] text-[#173F32]">
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between gap-3 px-5 py-5">
        <span className="flex items-center gap-3">
          <Logo className="h-10 w-10" />
          <b>{t('app.name')}</b>
        </span>
        <button
          type="button"
          onClick={() => void logout()}
          className="rounded-xl border border-[#173F32]/30 px-4 py-2.5 text-sm font-semibold"
        >
          {t('home.logout')}
        </button>
      </header>
      <main className="mx-auto w-full max-w-5xl space-y-4 px-5 py-6">
        {notice === 'passwordChanged' && <Notice tone="success">{t('home.passwordChanged')}</Notice>}
        <p className="text-lg font-semibold">{t('home.greeting', { name: user?.name })}</p>
      </main>
    </div>
  )
}
