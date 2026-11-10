import { createServerFn } from '@tanstack/react-start'
import {
  generateDailySeed,
  verifyRun,
  type Move,
} from '@playnaija/rules-cards'

const board: { seed: string; entries: { name: string; score: number; at: string }[] } = {
  seed: generateDailySeed(),
  entries: [],
}

export const getDailyBoard = createServerFn({ method: 'GET' }).handler(async () => {
  const seed = generateDailySeed()
  if (board.seed !== seed) {
    board.seed = seed
    board.entries = []
  }
  return {
    seed: board.seed,
    leaderboard: [...board.entries].sort((a, b) => b.score - a.score).slice(0, 20),
  }
})

export const submitDailyRun = createServerFn({ method: 'POST' })
  .validator((data: { name: string; moves: Move[]; playerIds: string[] }) => data)
  .handler(async ({ data }) => {
    const seed = generateDailySeed()
    const result = verifyRun(seed, data.moves, data.playerIds)
    if (!result.ok) return { ok: false as const, reason: result.reason ?? 'invalid' }
    board.seed = seed
    board.entries.push({
      name: data.name.slice(0, 24) || 'Anon',
      score: result.score,
      at: new Date().toISOString(),
    })
    return { ok: true as const, score: result.score, seed }
  })
