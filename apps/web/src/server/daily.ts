import { createServerFn } from '@tanstack/react-start'
import {
  dailyBoss,
  generateDailySeed,
  scoreWithCharms,
  verifyRun,
  type CharmId,
  type Move,
} from '@playnaija/rules-cards'

type Entry = {
  name: string
  score: number
  at: string
  fingerprint: string
  charms: CharmId[]
}

const board: { seed: string; entries: Entry[] } = {
  seed: generateDailySeed(),
  entries: [],
}

function fingerprint(moves: Move[], charms: CharmId[]) {
  return `${charms.join(',')}|` + moves.map((m) => (m.type === 'play' ? `p:${m.cardId}` : `d:${m.count ?? 1}`)).join('|')
}

export const getDailyBoard = createServerFn({ method: 'GET' }).handler(async () => {
  const seed = generateDailySeed()
  if (board.seed !== seed) {
    board.seed = seed
    board.entries = []
  }
  const boss = dailyBoss(seed)
  return {
    seed: board.seed,
    boss,
    leaderboard: [...board.entries].sort((a, b) => b.score - a.score).slice(0, 20),
  }
})

export const submitDailyRun = createServerFn({ method: 'POST' })
  .validator(
    (data: {
      name: string
      moves: Move[]
      playerIds: string[]
      charms: CharmId[]
      handScores: number[]
    }) => data,
  )
  .handler(async ({ data }) => {
    const seed = generateDailySeed()
    if (!data.moves?.length && !data.handScores?.length) {
      return { ok: false as const, reason: 'empty run' }
    }
    // Verify last hand moves when provided; aggregate handScores with charms
    if (data.moves.length) {
      const result = verifyRun(seed, data.moves, data.playerIds)
      if (!result.ok) return { ok: false as const, reason: result.reason ?? 'invalid' }
    }
    const base = data.handScores.reduce((a, b) => a + b, 0)
    const score = scoreWithCharms(base, data.charms ?? [])
    const fp = fingerprint(data.moves, data.charms ?? [])
    const name = data.name.slice(0, 24) || 'Anon'
    const existing = board.entries.find((e) => e.name === name)
    if (existing) {
      if (score > existing.score) {
        existing.score = score
        existing.at = new Date().toISOString()
        existing.fingerprint = fp
        existing.charms = data.charms
      }
      return { ok: true as const, score, seed, updated: true as const }
    }
    board.seed = seed
    board.entries.push({
      name,
      score,
      at: new Date().toISOString(),
      fingerprint: fp,
      charms: data.charms,
    })
    return { ok: true as const, score, seed, updated: false as const }
  })
