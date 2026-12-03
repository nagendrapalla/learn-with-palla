# Cloudflare deployment

<p align="center">
  <strong>Workers + static assets</strong> — build from GitHub, ship from <code>main</code>.
</p>

<p align="center">
  <img alt="Cloudflare" src="https://img.shields.io/badge/host-Cloudflare%20Workers-f38020?style=flat-square&logo=cloudflare&logoColor=white" />
  <img alt="Branch" src="https://img.shields.io/badge/branch-main-16a34a?style=flat-square" />
  <img alt="Node" src="https://img.shields.io/badge/node-22-339933?style=flat-square&logo=nodedotjs&logoColor=white" />
  <a href="AUTH_AND_SYNC.md"><img alt="Auth" src="https://img.shields.io/badge/auth-optional-0ea5e9?style=flat-square" /></a>
</p>

---

## Settings

| Setting | Value |
| --- | --- |
| 🏷️ Project | Workers · name `learn-with-palla` |
| 🌿 Branch | `main` → production |
| 🔨 Build | `npm run build` |
| 🚀 Deploy | `npx wrangler deploy` |
| 📁 Output | `dist` (`wrangler.jsonc`) |
| 🔑 Build var | `VITE_SITE_URL=https://learnwithpalla.in` |

Keep `wrangler.jsonc` committed — without it Cloudflare may soft-404 every unknown path.

---

## Deploy checklist

| Step | Action |
| :-: | --- |
| 1️⃣ | Connect the GitHub repo under **Workers & Pages → Create** |
| 2️⃣ | Set build/deploy commands + `VITE_SITE_URL` as a **build** variable |
| 3️⃣ | Production branch = `main` |
| 4️⃣ | Custom domains + `www` → apex redirect + Always Use HTTPS |
| 5️⃣ | Auth (optional): D1 id, secrets, `VITE_AUTH_ENABLED`, then `npm run db:migrate:remote` |

---

## Build variables

| Name | Required | Purpose |
| --- | --- | --- |
| 🌐 `VITE_SITE_URL` | Yes (SEO) | Public origin, no trailing slash |
| 📊 `VITE_GA_MEASUREMENT_ID` | No | Override default GA4 ID |
| 🏷️ `VITE_GTM_ID` | No | Use GTM instead of GA |

`VITE_*` values are public. Never put secrets there.

---

## Routing and headers

| | |
| --- | --- |
| 📄 Pages | Prerendered to `dist/<path>/index.html` |
| 🚫 Unknown | Real `404.html` |
| ↩️ Legacy | 301 via generated `_redirects` |
| 🛡️ Headers | From `hosting/rules.mjs` → `dist/_headers` |

---

## Verify

```bash
B=https://learnwithpalla.in
curl -sI $B/ | head -5
curl -s -o /dev/null -w "%{http_code}\n" $B/no-such-page   # expect 404
npm run smoke -- $B
```

Rollback from **Deployments**, or `git revert` on `main`.

| File | Role |
| --- | --- |
| ⚙️ `wrangler.jsonc` | Worker name, assets, 404 / slash behaviour |
| 🛡️ `hosting/rules.mjs` | Headers and cache policy |
| 🗺️ `scripts/prerender.mjs` | HTML, sitemap, robots, redirects |
| ✅ `scripts/smoke-test.mjs` | Post-deploy checks |
