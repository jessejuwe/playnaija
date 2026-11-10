import { describe, expect, it } from 'vitest'
import { listLocales, t } from './index'

describe('i18n', () => {
  it('returns English brand', () => {
    expect(t('en').brand).toBe('PlayNaija')
  })

  it('returns Pidgin play today CTA', () => {
    expect(t('pcm').home.playToday).toContain('today')
    expect(t('pcm').coach.gotIt).toContain('deal')
  })

  it('lists language stubs', () => {
    expect(listLocales()).toEqual(['en', 'pcm', 'yo', 'ig', 'ha'])
    expect(t('yo').home.hub).toContain('yo')
    expect(t('ig').home.openLobby).toContain('ig')
    expect(t('ha').property.abuja).toContain('Abuja')
  })
})
