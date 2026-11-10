import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/privacy')({
  component: () => (
    <article style={{ display: 'grid', gap: '0.75rem', maxWidth: 720 }}>
      <h1 className="pn-title">Privacy Policy</h1>
      <p className="pn-muted">Last updated: 10 Nov 2026. English only for legal pages.</p>
      <p>
        PlayNaija stores account and gameplay data via Supabase (auth, profiles, daily runs, shop
        orders). We use device storage for locale, sound, and anonymous session ids. We do not sell
        personal data. Contact support via the project GitHub for deletion requests.
      </p>
      <p>Payments are processed by Paystack; we store payment references, not full card numbers.</p>
    </article>
  ),
})
