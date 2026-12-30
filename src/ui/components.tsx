import { useId, useState, type InputHTMLAttributes, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { useSession } from './session/context'

export const buttonPrimary =
  'block w-full rounded-xl bg-[#173F32] p-3.5 text-center text-sm font-semibold text-[#F4F1E9] transition hover:shadow-lg hover:shadow-[#173F32]/15 disabled:cursor-not-allowed disabled:opacity-50'
export const buttonSecondary =
  'block w-full rounded-xl border border-[#173F32]/30 bg-white p-3.5 text-center text-sm font-semibold transition hover:bg-[#173F32]/5 disabled:cursor-not-allowed disabled:opacity-50'
export const textButton = 'block w-full text-center text-sm font-semibold'
const inputClass =
  'mt-2 w-full rounded-xl border border-[#173F32]/20 bg-white p-3.5 text-sm outline-none transition placeholder:text-[#173F32]/70 focus:border-[#173F32] focus:shadow-[0_0_0_3px_rgba(23,63,50,.08)] aria-[invalid=true]:border-[#a74343]'

export function LanguageToggle() {
  const { t, i18n } = useTranslation()
  const next = i18n.language === 'id' ? 'en' : 'id'
  return (
    <button
      type="button"
      onClick={() => void i18n.changeLanguage(next)}
      aria-label={t(`language.${next}`)}
      className="rounded-xl border border-[#173F32]/30 px-3 py-2.5 text-sm font-semibold"
    >
      {next.toUpperCase()}
    </button>
  )
}

export function Logo({ className = 'h-11 w-11' }: { className?: string }) {
  return <img src="/kept-logo.png" alt="" width={74} height={80} className={`object-contain ${className}`} />
}

type FieldProps = InputHTMLAttributes<HTMLInputElement> & { label: string; error?: string; name: string }

export function TextField({ label, error, ...input }: FieldProps) {
  const id = useId()
  return (
    <div>
      <label htmlFor={id} className="block text-xs font-semibold">
        {label}
      </label>
      <input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className={inputClass}
        {...input}
      />
      {error && <FieldError id={`${id}-error`} text={error} />}
    </div>
  )
}

export function PasswordField({ label, error, ...input }: FieldProps) {
  const { t } = useTranslation()
  const id = useId()
  const [visible, setVisible] = useState(false)
  return (
    <div>
      <label htmlFor={id} className="block text-xs font-semibold">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type={visible ? 'text' : 'password'}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          className={`${inputClass} pr-28`}
          {...input}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          className="absolute inset-y-0 right-3 mt-2 text-xs font-semibold text-[#173F32]/80"
        >
          {visible ? t('common.hide') : t('common.show')}
        </button>
      </div>
      {error && <FieldError id={`${id}-error`} text={error} />}
    </div>
  )
}

function FieldError({ id, text }: { id: string; text: string }) {
  return (
    <p id={id} className="mt-1.5 text-xs font-medium text-[#a74343]">
      {text}
    </p>
  )
}

const tones = {
  error: 'bg-[#a74343]/10 text-[#8f3434]',
  warning: 'bg-[#fbf0dc] text-[#6e5110]',
  success: 'bg-[#e5f3e9] text-[#276945]',
  info: 'bg-[#173F32]/5 text-[#173F32]/80',
}

export function Notice({
  tone,
  title,
  children,
}: {
  tone: keyof typeof tones
  title?: string
  children: ReactNode
}) {
  return (
    <div
      role={tone === 'error' || tone === 'warning' ? 'alert' : 'status'}
      className={`rounded-xl p-3.5 text-xs leading-5 ${tones[tone]}`}
    >
      {title && <p className="mb-1 text-sm font-semibold">{title}</p>}
      {children}
    </div>
  )
}

export function OfflineBadge() {
  const { t } = useTranslation()
  return (
    <p className="inline-flex items-center gap-2 rounded-full bg-[#fbf0dc] px-3 py-1.5 text-xs font-semibold text-[#6e5110]">
      <span className="h-2 w-2 rounded-full bg-[#6e5110]" />
      {t('common.offlineBadge')}
    </p>
  )
}

export function AuthLayout({ children }: { children: ReactNode }) {
  const { t } = useTranslation()
  return (
    <div className="grid min-h-dvh bg-[#F4F1E9] text-[#173F32] lg:grid-cols-[.85fr_1.15fr]">
      <aside className="relative hidden overflow-hidden bg-[#173F32] p-10 text-[#F4F1E9] lg:flex lg:flex-col lg:justify-between">
        <div className="pointer-events-none absolute -right-40 -bottom-40 h-96 w-96 rounded-full border border-white/10" />
        <div className="pointer-events-none absolute -right-24 -bottom-24 h-64 w-64 rounded-full border border-white/10" />
        <div className="pointer-events-none absolute top-[18%] left-[18%] h-44 w-44 rounded-full bg-white/[.035] blur-2xl" />
        <Link to="/" className="relative flex w-fit items-center gap-4">
          <span className="grid h-14 w-14 place-items-center rounded-2xl bg-[#F4F1E9] p-1.5">
            <Logo className="h-full w-full" />
          </span>
          <span>
            <span className="block text-lg leading-none font-bold">{t('app.name')}</span>
            <span className="mt-1.5 block text-xs text-white/80">{t('app.brandTagline')}</span>
          </span>
        </Link>
        <div className="relative">
          <p className="max-w-md text-3xl leading-tight font-semibold">{t('auth.quote')}</p>
          <p className="mt-5 text-sm text-white/80">{t('auth.quoteSub')}</p>
        </div>
        <p className="relative text-xs text-white/80">{t('app.footer')}</p>
      </aside>
      <main className="flex items-center justify-center px-5 py-10 sm:py-12">
        <div className="w-full max-w-md">
          <div className="mb-8 flex items-center justify-between gap-3">
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-xs font-semibold text-[#173F32]/80 hover:text-[#173F32]"
            >
              <span aria-hidden="true">←</span>
              {t('auth.backHome')}
            </Link>
            <LanguageToggle />
          </div>
          <div className="mb-6 flex items-center gap-3 lg:hidden">
            <Logo className="h-10 w-10" />
            <b>{t('app.name')}</b>
          </div>
          {children}
        </div>
      </main>
    </div>
  )
}

export function AppHeader({ showLogout = true }: { showLogout?: boolean }) {
  const { t } = useTranslation()
  const { logout } = useSession()
  return (
    <header className="mx-auto flex w-full max-w-5xl items-center justify-between gap-3 px-5 py-5">
      <Link to="/app" className="flex items-center gap-3">
        <Logo className="h-10 w-10" />
        <b>{t('app.name')}</b>
      </Link>
      <nav className="flex items-center gap-2">
        <Link to="/app/settings" className="rounded-xl px-3 py-2.5 text-sm font-semibold">
          {t('home.settings')}
        </Link>
        {showLogout && (
          <button
            type="button"
            onClick={() => void logout()}
            className="rounded-xl border border-[#173F32]/30 px-4 py-2.5 text-sm font-semibold"
          >
            {t('home.logout')}
          </button>
        )}
      </nav>
    </header>
  )
}

export function AuthHeading({
  title,
  subtitle,
  offline = false,
}: {
  title: string
  subtitle?: string
  offline?: boolean
}) {
  return (
    <>
      {offline && (
        <div className="mb-3">
          <OfflineBadge />
        </div>
      )}
      <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
      {subtitle && <p className="mt-2 text-sm leading-6 text-[#173F32]/80">{subtitle}</p>}
    </>
  )
}
