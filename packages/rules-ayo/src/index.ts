export type AyoState = {
  pits: number[] // 12 pits: 0-5 south (P0), 6-11 north (P1)
  stores: [number, number]
  current: 0 | 1
  winner: 0 | 1 | null
}

export function createGame(): AyoState {
  return {
    pits: Array(12).fill(4),
    stores: [0, 0],
    current: 0,
    winner: null,
  }
}

export function legalMoves(state: AyoState): number[] {
  const start = state.current === 0 ? 0 : 6
  const moves: number[] = []
  for (let i = start; i < start + 6; i++) {
    if (state.pits[i] > 0) moves.push(i)
  }
  return moves
}

export function sow(state: AyoState, pit: number): AyoState {
  const next: AyoState = {
    pits: [...state.pits],
    stores: [...state.stores] as [number, number],
    current: state.current,
    winner: state.winner,
  }
  if (!legalMoves(state).includes(pit)) throw new Error('Illegal pit')

  let seeds = next.pits[pit]
  next.pits[pit] = 0
  let i = pit
  while (seeds > 0) {
    i = (i + 1) % 12
    next.pits[i] += 1
    seeds -= 1
  }

  // Capture: last seed in opponent side and pit has 2 or 3
  const opponentStart = state.current === 0 ? 6 : 0
  const opponentEnd = opponentStart + 5
  if (i >= opponentStart && i <= opponentEnd && (next.pits[i] === 2 || next.pits[i] === 3)) {
    let captureIdx = i
    while (
      captureIdx >= opponentStart &&
      captureIdx <= opponentEnd &&
      (next.pits[captureIdx] === 2 || next.pits[captureIdx] === 3)
    ) {
      next.stores[state.current] += next.pits[captureIdx]
      next.pits[captureIdx] = 0
      captureIdx -= 1
    }
  }

  next.current = state.current === 0 ? 1 : 0

  const p0Empty = next.pits.slice(0, 6).every((n) => n === 0)
  const p1Empty = next.pits.slice(6).every((n) => n === 0)
  if (p0Empty || p1Empty) {
    next.stores[0] += next.pits.slice(0, 6).reduce((a, b) => a + b, 0)
    next.stores[1] += next.pits.slice(6).reduce((a, b) => a + b, 0)
    next.pits = Array(12).fill(0)
    next.winner = next.stores[0] === next.stores[1] ? null : next.stores[0] > next.stores[1] ? 0 : 1
  }

  return next
}
