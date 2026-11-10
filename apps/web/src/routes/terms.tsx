import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/terms')({
  component: () => (
    <article style={{ display: 'grid', gap: '0.75rem', maxWidth: 720 }}>
      <h1 className="pn-title">Terms of Use</h1>
      <p className="pn-muted">Last updated: 10 Nov 2026. English only for legal pages.</p>
      <p>
        PlayNaija is a skill-based multiplayer game hub. Coins and cosmetics have no cash value for
        players. There is no betting or peer-to-peer staking. You must be 13+ to play and 18+ for
        purchases.
      </p>
      <p>
        Estate Run is an original property-trading game and is not affiliated with Monopoly™ or
        Hasbro. Game rules packages may change for balance; UI strings come from i18n catalogs.
      </p>
      <p>
        Soft-launch builds may use in-memory leaderboards and mock checkout. Production features
        (Supabase persistence, Paystack, PartyServer) activate when env vars are configured.
      </p>
      <p>
        By using PlayNaija you agree to play fair, not harass others, and not reverse-engineer for
        cheating daily verify.
      </p>
    </article>
  ),
})
