import { describe, expect, it } from 'vitest'
import { buyPlot, canBuy, createGame, endTurn, rollDice } from './index'

describe('rules-property', () => {
  it('creates Lagos / Abuja / PH boards', () => {
    const lagos = createGame('lagos', [
      { id: 'a', name: 'A' },
      { id: 'b', name: 'B', isBot: true },
    ])
    const abuja = createGame('abuja', [
      { id: 'a', name: 'A' },
      { id: 'b', name: 'B' },
    ])
    const ph = createGame('ph', [
      { id: 'a', name: 'A' },
      { id: 'b', name: 'B' },
    ])
    expect(lagos.tiles[0].name).toContain('CMS')
    expect(abuja.tiles[0].name).toContain('Eagle')
    expect(ph.tiles[0].name).toContain('Mile')
    expect(lagos.tiles.some((t) => t.kind === 'panti')).toBe(true)
  })

  it('rolls and can buy/end turn', () => {
    let game = createGame('lagos', [
      { id: 'a', name: 'A' },
      { id: 'b', name: 'Bot', isBot: true },
    ])
    game = rollDice(game)
    expect(game.lastRoll).toHaveLength(2)
    if (canBuy(game)) {
      game = buyPlot(game)
      expect(Object.keys(game.ownership).length).toBe(1)
    }
    game = endTurn(game)
    expect(game.current).toBe(1)
  })
})
