# Deploy — dndnamer.com

Actual production route: **GitHub Pages** via `.github/workflows/deploy.yml`.
Every push to `main` runs `node build.js` and deploys `dist/` to GitHub Pages.
The build writes `dist/CNAME` (`dndnamer.com`), `dist/.nojekyll`, `ads.txt`,
sitemaps and robots.txt. Domain registration/DNS is at Namecheap; the apex/www
records must point at GitHub Pages (verify in repo Settings → Pages → Custom domain).
Cloudflare Pages / wrangler is NOT the live route — do not deploy there.

## Local build and verify
```
npm run build          # writes dist/ (771 indexable pages at last integration)
node scripts/quality-gate.js
```

## Config placeholders (lib/template.js → SITE)
- `adsenseClient` — live ca-pub ID already set.
- `ga4Id` — empty = no GA4 tag loaded. Set `G-XXXXXXXXXX` to activate.
- `pinterestTagId` — empty = no Pinterest tag. Set to activate.
- `bookAsinPaperback` / `bookAsinEbook` — empty = /book/ shows "coming soon".
  Set the ASIN when the KDP listing is live; the Amazon buy link appears automatically.

## After a deploy
- Search Console: submit https://dndnamer.com/sitemap.xml, request indexing on
  /, /book/, /downloads/, /tools/ and top generator pages.
- Pinterest: claim dndnamer.com, validate Rich Pins.
