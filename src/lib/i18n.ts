import i18n from 'i18next'
import { initReactI18next, useTranslation } from 'react-i18next'
import en from '../locales/en.json'
import kn from '../locales/kn.json'
import { useAppStore, type Lang } from './store'
import type { L } from '../content'

i18n.use(initReactI18next).init({
  resources: { en: { translation: en }, kn: { translation: kn } },
  lng: useAppStore.getState().lang,
  fallbackLng: 'en', // missing Kannada → English (logged in docs/missing-kn.md)
  interpolation: { escapeValue: false },
  returnNull: false,
})

function applyLang(lang: Lang) {
  if (i18n.language !== lang) void i18n.changeLanguage(lang)
  if (typeof document !== 'undefined') document.documentElement.lang = lang
}
applyLang(useAppStore.getState().lang)
useAppStore.subscribe((s) => applyLang(s.lang))

/** Pick the right language from a content string; falls back to English when Kannada is missing. */
export function pick(s: L | undefined, lang: Lang): string {
  if (!s) return ''
  return lang === 'kn' && s.kn ? s.kn : s.en
}

/** `t` for UI strings, `tl` for content strings ({ kn, en }). */
export function useText() {
  const { t } = useTranslation()
  const lang = useAppStore((s) => s.lang)
  return { t, lang, tl: (s: L | undefined) => pick(s, lang) }
}

export default i18n
