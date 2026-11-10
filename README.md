# PlayNaija

Nigerian multiplayer game hub. Lagos After Dark design. TanStack Start + **PartyServer (Cloudflare)** + Supabase. pnpm + Turborepo.

> Parent folder on Jesse's Mac: `~/Desktop/Dev/PlayNaija` (**not** a git root).  
> Git repository: `~/Desktop/Dev/PlayNaija/playnaija`  
> Remote (SSH only): `git@github.com:jessejuwe/playnaija.git`

Realtime is **PartyServer** on Cloudflare Workers / Durable Objects — **not** hosted PartyKit (`*.partykit.dev`).

## Quick start (local)

```bash
cd ~/Desktop/Dev/PlayNaija/playnaija
pnpm install
cp .env.example .env   # fill when ready; app boots without secrets
pnpm dev               # http://localhost:3000
pnpm dev:party         # PartyServer via wrangler → :1999 (optional)
```

## Env checklist

| Var | Used for |
|---|---|
| `VITE_SUPABASE_URL` | Supabase project URL |
| `VITE_SUPABASE_KEY` | Browser anon/publishable key |
| `VITE_PARTY_HOST` | PartyServer host (`127.0.0.1:1999` or `*.workers.dev`) |
| `VITE_APP_URL` | Canonical site URL |
| `DAILY_VERIFY_SECRET` | Daily verify (server) |
| `VITE_PAYSTACK_PUBLIC_KEY` | Paystack **public** key (`pk_test_…` or `pk_live_…`) — browser-safe |
| `PAYSTACK_SECRET_KEY` | Paystack **secret** (`sk_test_…` / `sk_live_…`) — **server only**, never `VITE_` |

Shop: set **both** on Vercel for real checkout (initialize + verify). If either is missing, Shop shows “coming soon” — no mock purchases and no secret leak in the UI.

Optional: `SUPABASE_SERVICE_ROLE_KEY` (server-only). Legacy fallback: `VITE_SUPABASE_ANON_KEY`, `VITE_PARTYKIT_HOST`.

## Deploy on Vercel (TanStack Start / Nitro — not static)

Nitro Build Output API (`.vercel/output`). Do **not** set Output Directory to `public`.

1. Import `jessejuwe/playnaija`.
2. **Framework Preset:** Other. **Root Directory:** empty. **Output Directory:** empty.
3. Install/Build: use `vercel.json` (`pnpm install` / `pnpm --filter @playnaija/web build` + copy `.vercel`).
4. Set `VITE_PARTY_HOST` to your Cloudflare worker host when LIVE rooms should hit prod.

## Cloudflare PartyServer

See `party/README.md`:

```bash
pnpm --filter @playnaija/party exec wrangler login
pnpm --filter @playnaija/party deploy
```

## Scripts

- `pnpm dev` — web
- `pnpm dev:party` — PartyServer (`wrangler dev`)
- `pnpm test` / `pnpm typecheck` / `pnpm build`
