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

## Deploy on Vercel (manual — CLI not required)

1. Open [vercel.com/new](https://vercel.com/new) signed in as **Jesse**.
2. **Import** GitHub repo `jessejuwe/playnaija` (SSH remote already set; connect the GitHub app to this repo if prompted).
3. Settings:
   - **Root Directory:** leave repo root (monorepo root).
   - **Install Command:** `pnpm install`
   - **Build Command:** `pnpm --filter @playnaija/web build`
   - **Output:** follow TanStack Start / Nitro defaults (or set Framework Preset to Other and use `apps/web` if the dashboard asks for an app directory — prefer root + filter command above).
4. Add env vars from the checklist (at least `VITE_APP_URL` once you have a domain; Supabase/PartyKit when provisioned).
5. Deploy. Confirm `/` shows the PlayNaija brand shell.

`vercel` CLI was not available on this Mac at M0 push time — link the project from the dashboard when ready.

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
