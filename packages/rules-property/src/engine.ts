import { BOARDS, CHANCE_CARDS, type BoardId, type Tile } from './boards'

export type PlayerState = {
  id: string
  name: string
  cash: number
  position: number
  inPanti: boolean
  pantiTurns: number
  isBot: boolean
}

export type Ownership = Record<string, { ownerId: string; houses: number }>

export type PropertyGame = {
  boardId: BoardId
  tiles: Tile[]
  players: PlayerState[]
  current: number
  ownership: Ownership
  lastRoll: [number, number] | null
  log: string[]
  winnerId: string | null
}

export function createGame(
  boardId: BoardId,
  players: { id: string; name: string; isBot?: boolean }[],
): PropertyGame {
  return {
    boardId,
    tiles: BOARDS[boardId],
    players: players.map((p) => ({
      id: p.id,
      name: p.name,
      cash: 1500,
      position: 0,
      inPanti: false,
      pantiTurns: 0,
      isBot: !!p.isBot,
    })),
    current: 0,
    ownership: {},
    lastRoll: null,
    log: [`Estate Run (${boardId}) tip-off`],
    winnerId: null,
  }
}

function advanceTurn(game: PropertyGame) {
  game.current = (game.current + 1) % game.players.length
}

export function rollDice(game: PropertyGame): PropertyGame {
  const next = structuredClone(game) as PropertyGame
  const me = next.players[next.current]
  if (next.winnerId) return next

  if (me.inPanti) {
    me.pantiTurns += 1
    const a = 1 + Math.floor(Math.random() * 6)
    const b = 1 + Math.floor(Math.random() * 6)
    next.lastRoll = [a, b]
    if (a === b || me.pantiTurns >= 3) {
      me.inPanti = false
      me.pantiTurns = 0
      next.log.push(`${me.name} left Panti`)
    } else {
      next.log.push(`${me.name} still for Panti`)
      advanceTurn(next)
      return next
    }
  }

  const d1 = 1 + Math.floor(Math.random() * 6)
  const d2 = 1 + Math.floor(Math.random() * 6)
  next.lastRoll = [d1, d2]
  const from = me.position
  me.position = (me.position + d1 + d2) % next.tiles.length
  if (me.position < from) {
    me.cash += 200
    next.log.push(`${me.name} passed CMS — ₦200`)
  }
  return resolveTile(next)
}

function resolveTile(game: PropertyGame): PropertyGame {
  const me = game.players[game.current]
  const tile = game.tiles[me.position]
  game.log.push(`${me.name} landed on ${tile.name}`)

  if (tile.kind === 'panti') {
    me.inPanti = true
    me.pantiTurns = 0
    me.position = game.tiles.findIndex((t) => t.kind === 'visit')
    game.log.push(`${me.name} dey for Panti`)
    advanceTurn(game)
    return game
  }

  if (tile.kind === 'tax' && tile.price) {
    me.cash -= tile.price
    game.log.push(`${me.name} paid ₦${tile.price}`)
  }

  if (tile.kind === 'chance') {
    const card = CHANCE_CARDS[Math.floor(Math.random() * CHANCE_CARDS.length)]
    game.log.push(`Chance: ${card.text}`)
    if (card.effect === 'goto-go') {
      me.position = 0
      me.cash += 200
    } else if (card.effect === 'pay' && card.amount) me.cash -= card.amount
    else if (card.effect === 'collect' && card.amount) me.cash += card.amount
    else if (card.effect === 'goto-panti') {
      me.inPanti = true
      me.position = game.tiles.findIndex((t) => t.kind === 'visit')
    }
  }

  if ((tile.kind === 'plot' || tile.kind === 'transit' || tile.kind === 'utility') && game.ownership[tile.id]) {
    const own = game.ownership[tile.id]
    if (own.ownerId !== me.id) {
      const rent = tile.rent?.[own.houses] ?? 25
      me.cash -= rent
      const owner = game.players.find((p) => p.id === own.ownerId)
      if (owner) owner.cash += rent
      game.log.push(`${me.name} paid ₦${rent} rent`)
    }
  }

  checkBankrupt(game)
  return game
}

export function buyPlot(game: PropertyGame): PropertyGame {
  const next = structuredClone(game) as PropertyGame
  const me = next.players[next.current]
  const tile = next.tiles[me.position]
  if (!tile.price || next.ownership[tile.id]) throw new Error('Cannot buy')
  if (me.cash < tile.price) throw new Error('Broke')
  me.cash -= tile.price
  next.ownership[tile.id] = { ownerId: me.id, houses: 0 }
  next.log.push(`${me.name} bought ${tile.name}`)
  return next
}

export function endTurn(game: PropertyGame): PropertyGame {
  const next = structuredClone(game) as PropertyGame
  advanceTurn(next)
  return next
}

function checkBankrupt(game: PropertyGame) {
  for (const p of game.players) {
    if (p.cash < 0) {
      const others = game.players.filter((x) => x.id !== p.id && x.cash >= 0)
      game.winnerId = others.sort((a, b) => b.cash - a.cash)[0]?.id ?? null
      game.log.push(`${p.name} bust — Estate Run over`)
    }
  }
}

export function canBuy(game: PropertyGame): boolean {
  const me = game.players[game.current]
  const tile = game.tiles[me.position]
  return !!tile.price && !game.ownership[tile.id] && me.cash >= tile.price
}
