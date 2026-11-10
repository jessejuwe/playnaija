# PlayNaija PartyServer (Cloudflare)

Realtime rooms via **PartyServer** + Durable Objects — **not** hosted PartyKit (`*.partykit.dev`).

## Local

```bash
cd ~/Desktop/Dev/PlayNaija/playnaija
pnpm --filter @playnaija/party dev
# → http://127.0.0.1:1999  (WebSocket /parties/main/:room)
```

Set web env:

```
VITE_PARTY_HOST=127.0.0.1:1999
```

Without a running worker, LIVE falls back to local bots.

## Deploy (Jesse's Cloudflare account)

```bash
pnpm --filter @playnaija/party exec wrangler login
pnpm --filter @playnaija/party deploy
```

Then set on Vercel:

```
VITE_PARTY_HOST=<your-worker>.<subdomain>.workers.dev
```

`wrangler.jsonc` binds Durable Object class `PlayNaijaRoom` as `Main` (party name `main`).
