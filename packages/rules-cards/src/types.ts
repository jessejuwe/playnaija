export type Shape = 'circle' | 'triangle' | 'cross' | 'square' | 'star'

export type Card = {
  id: string
  shape: Shape | 'wild'
  number: number
  special?: 'hold' | 'suspension' | 'pick2' | 'market' | 'wild20'
}

export type Player = {
  id: string
  name: string
  hand: Card[]
  isBot: boolean
}

export type Effect =
  | { type: 'none' }
  | { type: 'skip' }
  | { type: 'hold' }
  | { type: 'pick'; count: number }
  | { type: 'market' }
  | { type: 'wild'; chosenShape: Shape }

export type GameState = {
  players: Player[]
  deck: Card[]
  discard: Card[]
  currentPlayer: number
  pendingPick: number
  holdActive: boolean
  requiredShape: Shape | null
  winnerId: string | null
  seed: string
  moveLog: Move[]
}

export type Move =
  | { type: 'play'; playerId: string; cardId: string; chosenShape?: Shape }
  | { type: 'draw'; playerId: string; count?: number }

export type VerifyResult = {
  ok: boolean
  score: number
  reason?: string
}
