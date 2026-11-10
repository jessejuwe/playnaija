import { createDeck, shuffle } from './deck'
import type { Card, GameState, Move, Player, Shape, VerifyResult } from './types'

function top(state: GameState): Card {
  return state.discard[state.discard.length - 1]
}

export function createGame(
  players: { id: string; name: string; isBot?: boolean }[],
  seed: string,
  handSize = 5,
): GameState {
  if (players.length < 2 || players.length > 4) {
    throw new Error('Need 2–4 players')
  }
  let deck = shuffle(createDeck(), seed)
  const dealt: Player[] = players.map((p) => ({
    id: p.id,
    name: p.name,
    isBot: !!p.isBot,
    hand: [],
  }))
  for (let i = 0; i < handSize; i++) {
    for (const pl of dealt) {
      const c = deck.shift()
      if (c) pl.hand.push(c)
    }
  }
  const starter = deck.shift()!
  // Don't start on wild — reshuffle wilds into deck
  let discard = [starter]
  while (discard[0].shape === 'wild' && deck.length) {
    deck.push(discard.pop()!)
    deck = shuffle(deck, seed + ':re')
    discard = [deck.shift()!]
  }

  return {
    players: dealt,
    deck,
    discard,
    currentPlayer: 0,
    pendingPick: 0,
    holdActive: false,
    requiredShape: null,
    winnerId: null,
    seed,
    moveLog: [],
  }
}

export function canPlay(card: Card, state: GameState): boolean {
  const t = top(state)
  if (state.pendingPick > 0) {
    return card.special === 'pick2' || card.special === 'wild20'
  }
  if (state.holdActive) {
    return card.special === 'hold' || card.special === 'wild20'
  }
  if (card.special === 'wild20') return true
  if (state.requiredShape) return card.shape === state.requiredShape || card.number === t.number
  return card.shape === t.shape || card.number === t.number || card.shape === 'wild'
}

export function legalMoves(state: GameState, playerId: string): Card[] {
  const player = state.players.find((p) => p.id === playerId)
  if (!player || state.players[state.currentPlayer]?.id !== playerId) return []
  return player.hand.filter((c) => canPlay(c, state))
}

function advance(state: GameState, skip = 0) {
  const n = state.players.length
  state.currentPlayer = (state.currentPlayer + 1 + skip) % n
}

export function playCard(
  state: GameState,
  playerId: string,
  cardId: string,
  chosenShape?: Shape,
): GameState {
  const next = structuredClone(state) as GameState
  const player = next.players.find((p) => p.id === playerId)
  if (!player) throw new Error('Unknown player')
  if (next.players[next.currentPlayer].id !== playerId) throw new Error('Not your turn')
  const idx = player.hand.findIndex((c) => c.id === cardId)
  if (idx < 0) throw new Error('Card not in hand')
  const card = player.hand[idx]
  if (!canPlay(card, next)) throw new Error('Illegal play')

  player.hand.splice(idx, 1)
  next.discard.push(card)
  next.requiredShape = null
  next.moveLog.push({ type: 'play', playerId, cardId, chosenShape })

  if (card.special === 'pick2') {
    next.pendingPick += 2
    advance(next)
  } else if (card.special === 'suspension') {
    next.pendingPick = 0
    next.holdActive = false
    advance(next, 1)
  } else if (card.special === 'hold') {
    next.holdActive = true
    next.pendingPick = 0
    advance(next)
  } else if (card.special === 'market') {
    next.pendingPick = 0
    next.holdActive = false
    // Opponent draws until matching shape — simplified: draw 1 each other player
    for (const pl of next.players) {
      if (pl.id === playerId) continue
      const drawn = next.deck.shift()
      if (drawn) pl.hand.push(drawn)
    }
    advance(next)
  } else if (card.special === 'wild20') {
    next.pendingPick = 0
    next.holdActive = false
    next.requiredShape = chosenShape ?? 'circle'
    advance(next)
  } else {
    next.pendingPick = 0
    next.holdActive = false
    advance(next)
  }

  if (player.hand.length === 0) next.winnerId = playerId
  return next
}

export function drawCard(state: GameState, playerId: string, count?: number): GameState {
  const next = structuredClone(state) as GameState
  const player = next.players.find((p) => p.id === playerId)
  if (!player) throw new Error('Unknown player')
  if (next.players[next.currentPlayer].id !== playerId) throw new Error('Not your turn')

  const n = count ?? (next.pendingPick > 0 ? next.pendingPick : 1)
  for (let i = 0; i < n; i++) {
    if (!next.deck.length) {
      const topCard = next.discard.pop()
      next.deck = shuffle(next.discard, next.seed + `:reshuffle:${next.moveLog.length}`)
      next.discard = topCard ? [topCard] : []
    }
    const c = next.deck.shift()
    if (c) player.hand.push(c)
  }
  next.pendingPick = 0
  next.holdActive = false
  next.moveLog.push({ type: 'draw', playerId, count: n })
  advance(next)
  return next
}

export function handScore(hand: Card[]): number {
  return hand.reduce((sum, c) => sum + (c.shape === 'star' ? c.number * 2 : c.number), 0)
}

export function scoreRun(state: GameState, playerId: string): number {
  const me = state.players.find((p) => p.id === playerId)
  if (!me) return 0
  if (state.winnerId === playerId) {
    const others = state.players.filter((p) => p.id !== playerId)
    return others.reduce((s, p) => s + handScore(p.hand), 0) + 20
  }
  return Math.max(0, 50 - handScore(me.hand))
}

export function verifyRun(seed: string, moves: Move[], playerIds: string[]): VerifyResult {
  try {
    const players = playerIds.map((id, i) => ({
      id,
      name: `P${i}`,
      isBot: i > 0,
    }))
    let state = createGame(players, seed)
    for (const m of moves) {
      if (m.type === 'play') state = playCard(state, m.playerId, m.cardId, m.chosenShape)
      else state = drawCard(state, m.playerId, m.count)
    }
    return { ok: true, score: scoreRun(state, playerIds[0]) }
  } catch (e) {
    return { ok: false, score: 0, reason: e instanceof Error ? e.message : 'invalid' }
  }
}

export function botChoose(state: GameState, playerId: string): Move {
  const legal = legalMoves(state, playerId)
  if (!legal.length) return { type: 'draw', playerId }
  // Prefer specials then high cards
  const ranked = [...legal].sort((a, b) => {
    const score = (c: Card) => (c.special ? 100 : 0) + c.number
    return score(b) - score(a)
  })
  const card = ranked[0]
  return {
    type: 'play',
    playerId,
    cardId: card.id,
    chosenShape: card.special === 'wild20' ? 'circle' : undefined,
  }
}
