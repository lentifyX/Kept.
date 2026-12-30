import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { LanguageToggle, Logo } from '../components'

export function Landing() {
  const { t } = useTranslation()
  return (
    <div className="min-h-dvh bg-[#F4F1E9] text-[#173F32]">
      <header className="mx-auto flex w-full max-w-[1440px] items-center justify-between gap-2 px-5 py-5 md:px-10">
        <span className="flex items-center gap-3">
          <Logo />
          <span>
            <span className="block text-lg leading-none font-bold">{t('app.name')}</span>
            <span className="mt-1 hidden text-xs text-[#173F32]/80 sm:block">{t('app.brandTagline')}</span>
          </span>
        </span>
        <nav className="flex items-center gap-1 whitespace-nowrap sm:gap-2">
          <LanguageToggle />
          <Link
            to="/login"
            className="rounded-xl px-2 py-2.5 text-sm font-semibold hover:bg-[#173F32]/8 sm:px-4"
          >
            {t('landing.login')}
          </Link>
          <Link
            to="/signup"
            className="rounded-xl bg-[#173F32] px-3 py-2.5 text-sm font-semibold text-[#F4F1E9] sm:px-4"
          >
            {t('landing.signUp')}
          </Link>
        </nav>
      </header>
      <main className="mx-auto w-full max-w-[1440px] px-5 py-12 md:px-10 lg:py-20">
        <span className="inline-flex rounded-full border border-[#173F32]/15 bg-white px-3 py-1.5 text-xs font-semibold">
          {t('landing.badge')}
        </span>
        <h1 className="mt-6 max-w-2xl text-4xl leading-[1.08] font-bold tracking-[-0.045em] md:text-6xl">
          {t('landing.title')}
        </h1>
        <p className="mt-6 max-w-xl text-base leading-7 text-[#173F32]/80">{t('landing.subtitle')}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            to="/signup"
            className="rounded-xl bg-[#173F32] px-6 py-3.5 text-sm font-semibold text-[#F4F1E9] shadow-lg shadow-[#173F32]/15"
          >
            {t('landing.start')}
          </Link>
          <Link
            to="/login"
            className="rounded-xl border border-[#173F32]/20 bg-white px-6 py-3.5 text-sm font-semibold"
          >
            {t('landing.haveAccount')}
          </Link>
        </div>
        <ul className="mt-10 flex flex-wrap gap-x-7 gap-y-3 text-xs text-[#173F32]/80">
          <li>{t('landing.offline')}</li>
          <li>{t('landing.devices')}</li>
          <li>{t('landing.noAds')}</li>
        </ul>
      </main>
      <footer className="border-t border-[#173F32]/10 px-5 py-7 text-xs text-[#173F32]/80 md:px-10">
        {t('app.footer')}
      </footer>
    </div>
  )
}
