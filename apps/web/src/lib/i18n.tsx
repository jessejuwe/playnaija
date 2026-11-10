import { createContext, useContext, useMemo, useState, type ReactNode } from 'react'
import { t as catalog, type Locale, type Messages, listLocales } from '@playnaija/i18n'

const Ctx = createContext<{
  locale: Locale
  setLocale: (l: Locale) => void
  m: Messages
  locales: Locale[]
} | null>(null)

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
