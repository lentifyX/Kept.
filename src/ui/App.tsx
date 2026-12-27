import { useTranslation } from 'react-i18next'

// Kerangka sementara. Layar dibuat mengikuti prototype/ dan Figma.
export function App() {
  const { t } = useTranslation()
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-2 p-6 text-center">
      <img src="/kept-logo.png" alt="" width={74} height={80} />
      <h1 className="text-2xl font-semibold">{t('app.name')}</h1>
      <p className="text-neutral-600">{t('app.tagline')}</p>
    </main>
  )
}
