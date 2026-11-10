import { Link } from '@tanstack/react-router'
import { useI18n } from '#/lib/i18n'

export default function Footer() {
  const { m } = useI18n()
  return (
    <footer className="pn-footer">
      <Link to="/privacy">{m.legal.privacy}</Link>
      <Link to="/terms">{m.legal.terms}</Link>
      <Link to="/perf">Perf</Link>
      <span>© {new Date().getFullYear()} PlayNaija</span>
    </footer>
  )
}
