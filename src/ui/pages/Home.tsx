import { useTranslation } from 'react-i18next'
import { useLocation } from 'react-router'
import { useSession } from '../session/context'
import { AppHeader, Notice } from '../components'

export function Home() {
  const { t } = useTranslation()
  const { user } = useSession()
  const notice = (useLocation().state as { notice?: string } | null)?.notice

  return (
    <div className="min-h-dvh bg-[#F4F1E9] text-[#173F32]">
      <AppHeader />
      <main className="mx-auto w-full max-w-5xl space-y-4 px-5 py-6">
        {notice === 'passwordChanged' && <Notice tone="success">{t('home.passwordChanged')}</Notice>}
        <p className="text-lg font-semibold">{t('home.greeting', { name: user?.name })}</p>
      </main>
    </div>
  )
}
