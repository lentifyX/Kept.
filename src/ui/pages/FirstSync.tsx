import { useTranslation } from 'react-i18next'
import { Logo, Notice } from '../components'

export function FirstSync({ progress }: { progress: number }) {
  const { t } = useTranslation()
  const percent = Math.round(Math.min(1, Math.max(0, progress)) * 100)
  return (
    <main className="grid min-h-dvh place-items-center bg-[#F4F1E9] px-5 py-10 text-[#173F32]">
      <section className="w-full max-w-md rounded-3xl bg-white p-8">
        <div className="flex items-center gap-3">
          <Logo className="h-10 w-10" />
          <b>{t('app.name')}</b>
        </div>
        <h1 className="mt-6 text-2xl font-bold tracking-tight">{t('firstSync.title')}</h1>
        <p className="mt-2 text-sm leading-6 text-[#173F32]/80">{t('firstSync.body')}</p>
        <div className="mt-6 flex items-center justify-between text-xs font-semibold">
          <span id="first-sync-label">{t('firstSync.downloading')}</span>
          <span>{percent}%</span>
        </div>
        <div
          role="progressbar"
          aria-labelledby="first-sync-label"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
          className="mt-2 h-2 overflow-hidden rounded-full bg-[#173F32]/10"
        >
          <div className="h-full rounded-full bg-[#2f7a52] transition-all" style={{ width: `${percent}%` }} />
        </div>
        <p className="mt-2 text-xs leading-5 text-[#173F32]/80">{t('firstSync.opensAutomatically')}</p>
        <div className="mt-6">
          <Notice tone="info">{t('firstSync.keepOpen')}</Notice>
        </div>
      </section>
    </main>
  )
}
