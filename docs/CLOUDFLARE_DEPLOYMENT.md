# Deploying to Cloudflare

Learn With Palla is a static site: React 19 and Vite 6, built with npm, a small API for log-in and progress (see `docs/BACKEND.md`). Cloudflare builds it from GitHub (**Workers Builds**) and serves the built files from its global network over HTTPS, as a Worker with static assets. The Worker code is only the API under `/api`; there is no GitHub Actions workflow and no API token to manage.

> Cloudflare also offers **Cloudflare Pages**, which works the same way for this site. The repository's `_headers` and `_redirects` files work on both. This guide covers Workers because that is what the project uses (`wrangler.jsonc`). A note at the end lists what differs on Pages.

## Settings at a glance

| Setting | Value |
| --- | --- |
| Project type | Workers (Workers & Pages > Create > Import a repository) |
| Worker name | `learn-with-palla` (must match `name` in `wrangler.jsonc`) |
| Production branch | `main` |
| Build command | `npm run build` |
| Deploy command | `npx wrangler deploy` (the default) |
| Root directory | `/` |
| Build output | `dist`, set in `wrangler.jsonc` (`assets.directory`) |
| Node.js | 22, read from `.node-version` |
| Package manager | npm (`package-lock.json`, installed with `npm clean-install`) |
| **Build variable** | `VITE_SITE_URL` = your public address, for example `https://learnwithpalla.in` |

`npm run build` runs `vite build` and then `scripts/prerender.mjs`, which writes one real HTML file for every page, `404.html`, `sitemap.xml`, `robots.txt` and `_redirects` into `dist/`. It needs no network access.

## What `wrangler.jsonc` does

| Key | Value | Why |
| --- | --- | --- |
| `name` | `learn-with-palla` | The Worker name. It must match the project in the dashboard, or the build fails. |
| `assets.directory` | `./dist` | The folder the build writes. |
| `assets.not_found_handling` | `404-page` | Unknown addresses get `404.html` with a real **404 status**. |
| `assets.html_handling` | `drop-trailing-slash` | Pages are files like `about/index.html`. This serves `/about` directly and redirects `/about/` to `/about`, matching the canonical links. |
| `workers_dev`, `preview_urls` | `true` | Keeps the `*.workers.dev` address and preview URLs. See section 5. |

Without this file, Cloudflare's automatic setup (it runs when no config exists) writes `not_found_handling: "single-page-application"`. That answers every wrong address with the home page and a 200, which search engines treat as a "soft 404", and it leaves lesson URLs redirecting to a trailing slash that the canonical links do not use. It also installs extra packages during each build. Keep `wrangler.jsonc` committed.

## 1. Prerequisites

- A Cloudflare account (the free plan is enough).
- Access to the GitHub repository `nagendrapalla/learn-with-palla`. Cloudflare asks you to authorise its GitHub app, and you can limit it to this one repository.
- A domain name (optional). Without one, the site is served at `https://learn-with-palla.<your-account>.workers.dev`.

## 2. Connect the repository

1. In the dashboard open **Workers & Pages > Create**, choose **Import a repository**, and authorise GitHub.
2. Select the repository and name the project `learn-with-palla`.
3. Under **Build settings** enter the build command `npm run build` and keep the deploy command `npx wrangler deploy`.
4. Add the build variable from section 6, then **Save and Deploy**.

To change these later, open the project, then **Settings > Build**.

## 3. Production branch

Set **Production branch** to `main` (**Settings > Build > Branch control**). Every push to `main` builds and deploys to production.

## 4. Preview deployments

Every other branch and every pull request is built and gets a preview URL, and Cloudflare adds the link to the pull request. These builds upload a new version without making it live.

Build variables apply to every build, previews included, so a preview's canonical links also point to the production address. That is harmless.

## 5. Custom domain

1. Open the project, then **Settings > Domains & Routes > Add > Custom domain**, and enter your address (for example `learnwithpalla.in`). Add the other version too (`www.learnwithpalla.in`), because it is needed for the redirect in the worked example below.
2. The domain must use Cloudflare DNS (section "Worked example"). Cloudflare creates the DNS record for you. If an old `A`, `AAAA` or `CNAME` record already exists for that name, delete it first.
3. HTTPS certificates are issued automatically. In **SSL/TLS > Edge Certificates** also turn on **Always Use HTTPS**.
4. Choose one address as the main one and redirect the other to it (a Redirect Rule). Set `VITE_SITE_URL` to the main address.
5. When the custom domain works, set `"workers_dev": false` in `wrangler.jsonc` and deploy, so the site has one public address instead of two. The canonical links already point to the custom domain either way.

The site sends `Strict-Transport-Security: max-age=31536000`. Add `includeSubDomains` or `preload` only if every subdomain of your domain is served over HTTPS.

### Worked example: `learnwithpalla.in`, registered at Hostinger

The domain stays registered at Hostinger (renewals are paid there). Only its DNS moves to Cloudflare, which is free. The bare domain `learnwithpalla.in` is the main address, and `www` redirects to it.

| Item | Value |
| --- | --- |
| `VITE_SITE_URL` (build variable) | `https://learnwithpalla.in` |
| Custom domains on the Worker | `learnwithpalla.in` and `www.learnwithpalla.in` |
| Redirect | `www.learnwithpalla.in` to `https://learnwithpalla.in`, status 301 |
| Sitemap to submit | `https://learnwithpalla.in/sitemap.xml` |

1. **Deploy once** (sections 2 to 4) and check that the `*.workers.dev` address works.
2. **Add the domain to Cloudflare.** Choose **Add a site**, enter `learnwithpalla.in`, and pick the **Free** plan. Cloudflare shows two nameservers (names like `xxx.ns.cloudflare.com`). Keep that page open.
3. **Review the DNS records Cloudflare found.** If the domain currently shows a Hostinger parking page or website, there is an `A` record on the bare domain (`@`). **Delete it**, because it blocks the connection in step 5. If you use Hostinger email on this domain, keep the `MX` and email `TXT` records.
4. **Switch the nameservers in Hostinger.**
   - In hPanel open **Domains > learnwithpalla.in > DNS / Nameservers**.
   - If **DNSSEC** is on, turn it off first, or the domain can stop resolving after the switch.
   - Choose **Change nameservers**, select custom nameservers, and enter the two from Cloudflare.
   - Back in Cloudflare, click **Check nameservers**. This takes from a few minutes to several hours, sometimes up to a day for `.in`. Cloudflare emails you when the domain is **Active**.
5. **Connect the domain to the Worker.** In **Settings > Domains & Routes > Add > Custom domain**, add `learnwithpalla.in`, then `www.learnwithpalla.in`. Wait a few minutes for each to become Active.
6. **Redirect `www` to the main address.** In **Rules > Redirect Rules > Create rule**, choose the "Redirect from WWW to root" template if it is offered. Otherwise set: if hostname equals `www.learnwithpalla.in`, then a dynamic redirect to `concat("https://learnwithpalla.in", http.request.uri.path)`, status 301, with **Preserve query string** on. The rule runs before the Worker sees the request.
7. **Turn on HTTPS everywhere.** In **SSL/TLS > Edge Certificates**, switch on **Always Use HTTPS**.
8. **Verify:**
   ```sh
   curl -sI https://learnwithpalla.in/ | head -5
   curl -sI https://www.learnwithpalla.in/ | grep -i -E "^HTTP|^location"
   curl -sI https://learnwithpalla.in/day-01.html | grep -i -E "^HTTP|^location"
   ```
   The first should return 200, the second a 301 to `https://learnwithpalla.in/`, and the third a 301 to `/software-architecture/think-like-a-software-architect`.
9. **Search.**
   - In Google Search Console, add `learnwithpalla.in` as a **Domain** property. It verifies with a TXT record that you add in Cloudflare DNS.
   - Submit `https://learnwithpalla.in/sitemap.xml`.

## 6. Environment variables

**These are build variables.** The site reads them while it is built, not while it runs. Add them under **Settings > Build > Variables and secrets** (the build section). Variables added under the Worker's runtime settings are not seen by `npm run build`.

| Name | Required | Purpose |
| --- | --- | --- |
| `VITE_SITE_URL` | Yes, for SEO | The public address with no trailing slash. Used for canonical links, social tags, structured data and `sitemap.xml`. Without it the build still passes and prints `VITE_SITE_URL is not set`. |
| `VITE_GOOGLE_CLIENT_ID` | No, until you want log-in | A Google OAuth **Web application** client ID. When it is set, lessons need a learner who has logged in with Google, and the curriculum stays open. Without it nothing is locked. In Google Cloud (APIs and Services > Credentials) add the site address as an **Authorised JavaScript origin**. The ID is public by design. This is a gate on the page, not protection for the lesson files, because the site has no server. |
| `VITE_BACKEND` | No | `1` makes the site use the API in `worker/index.js` for log-in and progress. Needs the Worker variable `GOOGLE_CLIENT_ID` and the D1 schema applied. See `docs/BACKEND.md`. |

Anything starting with `VITE_` is copied into the public JavaScript, so it is visible to every visitor. **Never put a password, API key or token in a `VITE_` variable.** This site needs no secrets. A `.env` file is ignored by git, and only `.env.example` is committed.

After adding or changing a variable, run a new build (**Deployments > Retry build**, or push a commit), because the values are read at build time.

## 7. Routing

The site is a single-page React app, but the build writes a real HTML file for every page, so direct visits and refreshes work without a rewrite:

- `/software-architecture/think-like-a-software-architect` is served from `software-architecture/think-like-a-software-architect/index.html`.
- Unknown addresses get `404.html` with a real **404 status** (`not_found_handling: "404-page"`). The React app loads from it and shows its "page not found" screen.
- `_redirects` (generated by the build) sends the old `/day-NN`, `/day-NN.html` and `/learning-path` addresses to the new ones with a permanent `301`.

There is deliberately **no** `/* /index.html 200` rule and no `single-page-application` setting. Both make every wrong address answer "200 OK". If you add a new kind of page, add it to `src/lib/seoRoutes.js` so it is prerendered.

## 8. Security headers

The headers are written once in `hosting/rules.mjs`, which does not depend on any host. The build turns that file into `dist/_headers` (`scripts/hosting.mjs`), and Cloudflare applies it to every response.

| Header | Why |
| --- | --- |
| `Content-Security-Policy` | Limits what the page can load and run (details below). |
| `X-Content-Type-Options: nosniff` | Stops browsers guessing file types. |
| `Referrer-Policy: strict-origin-when-cross-origin` | Sends only the site address, not the full path, to other sites. |
| `Permissions-Policy` | Switches off camera, microphone, location, payment, USB and sensor access, which the site never uses. |
| `X-Frame-Options: DENY` and `frame-ancestors 'none'` | Stops other sites from putting this one in a frame. |
| `Strict-Transport-Security` | Tells browsers to use HTTPS for a year. |

The policy was written for how this site actually works. It has no workers, WebAssembly, iframes or `eval`, so none of them are allowed:

| Directive | Allows | Reason |
| --- | --- | --- |
| `script-src` | `'self'`, `accounts.google.com/gsi/client` | Our own scripts and Google's log-in script. The theme script is a separate file (`public/theme-init.js`), so no inline script is needed. |
| `style-src` | `'self'`, `fonts.googleapis.com` | Our stylesheet and Google Fonts. |
| `style-src-attr` | `'unsafe-inline'` | React sets a few `style="..."` attributes (diagram sizes). Inline `<style>` blocks stay forbidden. |
| `font-src` | `'self'`, `fonts.gstatic.com` | Google Fonts files. |
| `img-src` | `'self'`, `data:`, `*.googleusercontent.com` | Images, and the learner's Google profile photo. |
| `connect-src` | `'self'`, `accounts.google.com/gsi/` | Google's log-in requests. |
| `frame-src` | `accounts.google.com/gsi/` | Google draws its log-in button in a frame. |
| `worker-src`, `object-src` | `'none'` | Not used. |
| `base-uri`, `form-action` | `'self'` | Blocks injected base tags and form hijacking. |
| `upgrade-insecure-requests` | n/a | Upgrades any `http://` request to `https://`. |

If something is blocked, the browser console says which directive refused it.


**If you add an in-browser code editor later**, revisit the policy first. Editors that use Web Workers need `worker-src 'self' blob:`, WebAssembly runtimes need `'wasm-unsafe-eval'` in `script-src`, and runtimes loaded from a CDN need that host in `script-src` and `connect-src`. Running code in the browser protects the server, not the visitor's page: treat it as untrusted code and run it in a sandboxed frame or worker with the narrowest policy that works. The browser is not a secure server-side sandbox.

### Caching

Files in `/assets/` have a content hash in their name and are cached for a year (`immutable`). Images and icons are cached for a day. HTML is revalidated, so a new deployment is visible straight away.

## 9. Build and performance notes

- The lesson pages and the lesson engine load on demand, so the home page downloads about 59 KB of its own code instead of 440 KB.
- React and the router are in a separate `vendor` file. It rarely changes, so returning visitors keep the cached copy across deployments.
- Each lesson is its own small file. Production builds are minified and tree-shaken by Vite.
- The header logo is a 480 px copy (14 KB). The 2000 px original (101 KB) is kept for the social cards. If you change the logo, run `npm run seo:assets`, which redraws both.
- Fonts come from Google Fonts. Self-hosting them would remove the third-party request and shorten the policy.
- Static asset requests are free and unlimited on Cloudflare, and the build has about 300 files (the limit is 20,000, each up to 25 MiB).

## 10. Verify a deployment

Replace the address with yours (`https://learnwithpalla.in`, or the `*.workers.dev` address before the domain is connected).

```sh
B=https://learnwithpalla.in

# Pages return 200 directly (no trailing-slash redirect), with the security headers
curl -sI $B/software-architecture/think-like-a-software-architect | head -20

# A wrong address returns a real 404, and a missing asset is a 404 too
curl -s -o /dev/null -w "%{http_code}\n" $B/no-such-page
curl -s -o /dev/null -w "%{http_code}\n" $B/assets/missing.js

# A trailing slash redirects to the canonical address
curl -sI $B/about/ | grep -i -E "^HTTP|^location"

# Old addresses redirect permanently (301) to the new ones
curl -sI $B/day-01.html | grep -i -E "^HTTP|^location"
curl -sI $B/learning-path | grep -i -E "^HTTP|^location"

# Hashed files are cached for a year
curl -sI $B/assets/<a file from dist/assets> | grep -i cache-control

# The canonical link, sitemap and robots file use your domain
curl -s $B/ | grep -o '<link rel="canonical"[^>]*>'
curl -s $B/sitemap.xml | head
curl -s $B/robots.txt
```

Then in a browser:

1. Open a lesson, refresh it, and open it in a new tab. It should load each time.
2. Open the developer console. There should be no red `Refused to ...` messages. (One 404 for a deliberately wrong address is expected.)
3. Share a link in a chat app, or use a social card validator, and check the preview image.
4. Click **Accept** on the cookie banner, then in Google Analytics open **Reports > Realtime**, visit a few pages, and check they appear. Clicking **Decline** should send nothing.
5. In Google Search Console, add the site, submit the sitemap, and use URL Inspection on a lesson.

Before pushing, you can run `VITE_SITE_URL=https://learnwithpalla.in npm run build` locally. The build prints a summary and an SEO audit. `npm run preview` serves `dist/`, though it does not apply `_headers`, `_redirects` or `wrangler.jsonc`.

## 11. Roll back

Builds are immutable, so rolling back is instant:

1. Open the project and go to **Deployments**.
2. Find the last good production version.
3. Choose **Rollback** for that version.

Or fix it in git: `git revert <bad commit>` on `main` and push, which deploys the fix. Rolling back does not undo changes to build variables or the custom domain. Set those back by hand.

## 12. Troubleshooting

| Problem | Likely cause and fix |
| --- | --- |
| Build fails at `npm clean-install` | `package.json` and `package-lock.json` disagree. Run `npm install` locally and commit the lockfile. |
| Build fails with a Node error | The build used an old Node version. Check that `.node-version` (22) is committed, or set `NODE_VERSION=22` as a build variable. |
| Deploy fails with a name error | `name` in `wrangler.jsonc` must equal the Worker's name in the dashboard (`learn-with-palla`). |
| The log shows "Detected Project Settings" and "Create wrangler.jsonc" | `wrangler.jsonc` is missing from the repository, so Cloudflare ran its automatic setup. Commit the file. |
| Build passes but prints `VITE_SITE_URL is not set` | The variable is missing, or it was added as a runtime variable. Add it as a **build** variable and rebuild. Until then canonical links, structured data and the sitemap are missing. |
| Canonical links or the sitemap show the wrong domain | `VITE_SITE_URL` is wrong. Fix it and rebuild. |
| Unknown addresses return 200 instead of 404 | `not_found_handling` is `single-page-application` or a catch-all redirect was added. Use `404-page` and remove the rule. |
| `/about` redirects to `/about/` | `html_handling` is the default. Set `drop-trailing-slash`. |
| A page returns 404 | The page is not in `src/lib/seoRoutes.js`, so no file was built for it. Add it and redeploy. |
| Blank page or missing fonts | A Content Security Policy violation. Read the console message, then change `hosting/rules.mjs`. |
| Headers are not applied | `dist/_headers` is written by the build from `hosting/rules.mjs`. Check it exists after `npm run build`. It may have at most 100 rules and 2000 characters per line. |
| Old content after deploying | HTML is always revalidated. Hard refresh, and check that the build you expect is the production one. |
| Analytics shows nothing | Tracking starts only after a visitor clicks **Accept** on the cookie banner, and never runs on `localhost` or in development. Click Accept first, then browse. Ad blockers also hide it. |

## If you use Cloudflare Pages instead

The same files work on Pages: set the build command to `npm run build` and the output directory to `dist`. Differences: there is no `wrangler.jsonc`, unknown addresses get `404.html` automatically as long as there is no catch-all rule, directory pages are served without a trailing slash by default, environment variables are set under **Settings > Variables and Secrets** (Production and Preview separately), and custom domains are added under the project's **Custom domains** tab, where Cloudflare creates the DNS record.

## Files that configure the deployment

| File | What it does |
| --- | --- |
| `wrangler.jsonc` | Worker name, the `dist` folder, real 404s and no trailing slash. |
| `.node-version` | Selects Node 22 on Cloudflare. |
| `package.json` | `build` runs Vite and then the prerender step. `engines` states the Node range. |
| `vite.config.js` | Puts React and the router in a separate cached `vendor` file. |
| `hosting/rules.mjs` | The security headers, cache lifetimes and address rules, written once for any host. |
| `scripts/hosting.mjs` | Writes `dist/_headers` from the rules on every build. `npm run hosting:aws` writes the CloudFront equivalents for a move to AWS. |
| `scripts/prerender.mjs` | Writes the page files, `404.html`, `sitemap.xml`, `robots.txt` and `dist/_redirects` (301 redirects for the old addresses). |
| `public/theme-init.js` | The theme script, as a file so inline scripts can be forbidden. |
| `.gitignore` | Keeps `.env` files out of git. |
| `scripts/smoke-test.mjs` | `npm run smoke -- <url>` checks a running site: pages, redirects, 404s, headers and cache rules. Use it after a deploy. |
| `.github/workflows/smoke.yml` | Runs the smoke test every day and on demand (Actions, **Live site smoke test**, with the address to test). |
