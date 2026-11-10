import { createServerFn } from '@tanstack/react-start'
import { generateDailySeed, verifyRun, type Move } from '@playnaija/rules-cards'

type Entry = { name: string; score: number; at: string; fingerprint: string }

const board: { seed: string; entries: Entry[] } = {
  seed: generateDailySeed(),
  entries: [],
}

function fingerprint(moves: Move[]) {
  return moves.map((m) => (m.type === 'play' ? `p:${m.cardId}` : `d:${m.count ?? 1}`)).join('|')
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
    if (!data.moves?.length) return { ok: false as const, reason: 'empty moves' }
    const result = verifyRun(seed, data.moves, data.playerIds)
    if (!result.ok) return { ok: false as const, reason: result.reason ?? 'invalid' }

    const fp = fingerprint(data.moves)
    const name = data.name.slice(0, 24) || 'Anon'
    const existing = board.entries.find((e) => e.name === name)
    if (existing) {
      if (result.score > existing.score) {
        existing.score = result.score
        existing.at = new Date().toISOString()
        existing.fingerprint = fp
      }
      return { ok: true as const, score: result.score, seed, updated: true as const }
    }

    board.seed = seed
    board.entries.push({
      name,
      score: result.score,
      at: new Date().toISOString(),
      fingerprint: fp,
    })
    return { ok: true as const, score: result.score, seed, updated: false as const }
  })
