export function Mascot({ mood }: { mood: 'idle' | 'win' | 'lose' | 'hype' }) {
  const face =
    mood === 'win' ? '⌐■-■' : mood === 'lose' ? 'ಠ_ಠ' : mood === 'hype' ? '✧✧' : '•ᴗ•'
  const label =
    mood === 'win' ? 'Win face' : mood === 'lose' ? 'Lose face' : mood === 'hype' ? 'Hype' : 'Mascot'
  return (
    <div
      aria-label={label}
      className={mood === 'hype' ? 'pn-shake' : undefined}
      style={{
        fontFamily: 'var(--font-mono)',
        fontSize: mood === 'idle' ? 18 : 28,
        color: mood === 'win' ? 'var(--pn-naija-green)' : mood === 'lose' ? 'var(--pn-pepper-red)' : 'var(--pn-gold)',
        textShadow: '2px 2px 0 var(--pn-ink)',
        letterSpacing: 2,
      }}
    >
      ({face})
    </div>
  )
}
