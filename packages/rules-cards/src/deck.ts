import type { Card, Shape } from './types'

const SHAPES: Shape[] = ['circle', 'triangle', 'cross', 'square', 'star']
const NUMBERS = [1, 2, 3, 4, 5, 7, 8, 10, 11, 12, 13, 14]

export function createDeck(): Card[] {
  const cards: Card[] = []
  let n = 0
  for (const shape of SHAPES) {
    for (const number of NUMBERS) {
      let special: Card['special']
      if (number === 1) special = 'hold'
      if (number === 2) special = 'pick2'
      if (number === 8) special = 'suspension'
      if (number === 14) special = 'market'
      cards.push({ id: `c${n++}`, shape, number, special })
    }
  }
  // Wild 20s
  for (let i = 0; i < 5; i++) {
    cards.push({ id: `w${i}`, shape: 'wild', number: 20, special: 'wild20' })
  }
  return cards
}

/** Mulberry32 seeded PRNG */
export function mulberry32(seed: number) {
  return function rand() {
    let t = (seed += 0x6d2b79f5)
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function hashSeed(seed: string): number {
  let h = 2166136261
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

export function shuffle<T>(items: T[], seed: string): T[] {
  const arr = [...items]
  const rand = mulberry32(hashSeed(seed))
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

/** Lagos timezone daily seed YYYY-MM-DD */
export function generateDailySeed(date = new Date()): string {
  const fmt = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Africa/Lagos',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  })
  const day = fmt.format(date)
  return `pn-daily-${day}`
}
