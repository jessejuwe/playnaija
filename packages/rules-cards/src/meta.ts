/** Original PlayNaija charms & bosses — not General Market IP. */

export type CharmId =
  | 'pepper-streak'
  | 'mama-put'
  | 'danfo-jump'
  | 'nepa-blink'
  | 'aso-oke'
  | 'night-pass'

export type BossId = 'light-bill' | 'okada-toll' | 'border-check'

export type Charm = {
  id: CharmId
  name: string
  blurb: string
}

export type Boss = {
  id: BossId
  name: string
  blurb: string
}

export const CHARMS: Charm[] = [
  { id: 'pepper-streak', name: 'Pepper Streak', blurb: 'Stars bank triple this run' },
  { id: 'mama-put', name: 'Mama Put Portion', blurb: 'Your Pick Two becomes Pick Three' },
  { id: 'danfo-jump', name: 'Danfo Jump', blurb: 'Hold On / Suspension +12 score' },
  { id: 'nepa-blink', name: 'NEPA Blink', blurb: 'Wild 20 scores double' },
  { id: 'aso-oke', name: 'Aso-oke Edge', blurb: 'Cards 1–5 score +5 each' },
  { id: 'night-pass', name: 'Night Pass Slip', blurb: 'Start next hand with one fewer card' },
]

export const BOSSES: Boss[] = [
  { id: 'light-bill', name: 'Light Bill', blurb: 'Every 4th turn opens with Pick Two on you' },
  { id: 'okada-toll', name: 'Okada Toll', blurb: 'Playing a star costs one from market' },
  { id: 'border-check', name: 'Border Check', blurb: 'Wild 20s locked until 3 other cards played' },
]

export function dailyBoss(seed: string): Boss {
  let h = 0
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0
  return BOSSES[h % BOSSES.length]!
}

export function charmChoices(seed: string, handIndex: number): Charm[] {
  let h = handIndex * 997
  for (let i = 0; i < seed.length; i++) h = (h * 33 + seed.charCodeAt(i)) >>> 0
  const shuffled = [...CHARMS]
  for (let i = shuffled.length - 1; i > 0; i--) {
    h = (h * 1103515245 + 12345) >>> 0
    const j = h % (i + 1)
    ;[shuffled[i], shuffled[j]] = [shuffled[j]!, shuffled[i]!]
  }
  return shuffled.slice(0, 3)
}

export function scoreWithCharms(
  base: number,
  charms: CharmId[],
  extras?: { specialBonus?: number },
): number {
  let score = base + (extras?.specialBonus ?? 0)
  if (charms.includes('pepper-streak')) score = Math.round(score * 1.15)
  if (charms.includes('aso-oke')) score += 8
  if (charms.includes('nepa-blink')) score += 5
  if (charms.includes('danfo-jump')) score += 6
  return score
}
