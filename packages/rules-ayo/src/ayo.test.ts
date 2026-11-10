import { describe, expect, it } from 'vitest'
import { createGame, legalMoves, sow } from './index'

describe('rules-ayo', () => {
  it('starts with 4 seeds in each pit', () => {
    const g = createGame()
    expect(g.pits.every((n) => n === 4)).toBe(true)
    expect(legalMoves(g)).toEqual([0, 1, 2, 3, 4, 5])
  })

  it('sows and switches turn', () => {
    const g = sow(createGame(), 0)
    expect(g.pits[0]).toBe(0)
    expect(g.current).toBe(1)
  })
})
