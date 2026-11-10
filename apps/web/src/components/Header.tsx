import { Link } from '@tanstack/react-router'
import { BrandMark } from '@playnaija/ui'
import { useI18n } from '#/lib/i18n'
import { isSoundEnabled, setSoundEnabled } from '#/lib/sound'
import { useState } from 'react'
import { HowToSheet } from '#/components/HowToSheet'

export default function Header() {
  const { m, locale, setLocale, locales } = useI18n()
  const [sound, setSound] = useState(() => isSoundEnabled())
  const [howto, setHowto] = useState(false)

  return (
    <header className="pn-nav pn-grain">
      <Link to="/" aria-label="PlayNaija home">
        <BrandMark size="sm" />
      </Link>
      <nav className="pn-nav-links" aria-label="Primary">
        <Link to="/hub">{m.home.hub}</Link>
        <Link to="/lobby">{m.lobby.title}</Link>
        <Link to="/shop">{m.shop.title}</Link>
        <button
          type="button"
          className="pn-btn pn-btn-ghost"
          style={{ padding: '0.35rem 0.55rem', fontSize: 12 }}
          onClick={() => setHowto(true)}
        >
          ?
        </button>
      </nav>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        <label className="pn-label" htmlFor="locale">
          Lang
        </label>
        <select
          id="locale"
          value={locale}
          onChange={(e) => setLocale(e.target.value as typeof locale)}
          style={{ background: 'var(--pn-ink)', color: 'var(--pn-aso-oke-cream)', borderRadius: 8 }}
        >
          {locales.map((l) => (
            <option key={l} value={l}>
              {l}
            </option>
          ))}
        </select>
        <button
          type="button"
          className="pn-btn pn-btn-ghost"
          style={{ padding: '0.4rem 0.6rem', fontSize: 12 }}
          aria-pressed={sound}
          onClick={() => {
            const next = !sound
            setSound(next)
            setSoundEnabled(next)
          }}
        >
          {sound ? 'Sound on' : 'Sound off'}
        </button>
      </div>
      <HowToSheet open={howto} mode="howto" onClose={() => setHowto(false)} />
    </header>
  )
}
