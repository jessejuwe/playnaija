import { describe, expect, it } from 'vitest'
import { listLocales, t } from './index'

describe('i18n', () => {
  it('returns English brand', () => {
    expect(t('en').brand).toBe('PlayNaija')
  })

  it('returns Pidgin daily hero', () => {
    expect(t('pcm').home.dailyHero).toContain('don open')
  })

  it('lists language stubs', () => {
    expect(listLocales()).toEqual(['en', 'pcm', 'yo', 'ig', 'ha'])
    expect(t('yo').home.hub).toContain('yo')
    expect(t('ig').home.openLobby).toContain('ig')
    expect(t('ha').property.abuja).toContain('Abuja')
  })
})

