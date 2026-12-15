# Hosting (git import, no settings needed)

This is a static Vite + React site. Every host below detects it from the repo by itself.

| Host | How | Settings |
|---|---|---|
| **Vercel** | Add New → Project → import `ceoraynuc/uzmiya-3d` → Deploy | none (`vercel.json`: build `npm run build`, output `dist`) |
| **Netlify** | Add new site → Import from Git → pick the repo | none (`netlify.toml`) |
| **Railway** | New Project → Deploy from GitHub repo | none: runs `npm run build`, then `npm start` (serves `dist` on `$PORT`). Then Settings → Networking → Generate Domain |
| **Wasmer** | Deploy → Import from GitHub | none: `package.json` at the root (build `npm run build`, output `dist`; `Staticfile` says `root: dist`) |
| **Render** | New → Static Site | build `npm run build`, publish `dist` |
| **GitHub Pages** | already set up (`.github/workflows/deploy.yml`, `gh-pages` branch) | — |

The site is built for the root path (`/`). Only GitHub Pages builds with `BASE_PATH=/uzmiya-3d/` (set in the workflow).
Local: `npm ci && npm run build && npm start` → http://localhost:3000

## SEO and Google
- Full `<head>`: title, description, canonical, Open Graph + X cards (`/og.jpg`, 1200x630 real screenshot), icons, JSON-LD structured data.
- `robots.txt` + `sitemap.xml` are generated at build time by `seo.ts`, with the site's real address: `SITE_URL` (set it for a custom domain) → Vercel production domain → Railway domain → GitHub Pages.
- After hosting: add the site in Google Search Console (URL prefix), verify, submit `sitemap.xml`, and request indexing.
