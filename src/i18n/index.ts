import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import en from './locales/en.json'
import id from './locales/id.json'

// Semua teks lewat berkas terjemahan (Lampiran E.6). Bahasa bawaan Inggris (SRS 2.5).
export const resources = { en: { translation: en }, id: { translation: id } } as const
export const supportedLanguages = ['en', 'id'] as const
export type Language = (typeof supportedLanguages)[number]

void i18n.use(initReactI18next).init({
  resources,
  lng: 'en',
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
})

export default i18n
