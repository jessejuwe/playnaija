import { Link } from '@tanstack/react-router'
import { BrandMark } from '@playnaija/ui'
import { lazy, Suspense, useEffect, useId, useRef, useState } from 'react'
import { useI18n, localeLabel } from '#/lib/i18n'
import { isSoundEnabled, setSoundEnabled } from '#/lib/sound'

const HowToSheet = lazy(() =>
  import('#/components/HowToSheet').then((m) => ({ default: m.HowToSheet })),
)

/** Single app chrome — mobile slide-down drawer + desktop inline links. */
export default function AppHeader() {
  const { m, locale, setLocale, locales } = useI18n()
  const [sound, setSound] = useState(() => isSoundEnabled())
  const [howto, setHowto] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const menuId = useId()
  const menuBtnRef = useRef<HTMLButtonElement>(null)
  const drawerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!menuOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false)
        queueMicrotask(() => menuBtnRef.current?.focus())
      }
    }
    window.addEventListener('keydown', onKey)
    const first = drawerRef.current?.querySelector<HTMLElement>('a, button')
    first?.focus()
    return () => window.removeEventListener('keydown', onKey)
  }, [menuOpen])

  function closeMenu() {
    setMenuOpen(false)
    queueMicrotask(() => menuBtnRef.current?.focus())
  }

  function openHowTo() {
    setMenuOpen(false)
    setHowto(true)
  }

  function closeHowTo() {
    setHowto(false)
    queueMicrotask(() => menuBtnRef.current?.focus())
  }

  return (
    <header className={`pn-nav pn-grain ${menuOpen ? 'is-menu-open' : ''}`}>
      <div className="pn-nav-bar">
        <Link to="/" className="pn-nav-brand" aria-label="PlayNaija home" preload="intent">
          <BrandMark size="sm" />
        </Link>

        <nav className="pn-nav-links pn-nav-links-desktop" aria-label="Primary">
          <Link to="/" preload="intent" activeOptions={{ exact: true }}>
            Home
          </Link>
          <Link to="/hub" preload="intent">
            {m.home.hub}
          </Link>
          <Link to="/lobby" preload="intent">
            {m.lobby.title}
          </Link>
          <Link to="/shop" preload="intent">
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
          <label className="pn-label pn-nav-lang-label" htmlFor="pn-locale">
            Lang
          </label>
          <select
            id="pn-locale"
            className="pn-nav-select"
            value={locale}
            aria-label="Language"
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
            className="pn-nav-icon pn-nav-sound"
            aria-pressed={sound}
            aria-label={sound ? 'Sound on' : 'Sound off'}
            onClick={() => {
              const next = !sound
              setSound(next)
              setSoundEnabled(next)
            }}
          >
            <span className="pn-nav-sound-full">{sound ? 'Sound on' : 'Sound off'}</span>
            <span className="pn-nav-sound-short" aria-hidden>
              {sound ? 'On' : 'Off'}
            </span>
          </button>
          <button
            ref={menuBtnRef}
            type="button"
            className="pn-nav-burger"
            aria-expanded={menuOpen}
            aria-controls={menuId}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            onClick={() => setMenuOpen((o) => !o)}
          >
            <span className="pn-nav-burger-lines" aria-hidden>
              <span />
              <span />
              <span />
            </span>
          </button>
        </div>
      </div>

      {menuOpen && (
        <button
          type="button"
          className="pn-nav-scrim"
          aria-label="Close menu"
          tabIndex={-1}
          onClick={closeMenu}
        />
      )}

      <div
        id={menuId}
        ref={drawerRef}
        className={`pn-nav-drawer ${menuOpen ? 'is-open' : ''}`}
        role="navigation"
        aria-label="Mobile primary"
        aria-hidden={!menuOpen}
        inert={!menuOpen ? true : undefined}
      >
        <div className="pn-nav-drawer-inner">
          <Link to="/" preload="intent" activeOptions={{ exact: true }} onClick={closeMenu}>
            Home
          </Link>
          <Link to="/hub" preload="intent" onClick={closeMenu}>
            {m.home.hub}
          </Link>
          <Link to="/lobby" preload="intent" onClick={closeMenu}>
            {m.lobby.title}
          </Link>
          <Link to="/shop" preload="intent" onClick={closeMenu}>
            {m.shop.title}
          </Link>
          <button type="button" className="pn-nav-drawer-howto" onClick={openHowTo}>
            {m.coach.openHowTo}
          </button>
        </div>
      </div>

      {howto && (
        <Suspense fallback={null}>
          <HowToSheet open={howto} mode="howto" onClose={closeHowTo} />
        </Suspense>
      )}
    </header>
  )
}
