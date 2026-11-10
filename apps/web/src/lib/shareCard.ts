/** Build a shareable daily/quick result blurb for WhatsApp. */
export function rankedShareText(opts: {
  mode: string
  score: number
  seed?: string
  title?: string
  origin?: string
}) {
  const title = opts.title ? ` · ${opts.title}` : ''
  const seed = opts.seed ? ` (seed ${opts.seed})` : ''
  const link = opts.origin ? `\n${opts.origin}` : ''
  return `PlayNaija ${opts.mode}${title}: ${opts.score}${seed} — beat that!${link}`
}
