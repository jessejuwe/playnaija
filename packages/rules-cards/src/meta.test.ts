import { describe, expect, it } from 'vitest'
import { charmChoices, dailyBoss, scoreWithCharms } from './meta'

describe('cards meta', () => {
  it('picks a deterministic daily boss', () => {
    expect(dailyBoss('pn-daily-2026-11-10').id).toBe(dailyBoss('pn-daily-2026-11-10').id)
  })

  it('offers three charms', () => {
    expect(charmChoices('seed', 0)).toHaveLength(3)
  })

  it('boosts score with charms', () => {
    expect(scoreWithCharms(100, ['pepper-streak'])).toBeGreaterThan(100)
  })
})
