# Free hosting — TrustGate

TrustGate is a static site (`public/`). No build step, no API keys, no
server required in production. The site must stay public and free through
judging (ends 18 Jan 2027).

## Option A — GitHub Pages (recommended, zero extra accounts)
1. Repo Settings → Pages → Source: Deploy from a branch.
2. Branch: `main`, folder: `/ (root)` — then the site is at
   `https://olori24.github.io/trustgate/public/`
   (or move `public/*` to root later for a cleaner URL; keep
   `agent-manifest.json` reachable either way).
3. Verify: open the URL, load the risky sample, Run, confirm scoring works
   and `agent-manifest.json` / `agent-network.json` load without 404s.

## Option B — Render Static (free, no card)
1. Render dashboard → New → Static Site → connect `Olori24/trustgate`.
2. `render.yaml` in the repo root is picked up automatically
   (publish `./public`, CORS `*` header).
3. Verify the assigned `*.onrender.com` URL the same way.

## Option C — Netlify (free)
1. Netlify → Add new site → Import `Olori24/trustgate`.
2. `netlify.toml` sets publish `public` and CORS `*`.
3. Verify the assigned URL the same way.

## Local check before any deploy
```bash
npm test        # 10/10
npm start       # http://localhost:4174
```

No spend is required on any option. Do not add paid plans, custom domains
or analytics. Keep the chosen URL live and unchanged after Devpost
submission.
