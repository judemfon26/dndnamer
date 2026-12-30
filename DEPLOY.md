# Deploy — dndnamer.com

Primary production route: **Cloudflare Pages** (`dndnamer.pages.dev`, custom domain `dndnamer.com`, Cloudflare DNS active — enables `_headers` CORS rules for `/api/v1/*`, `/embed.js`, and `/embed/widget/*`, plus Brotli & Always-Use-HTTPS).
Mirror / source-of-truth repo: **GitHub** (`origin/main` at `https://github.com/judemfon26/dndnamer`), which also triggers `.github/workflows/deploy.yml`.

Always deploy to BOTH on every release so Cloudflare Pages and GitHub stay 100% synced:

## Local build, verify, and deploy
```bash
node build.js
node scripts/quality-gate.js
node --check dist/g.js
git push origin main
npx wrangler pages deploy dist --project-name dndnamer
```

## Discord Interactions Worker (`dndnamer-discord`)
- Source generator: `node scripts/build-discord-worker.mjs /tmp/dndnamer-discord-worker.js`
- Live URL: `https://dndnamer-discord.judemfon26.workers.dev`
- Bindings: `DISCORD_PUBLIC_KEY` (plain text) and `BANK` (KV namespace `dndnamer-discord-bank`).

## Config (`lib/template.js` → `SITE`)
- `adsenseClient`: `ca-pub-6956651563030013`
- `ga4Id`: `G-YF7ZH51WHC`
- `bookAsinPaperback`: `B0HY9LRC8C` / `bookAsinEbook`: `B0HY9P2WFQ`
- `mailerLiteAccountId`: `2893675` / `mailerLiteFormId`: `jRaYWU`
