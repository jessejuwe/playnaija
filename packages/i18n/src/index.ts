import { en, type Messages } from './en'
import { pcm } from './pcm'
import { yo } from './yo'
import { ig } from './ig'
import { ha } from './ha'

export type Locale = 'en' | 'pcm' | 'yo' | 'ig' | 'ha'

const catalogs: Record<Locale, Messages> = { en, pcm, yo, ig, ha }

export function t(locale: Locale = 'en'): Messages {
  return catalogs[locale] ?? en
}

export function listLocales(): Locale[] {
  return ['en', 'pcm', 'yo', 'ig', 'ha']
}

export { en, pcm, yo, ig, ha }
export type { Messages }
