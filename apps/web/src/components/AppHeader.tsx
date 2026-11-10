import { Link } from '@tanstack/react-router'
import { BrandMark } from '@playnaija/ui'
import { useState } from 'react'
import { HowToSheet } from '#/components/HowToSheet'
import { useI18n, localeLabel } from '#/lib/i18n'
import { isSoundEnabled, setSoundEnabled } from '#/lib/sound'

/** Single app chrome for `/`, `/hub`, play routes, and the rest. */
export default function AppHeader() {
  const { m, locale, setLocale, locales } = useI18n()
  const [sound, setSound] = useState(() => isSoundEnabled())
  const [howto, setHowto] = useState(false)

  return (
    <header className="pn-nav pn-grain">
      <Link to="/" className="pn-nav-brand" aria-label="PlayNaija home" preload="intent">
        <BrandMark size="sm" />
      </Link>
      <nav className="pn-nav-links" aria-label="Primary">
        <Link to="/" preload="intent" activeOptions={{ exact: true }}>
          Home
        </Link>
        <Link to="/hub" preload="intent">
          {m.home.hub}
        </Link>
        <Link to="/lobby" search={{ code: undefined }} preload="intent">
          {m.lobby.title}
        </Link>
        <Link to="/shop" search={{ verify: undefined }} preload="intent">
          {m.shop.title}
        </Link>
        <button
          type="button"
          className="pn-nav-icon"
          aria-label={m.coach.openHowTo}
          onClick={() => setHowto(true)}
        >
          ?
        </button>
      </nav>
      <div className="pn-nav-tools">
        <label className="pn-label" htmlFor="pn-locale">
          Lang
        </label>
        <select
          id="pn-locale"
          className="pn-nav-select"
          value={locale}
          onChange={(e) => setLocale(e.target.value as typeof locale)}
        >
          {locales.map((l) => (
            <option key={l} value={l}>
              {localeLabel(l)}
            </option>
          ))}
        </select>
        <button
          type="button"
          className="pn-nav-icon"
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
