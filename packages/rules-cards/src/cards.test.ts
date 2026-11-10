import { describe, expect, it } from 'vitest'
import {
  botChoose,
  createGame,
  drawCard,
  generateDailySeed,
  legalMoves,
  playCard,
  verifyRun,
} from './index'

describe('rules-cards', () => {
  it('deals a seeded game deterministically', () => {
    const a = createGame(
      [
        { id: 'p1', name: 'A' },
        { id: 'p2', name: 'B', isBot: true },
      ],
      'seed-1',
    )
    const b = createGame(
      [
        { id: 'p1', name: 'A' },
        { id: 'p2', name: 'B', isBot: true },
      ],
      'seed-1',
    )
    expect(a.players[0].hand.map((c) => c.id)).toEqual(b.players[0].hand.map((c) => c.id))
    expect(a.discard[0].id).toBe(b.discard[0].id)
  })

  it('plays a legal card or draws', () => {
    let state = createGame(
      [
        { id: 'p1', name: 'A' },
        { id: 'bot', name: 'Bot', isBot: true },
      ],
      'seed-play',
    )
    const legal = legalMoves(state, 'p1')
    if (legal.length) {
      state = playCard(state, 'p1', legal[0].id, legal[0].special === 'wild20' ? 'star' : undefined)
      expect(state.currentPlayer).toBe(1)
    } else {
      state = drawCard(state, 'p1')
      expect(state.players[0].hand.length).toBeGreaterThan(5)
    }
  })

  it('bot chooses a move', () => {
    const state = createGame(
      [
        { id: 'p1', name: 'A' },
        { id: 'bot', name: 'Bot', isBot: true },
      ],
      'seed-bot',
    )
    const move = botChoose(state, 'p1')
    expect(['play', 'draw']).toContain(move.type)
  })

  it('verifies a short run', () => {
    const seed = 'seed-verify'
    let state = createGame(
      [
        { id: 'p1', name: 'A' },
        { id: 'bot', name: 'Bot', isBot: true },
      ],
      seed,
    )
    const move = botChoose(state, 'p1')
    if (move.type === 'play') state = playCard(state, move.playerId, move.cardId, move.chosenShape)
    else state = drawCard(state, move.playerId)
    const result = verifyRun(seed, state.moveLog, ['p1', 'bot'])
    expect(result.ok).toBe(true)
  })

  it('generates Lagos daily seed', () => {
    expect(generateDailySeed(new Date('2026-11-10T12:00:00Z'))).toMatch(/^pn-daily-\d{4}-\d{2}-\d{2}$/)
  })
})
