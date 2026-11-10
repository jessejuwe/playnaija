# PlayNaija

Nigerian multiplayer game hub. Lagos After Dark design. TanStack Start + PartyKit + Supabase. pnpm + Turborepo.

> Parent folder on Jesse's Mac: `~/Desktop/Dev/PlayNaija` (**not** a git root).  
> Git repository: `~/Desktop/Dev/PlayNaija/playnaija`  
> Remote (SSH only): `git@github.com:jessejuwe/playnaija.git`

## Quick start (local)

```bash
cd ~/Desktop/Dev/PlayNaija/playnaija
pnpm install
cp .env.example .env   # fill when ready; app boots without secrets
pnpm dev               # http://localhost:3000 — brand shell on /
pnpm dev:party         # optional PartyKit on :1999
```

## Env checklist

Copy from `.env.example`:

| Var | Used for |
|---|---|
| `VITE_SUPABASE_URL` | Supabase project URL |
| `VITE_SUPABASE_KEY` | Browser anon/publishable key |
| `VITE_PARTYKIT_HOST` | e.g. `127.0.0.1:1999` or deployed host |
| `PARTYKIT_HOST` | PartyKit deploy / server |
| `VITE_APP_URL` | Canonical site URL |
| `DAILY_VERIFY_SECRET` | Daily score verify (later) |
| `VITE_PAYSTACK_PUBLIC_KEY` / `PAYSTACK_SECRET_KEY` | Shop (later; omit secret = mock) |

Optional (not required for M0): `SUPABASE_SERVICE_ROLE_KEY` — Dashboard → Project Settings → API → `service_role`, server-only, never ship to the client. Client code also accepts legacy `VITE_SUPABASE_ANON_KEY` as a fallback.

## Deploy on Vercel (TanStack Start / Nitro — not static)

This is a **Nitro Build Output API** deploy (`.vercel/output`), not a static Vite `public` folder. Do **not** set Output Directory to `public`.

1. Open [vercel.com/new](https://vercel.com/new) signed in as **Jesse** (or Project → Settings → General / Build).
2. **Import** / connect `jessejuwe/playnaija`.
3. Vercel UI settings:
   - **Framework Preset:** Other (or leave auto). Do **not** force Vite static.
   - **Root Directory:** empty / repo root (`.`) — keep monorepo root.
   - **Install Command:** leave empty to use `vercel.json` (`pnpm install`), or set the same.
   - **Build Command:** leave empty to use `vercel.json` (`pnpm --filter @playnaija/web build` + copy Nitro `.vercel` to repo root).
   - **Output Directory:** **leave empty / clear** — Nitro writes `.vercel/output` (functions + static). Never `public`.
4. Add env vars from the checklist when ready; redeploy.
5. Confirm `/` shows the PlayNaija brand shell.

## Scaffolding notes (M0)

- `apps/web` — TanStack Start brand shell, privacy/terms stubs, Lagos After Dark tokens
- `packages/ui` — tokens + basic components
- `packages/i18n` — `en` + `pcm` (plus yo/ig/ha stubs)
- `party/` — PartyKit room scaffold
- `apps/web/src/lib/supabase.ts` / `party.ts` — client helpers
- `supabase/migrations/` — initial SQL
- `.cursor/rules` — product + stack rules

Later milestone files may already exist in-tree; M0 only guarantees the brand shell boots and the repo is pushable.

## Scripts

- `pnpm dev` — web
- `pnpm dev:party` — PartyKit
- `pnpm test` / `pnpm typecheck` / `pnpm build`
