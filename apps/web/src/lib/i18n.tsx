import { createContext, useContext, useMemo, useState, type ReactNode } from 'react'
import { t as catalog, type Locale, type Messages, listLocales } from '@playnaija/i18n'

const Ctx = createContext<{
  locale: Locale
  setLocale: (l: Locale) => void
  m: Messages
  locales: Locale[]
} | null>(null)

/** UI labels — Pidgin shows as pgn while locale code stays `pcm`. */
export function localeLabel(locale: Locale): string {
  switch (locale) {
    case 'pcm':
      return 'Pidgin (pgn)'
    case 'en':
      return 'English (en)'
    case 'yo':
      return 'Yorùbá (yo)'
    case 'ig':
      return 'Igbo (ig)'
    case 'ha':
      return 'Hausa (ha)'
    default:
      return locale
  }
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocale] = useState<Locale>('pcm')
  const value = useMemo(
    () => ({ locale, setLocale, m: catalog(locale), locales: listLocales() }),
    [locale],
  )
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useI18n() {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('I18nProvider missing')
  return ctx
}
