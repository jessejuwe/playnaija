import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/privacy')({
  component: () => (
    <article style={{ display: 'grid', gap: '0.75rem', maxWidth: 720 }}>
      <h1 className="pn-title">Privacy Policy</h1>
      <p className="pn-muted">Last updated: 10 Nov 2026. English only for legal pages.</p>
      <h2 className="pn-title" style={{ fontSize: '1.25rem' }}>
        What we collect
      </h2>
      <p>
        PlayNaija may store account and gameplay data via Supabase (auth, profiles, daily runs, shop
        orders). Device storage holds locale, sound preference, lobby session, and anonymous ids.
      </p>
      <h2 className="pn-title" style={{ fontSize: '1.25rem' }}>
        What we do not do
      </h2>
      <p>
        We do not sell personal data. We do not run peer-to-peer staking. Sponsor analytics are
        totals-only when enabled.
      </p>
      <h2 className="pn-title" style={{ fontSize: '1.25rem' }}>
        Payments
      </h2>
      <p>Payments are processed by Paystack; we store payment references, not full card numbers.</p>
      <h2 className="pn-title" style={{ fontSize: '1.25rem' }}>
        Contact
      </h2>
      <p>
        Deletion or data requests: open an issue on the{' '}
        <a href="https://github.com/jessejuwe/playnaija" style={{ color: 'var(--pn-ankara-orange)' }}>
          PlayNaija GitHub
        </a>
        .
      </p>
    </article>
  ),
})
