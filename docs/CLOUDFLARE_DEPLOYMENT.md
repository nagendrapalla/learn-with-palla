# Deploying to Cloudflare Pages

Learn With Palla is a static site: React 19 and Vite 6, built with npm, no backend. Cloudflare Pages builds it from GitHub and serves it from its global network over HTTPS. This guide uses Cloudflare's own Git integration, so there is no GitHub Actions workflow and no API token to manage.

> Status: this repository is **prepared** for Cloudflare Pages and the configuration was tested locally. Nothing has been deployed yet. Steps 1 to 6 below need the Cloudflare dashboard.

## Settings at a glance

| Setting | Value |
| --- | --- |
| Framework preset | None (or Vite, the values are the same) |
| Production branch | `main` |
| Build command | `npm run build` |
| Build output directory | `dist` |
| Root directory | `/` (the repository root) |
| Node.js version | 22 (read from `.node-version`, nothing to set) |
| Package manager | npm (`package-lock.json`, installed with `npm ci`) |
| Environment variable (Production) | `VITE_SITE_URL` = your public address, for example `https://example.com` |

`npm run build` runs `vite build` and then `scripts/prerender.mjs`. The second step writes one real HTML file for every page, `404.html`, `sitemap.xml`, `robots.txt` and `_redirects` into `dist/`. It needs no network access.

## 1. Prerequisites

- A Cloudflare account (the free plan is enough).
- Access to the GitHub repository `nagendrapalla/learn-with-palla`. Cloudflare asks you to authorise its GitHub app, and you can limit it to this one repository.
- Optional: a domain name. Without one the site is served at `https://<project>.pages.dev`.

## 2. Connect the repository

1. In the dashboard open **Workers & Pages**, choose **Create**, then the **Pages** tab, then **Connect to Git**.
2. Authorise GitHub and select the repository.
3. Name the project. The name becomes `<name>.pages.dev`.
4. Enter the build settings from the table above.
5. Add the environment variable `VITE_SITE_URL` for **Production** (see section 6), then **Save and Deploy**.

## 3. Production branch

Set **Production branch** to `main`. Every push to `main` builds and publishes to production.

The work so far lives on the branch `portal-redesign` (pull request #1). Cloudflare deploys `main`, so production shows the new site only after that pull request is merged. Until then `portal-redesign` gets a preview deployment.

## 4. Preview deployments

Every pull request and every other branch gets its own preview URL (`<branch>.<project>.pages.dev` and a unique one per commit), and Cloudflare adds the link to the pull request. Previews are on by default under **Settings > Builds > Branch control**.

Cloudflare marks preview URLs so that search engines do not index them. You can check with `curl -I <preview url>` and look for `X-Robots-Tag`.

Leave `VITE_SITE_URL` **unset for the Preview environment**. The build then leaves out canonical links, structured data and the sitemap, so a preview never claims to be the real site.

## 5. Custom domain

1. Open the project, then **Custom domains > Set up a domain**, and enter the address you want to use (for example `www.example.com` or `example.com`).
2. If the domain's DNS is on Cloudflare, the record is created for you. If DNS is elsewhere, add a `CNAME` from your hostname to `<project>.pages.dev`. An apex domain (`example.com` with no `www`) needs Cloudflare DNS, or a DNS provider that supports CNAME flattening.
3. HTTPS certificates are issued automatically. In **SSL/TLS > Edge Certificates** also turn on **Always Use HTTPS**.
4. Choose one address as the main one and redirect the other to it (a Redirect Rule or Bulk Redirect in Cloudflare). Set `VITE_SITE_URL` to the main address.
5. Optionally redirect `<project>.pages.dev` to the custom domain, so the site has one address. The canonical links already point to the custom domain either way.

The site sends `Strict-Transport-Security: max-age=31536000`. Add `includeSubDomains` or `preload` only if every subdomain of your domain is served over HTTPS.

### Worked example: `learnwithpalla.in`, registered at Hostinger

The domain stays registered at Hostinger (renewals are paid there). Only its DNS moves to Cloudflare, which is free. The bare domain `learnwithpalla.in` is the main address, and `www` redirects to it.

| Item | Value |
| --- | --- |
| `VITE_SITE_URL` (Production only) | `https://learnwithpalla.in` |
| Pages custom domain | `learnwithpalla.in` |
| DNS record for `www` | `CNAME`, name `www`, target `<your-project>.pages.dev`, proxied (orange cloud) |
| Sitemap to submit | `https://learnwithpalla.in/sitemap.xml` |

1. **Create the Pages project** (sections 2 to 4) and set `VITE_SITE_URL` to `https://learnwithpalla.in` for Production. Deploy, and check that `https://<your-project>.pages.dev` works.
2. **Add the domain to Cloudflare.** Choose **Add a site**, enter `learnwithpalla.in`, and pick the **Free** plan. Cloudflare shows two nameservers (names like `xxx.ns.cloudflare.com`). Keep that page open.
3. **Review the DNS records Cloudflare found.** If the domain currently shows a Hostinger parking page or website, there is an `A` record on the bare domain (`@`). **Delete it**, because it blocks the Pages connection in step 5. If you use Hostinger email on this domain, keep the `MX` and email `TXT` records.
4. **Switch the nameservers in Hostinger.**
   - In hPanel open **Domains > learnwithpalla.in > DNS / Nameservers**.
   - If **DNSSEC** is on, turn it off first, or the domain can stop resolving after the switch.
   - Choose **Change nameservers**, select custom nameservers, and enter the two from Cloudflare.
   - Back in Cloudflare, click **Check nameservers**. This takes from a few minutes to several hours, sometimes up to a day for `.in`. Cloudflare emails you when the domain is **Active**.
5. **Connect the domain to the project.** In **Workers & Pages > your project > Custom domains > Set up a domain**, enter `learnwithpalla.in` and confirm. Cloudflare creates the DNS record. Wait a few minutes for the status to turn Active.
6. **Redirect `www` to the main address.**
   - In **DNS > Records**, add a `CNAME`: name `www`, target `<your-project>.pages.dev`, **Proxied** on.
   - In **Rules > Redirect Rules > Create rule**, choose the "Redirect from WWW to root" template if it is offered.
   - Otherwise set: if hostname equals `www.learnwithpalla.in`, then a dynamic redirect to `concat("https://learnwithpalla.in", http.request.uri.path)`, status 301, with **Preserve query string** on.
7. **Turn on HTTPS everywhere.** In **SSL/TLS > Edge Certificates**, switch on **Always Use HTTPS**. The certificate is issued automatically.
8. **Verify:**
   ```sh
   curl -sI https://learnwithpalla.in/ | head -5
   curl -sI https://www.learnwithpalla.in/ | grep -i -E "^HTTP|^location"
   curl -sI https://learnwithpalla.in/day-01.html | grep -i -E "^HTTP|^location"
   ```
   The first should return 200, the second a 301 to `https://learnwithpalla.in/`, and the third a 301 to `/software-architecture/think-like-a-software-architect`.
9. **Analytics and search.**
   - In Google Search Console, add `learnwithpalla.in` as a **Domain** property. It verifies with a TXT record that you add in Cloudflare DNS.
   - Submit `https://learnwithpalla.in/sitemap.xml`.
   - In Google Analytics, open **Reports > Realtime**, visit a few pages, and check that hits arrive.

## 6. Environment variables

Set these under **Settings > Variables and Secrets** (Production).

| Name | Required | Purpose |
| --- | --- | --- |
| `VITE_SITE_URL` | Yes, for SEO | The public address with no trailing slash. Used for canonical links, social tags, structured data and `sitemap.xml`. Without it the build still passes and prints a warning. |
| `VITE_GA_MEASUREMENT_ID` | No | Google Analytics 4 ID. Defaults to the ID built into `src/lib/analytics.js`. |
| `VITE_GTM_ID` | No | Load Google Tag Manager instead of Google Analytics directly. This needs a looser Content Security Policy (see below). |

Anything starting with `VITE_` is copied into the public JavaScript, so it is visible to every visitor. **Never put a password, API key or token in a `VITE_` variable.** This site needs no secrets. Analytics IDs are public by design. A `.env` file is ignored by git, and only `.env.example` is committed.

After changing a variable, trigger a new deployment, because the values are read at build time.

## 7. Routing

The site is a single-page React app, but the build writes a real HTML file for every page, so direct visits and refreshes work without a rewrite:

- `/software-architecture/think-like-a-software-architect` is served from `software-architecture/think-like-a-software-architect/index.html`.
- Unknown addresses get `404.html` with a real **404 status**. The React app loads from it and shows its "page not found" screen.
- `_redirects` (generated) sends the old `/day-NN`, `/day-NN.html` and `/learning-path` addresses to the new ones with a permanent `301`.

There is deliberately **no** `/* /index.html 200` catch-all. That rule makes every wrong address answer "200 OK", and search engines treat those as low-quality "soft 404" pages. If you add a new kind of page, add it to `src/lib/seoRoutes.js` so it is prerendered.

## 8. Security headers

`public/_headers` is copied to `dist/_headers` and applied by Cloudflare to every response.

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
| `script-src` | `'self'`, `www.googletagmanager.com` | Our own scripts and Google's Analytics script. The theme script is a separate file (`public/theme-init.js`), so no inline script is needed. |
| `style-src` | `'self'`, `fonts.googleapis.com` | Our stylesheet and Google Fonts. |
| `style-src-attr` | `'unsafe-inline'` | React sets a few `style="..."` attributes (diagram sizes). Inline `<style>` blocks stay forbidden. |
| `font-src` | `'self'`, `fonts.gstatic.com` | Google Fonts files. |
| `img-src` | `'self'`, `data:`, Google Analytics hosts | Images and the analytics beacon. |
| `connect-src` | `'self'`, Google Analytics and Tag Manager hosts | Where analytics sends its data. |
| `worker-src`, `frame-src`, `object-src` | `'none'` | Not used. |
| `base-uri`, `form-action` | `'self'` | Blocks injected base tags and form hijacking. |
| `upgrade-insecure-requests` | n/a | Upgrades any `http://` request to `https://`. |

If something is blocked, the browser console says which directive refused it.

**If you switch on Tag Manager** (`VITE_GTM_ID`), its tags can run inline scripts and load more hosts, so `script-src` will need `'unsafe-inline'` or nonces, and you must add the hosts your tags use. Test in Tag Manager's preview mode before publishing.

**If you add an in-browser code editor later**, revisit the policy first. Editors that use Web Workers need `worker-src 'self' blob:`, WebAssembly runtimes need `'wasm-unsafe-eval'` in `script-src`, and runtimes loaded from a CDN need that host in `script-src` and `connect-src`. Running code in the browser protects the server, not the visitor's page: treat it as untrusted code and run it in a sandboxed frame or worker with the narrowest policy that works. The browser is not a secure server-side sandbox.

### Caching

Files in `/assets/` have a content hash in their name and are cached for a year (`immutable`). Images and icons are cached for a day. HTML uses Cloudflare's default (`max-age=0, must-revalidate`), so a new deployment is visible straight away.

## 9. Build and performance notes

- The lesson pages and the lesson engine load on demand, so the home page downloads about 59 KB of its own code instead of 440 KB.
- React and the router are in a separate `vendor` file. It rarely changes, so returning visitors keep the cached copy across deployments.
- Each lesson is its own small file. Production builds are minified and tree-shaken by Vite.
- The header logo is a 480 px copy (14 KB). The 2000 px original (101 KB) is kept for the social cards. If you change the logo, run `npm run seo:assets`, which redraws both.
- Fonts come from Google Fonts. Self-hosting them would remove the third-party request and shorten the policy.

## 10. Verify a deployment

Replace `https://example.com` with your address.

```sh
# Pages return 200, with the security headers and a content type
curl -sI https://example.com/ | head -20
curl -sI https://example.com/software-architecture/think-like-a-software-architect

# A wrong address returns a real 404
curl -s -o /dev/null -w "%{http_code}\n" https://example.com/no-such-page

# Old addresses redirect permanently (301) to the new ones
curl -sI https://example.com/day-01.html | grep -i -E "^HTTP|^location"
curl -sI https://example.com/learning-path | grep -i -E "^HTTP|^location"

# Hashed files are cached for a year
curl -sI https://example.com/assets/<a file from dist/assets> | grep -i cache-control

# The sitemap and robots file use your domain
curl -s https://example.com/sitemap.xml | head
curl -s https://example.com/robots.txt
```

Then in a browser:

1. Open a lesson, refresh it, and open it in a new tab. It should load each time.
2. Open the developer console. There should be no red `Refused to ...` messages. (One 404 for a deliberately wrong address is expected.)
3. Share a link in a chat app, or use a social card validator, and check the preview image.
4. In Google Analytics open **Reports > Realtime**, visit a few pages, and check they appear.
5. In Google Search Console, add the site, submit `https://example.com/sitemap.xml`, and use URL Inspection on a lesson.

Before pushing, you can check the same things locally with `VITE_SITE_URL=https://example.com npm run build`. The build prints a summary and an SEO audit. `npm run preview` serves `dist/`, though it does not apply `_headers` or `_redirects`.

## 11. Roll back

Builds are immutable, so rolling back is instant:

1. Open the project and go to **Deployments**.
2. Find the last good **Production** deployment.
3. Choose **Rollback to this deployment**.

Or fix it in git: `git revert <bad commit>` on `main` and push, which deploys the fix. Rolling back does not undo changes to environment variables or the custom domain. Set those back by hand and redeploy.

## 12. Troubleshooting

| Problem | Likely cause and fix |
| --- | --- |
| Build fails at `npm ci` | `package.json` and `package-lock.json` disagree. Run `npm install` locally and commit the lockfile. |
| Build fails with a Node error | The build used an old Node version. Check that `.node-version` (22) is committed, or set `NODE_VERSION=22`. |
| Build passes but prints `VITE_SITE_URL is not set` | Add the variable to the **Production** environment and redeploy. Until then canonical links, structured data and the sitemap are missing. |
| Canonical links or the sitemap show the wrong domain | `VITE_SITE_URL` is wrong or set only for Preview. Fix it and redeploy. |
| A page returns 404 | The page is not in `src/lib/seoRoutes.js`, so no file was built for it. Add it and redeploy. |
| Unknown addresses return 200 instead of 404 | A catch-all redirect (`/* /index.html 200`) was added, or `404.html` is missing from `dist/`. Remove the rule. |
| Blank page or missing fonts or analytics | A Content Security Policy violation. Read the console message, then change `public/_headers`. |
| Headers are not applied | `_headers` must be at the root of the output directory (`dist/_headers`). Check that it is in `public/`. It must have at most 100 rules and 2000 characters per line. |
| Old content after deploying | HTML is always revalidated. Hard refresh, and check that the deployment you expect is marked Production. |
| Analytics shows nothing | Tracking is off on `localhost`, in development, and for visitors who send "Do Not Track". Ad blockers also hide it. Test in a normal window on the live address. |
| A preview shows the real site's address | `VITE_SITE_URL` is also set for Preview. Remove it from that environment. |

## Files that configure the deployment

| File | What it does |
| --- | --- |
| `.node-version` | Selects Node 22 on Cloudflare. |
| `package.json` | `build` runs Vite and then the prerender step. `engines` states the Node range. |
| `vite.config.js` | Puts React and the router in a separate cached `vendor` file. |
| `public/_headers` | Security headers and caching rules (copied to `dist/`). |
| `scripts/prerender.mjs` | Writes the page files, `404.html`, `sitemap.xml`, `robots.txt` and `dist/_redirects` (301 redirects for the old addresses). |
| `public/theme-init.js` | The theme script, as a file so inline scripts can be forbidden. |
| `.gitignore` | Keeps `.env` files out of git. |
