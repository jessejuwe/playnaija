export function BrandMark({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const fontSize = size === 'lg' ? 48 : size === 'sm' ? 20 : 28
  return (
    <div
      style={{
        fontFamily: 'var(--font-display)',
        fontWeight: 800,
        fontSize,
        lineHeight: 1,
        color: 'var(--pn-aso-oke-cream)',
        textShadow: '3px 3px 0 var(--pn-ink)',
        letterSpacing: '-0.02em',
      }}
    >
      Play<span style={{ color: 'var(--pn-ankara-orange)' }}>Naija</span>
    </div>
  )
}
