import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import en from './locales/en.json'
import id from './locales/id.json'

export const resources = { en: { translation: en }, id: { translation: id } } as const
export const supportedLanguages = ['en', 'id'] as const
export type Language = (typeof supportedLanguages)[number]

const STORAGE_KEY = 'kept-language'

function savedLanguage(): Language {
  const saved = globalThis.localStorage?.getItem(STORAGE_KEY)
  return saved === 'id' ? 'id' : 'en'
}

i18n.on('languageChanged', (language) => {
  document.documentElement.lang = language
  globalThis.localStorage?.setItem(STORAGE_KEY, language)
})

// Bahasa bawaan Inggris (SRS 2.5).
void i18n.use(initReactI18next).init({
  resources,
  lng: savedLanguage(),
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
})

export default i18n
