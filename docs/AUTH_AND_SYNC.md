# Auth and progress sync (Cloudflare Workers + D1)

Google (Gmail) login and cross-device progress sync. The static site stays on the same Worker; `/api/*` is handled in code, everything else is the built SPA.

## Goals

- Free-tier friendly to start (Cloudflare Workers + D1)
- Progress keyed by Google’s stable user id (`google_sub`), not a vendor-only UUID
- Local-first: unsigned visitors keep using `localStorage`; sign-in merges and syncs
- Portable schema so you can leave D1 later without losing learner progress

## Architecture

```
Browser (React)
  ├─ localStorage lwp-progress-v2   (always)
  ├─ Sign in with Google ──────────► GET /api/auth/google
  │                                    └─ Google OAuth ──► GET /api/auth/callback
  │                                                         └─ HttpOnly session cookie
  ├─ GET  /api/me
  ├─ GET  /api/progress
  └─ PUT  /api/progress             (union-merge on server)
         │
Cloudflare Worker (worker/index.js)
         │
      D1 (SQLite)  users · sessions · progress
```

| Piece | Choice | Why |
| --- | --- | --- |
| Login | Google OAuth 2.0 (auth code) on the Worker | Gmail login; client secret never in the browser |
| Session | HttpOnly `lwp_session` cookie | XSS cannot read the token |
| API | Same-origin `/api/*` (`assets.run_worker_first`) | Navigations like Sign-in hit the Worker, not the static 404 page |
| DB | D1 | Free tier; SQL dump for later migration |
| Merge | Union of completed ids; `last` / `lastCourse` from newer `updatedAt` | Phone + laptop both keep completions |

## Data model (portable)

```sql
-- See worker/migrations/0001_init.sql

users(
  google_sub TEXT PRIMARY KEY,  -- Google "sub"; stable forever; migration join key
  email TEXT NOT NULL,
  name TEXT,
  picture TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
)

sessions(
  id TEXT PRIMARY KEY,
  google_sub TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL
)

progress(
  google_sub TEXT PRIMARY KEY,
  payload TEXT NOT NULL,   -- JSON matching the browser shape (plus updatedAt fields)
  updated_at TEXT NOT NULL
)
```

Payload shape (same idea as `lwp-progress-v2`):

```json
{
  "courses": {
    "python": {
      "completed": ["m01-hello", "m01-vars"],
      "last": "m01-vars",
      "updatedAt": "2026-11-30T12:00:00.000Z"
    }
  },
  "lastCourse": "python",
  "updatedAt": "2026-11-30T12:00:00.000Z"
}
```

Course keys are **slugs** (`python`, `analytics-foundations`, …), not URL paths. Moving the analyst experience under `/analyst/` does not change this payload; resume URLs are rebuilt from the catalogue.

## API contract

| Method | Path | Auth | Behaviour |
| --- | --- | --- | --- |
| `GET` | `/api/auth/google` | No | Redirect to Google (`?next=/path` optional return path) |
| `GET` | `/api/auth/callback` | No | Exchange code, upsert user, set cookie, redirect to `next` (default `/`) |
| `POST` | `/api/auth/logout` | Cookie | Clear session |
| `GET` | `/api/me` | Cookie | `{ user }` or `401` |
| `GET` | `/api/progress` | Cookie | `{ progress }` (empty object if none) |
| `PUT` | `/api/progress` | Cookie | Body `{ progress }`; server merges; returns `{ progress }` |
| `GET` | `/api/health` | No | `{ ok: true }` |

Errors:

```json
{ "error": { "code": "UNAUTHORIZED", "message": "Sign in required." } }
```

## One-time setup

### 1. Create the D1 database

```bash
npx wrangler d1 create lwp-progress
```

Put the printed `database_id` into `wrangler.jsonc` under `d1_databases[0].database_id`.

Apply migrations:

```bash
npm run db:migrate:local    # local / wrangler dev
npm run db:migrate:remote   # production
```

### 2. Google Cloud OAuth client

1. [Google Cloud Console](https://console.cloud.google.com/) → APIs & Services → Credentials → Create OAuth client ID → **Web application**.
2. Authorized redirect URIs:
   - Production: `https://learnwithpalla.in/api/auth/callback`
   - Local (Vite + API proxy): `http://127.0.0.1:5173/api/auth/callback`
3. Copy Client ID and Client Secret.

### 3. Worker secrets

Production (Workers dashboard → Settings → Variables, or CLI):

```bash
npx wrangler secret put GOOGLE_CLIENT_ID
npx wrangler secret put GOOGLE_CLIENT_SECRET
npx wrangler secret put SESSION_SECRET   # long random string, e.g. openssl rand -hex 32
```

Local: copy `.dev.vars.example` to `.dev.vars` (gitignored) and fill in the same keys.

### 4. Frontend flag

Build / `.env`:

```bash
VITE_AUTH_ENABLED=true
VITE_SITE_URL=https://learnwithpalla.in
```

When `VITE_AUTH_ENABLED` is unset or not `true`, the Sign-in UI stays hidden (site works as today).

When it is `true` (and Worker Google secrets are set), **only the landing page (`/`) is public**. Every other page requires Google sign-in: the React app shows a gate, and the Worker redirects unsigned document requests to `/api/auth/google?next=…`.

### 5. Local development

Use **`http://127.0.0.1:5173`** (not `localhost`, and not port `8787`). Google OAuth and session cookies treat `localhost` and `127.0.0.1` as different sites; `.dev.vars` sets `APP_ORIGIN=http://127.0.0.1:5173`.

One command (API + Vite):

```bash
npm run dev:local
```

Or two terminals:

```bash
npm run dev:api   # Worker + D1 on :8787
npm run dev       # Vite on http://127.0.0.1:5173 (proxies /api)
```

Google Cloud must allow `http://127.0.0.1:5173/api/auth/callback`. After login you return to the Vite app with `?auth=ok`.

## Deploy

Same as today: `npm run build` then `npx wrangler deploy` (Workers Builds). The Worker entry is `worker/index.js`; static files remain in `dist/`.

After the first deploy with D1, run `npm run db:migrate:remote` once (or add it to a release checklist). Secrets must exist before Google login works.

## Sync behaviour

1. Visitor uses the site → progress only in `localStorage`.
2. Sign in → `GET /api/progress`, **merge** with local (union of completions), write local, `PUT /api/progress`.
3. Later changes → debounced `PUT` while signed in.
4. Sign out → cookie cleared; local progress remains on that device.

## Future migration (off D1 / off Cloudflare)

Design rule: **`google_sub` is the durable identity.** Any new auth (Cognito, Auth0, …) must store Google’s `sub` and join progress on it.

### A. Export D1

```bash
npx wrangler d1 export lwp-progress --remote --output=./backup/lwp-progress.sql
```

Keep periodic exports (or a small cron Worker) before you depend on paid traffic.

### B. Target: Postgres (RDS / Aurora / Supabase / Neon)

1. Create equivalent tables (Postgres types: `TEXT` → `TEXT`, timestamps can stay ISO strings or become `TIMESTAMPTZ`).
2. Load users and progress from the SQL dump (strip D1/SQLite pragmas; fix any dialect diffs).
3. Point a new API (Lambda + API Gateway, or any host) at Postgres.
4. Cut DNS / `VITE` API base only if the API leaves same-origin; prefer keeping `/api` behind the same domain with a reverse proxy so the SPA does not change.
5. Re-bind Google OAuth redirect URIs to the new callback URL.
6. Migrate sessions or force re-login once (acceptable; progress rows stay).

### C. Target: AWS serverless later

| Now (CF) | Later (AWS) |
| --- | --- |
| Google OAuth on Worker | Cognito User Pool + Google IdP (map `identities` / custom attr to `google_sub`) |
| D1 `progress.payload` | Same JSON in Postgres `JSONB` or DynamoDB item keyed by `google_sub` |
| Session cookie | Cognito tokens or your own cookie in front of API Gateway |

Cutover checklist:

1. Export D1; import into target DB; verify row counts and spot-check `google_sub`s.
2. Deploy new API reading/writing the same payload shape (`PUT` still union-merges).
3. Dual-run optional: read new DB, fall back to D1 — only if you need zero downtime.
4. Switch Google redirect + frontend to the new API (or proxy).
5. Leave D1 read-only for a week; then delete.

### D. What must not change

- Meaning of `google_sub`
- Progress JSON field names: `courses`, `completed`, `last`, `lastCourse`, `updatedAt`
- Merge rule: **union completions**; newer timestamp wins for `last` / `lastCourse`

If those stay stable, learners keep progress across hosts.

## Privacy

Signed-in accounts store email, name, picture URL (from Google) and progress on Cloudflare D1. Documented on `/privacy`. Visitors who never sign in keep progress only in the browser.

## File map

| Path | Role |
| --- | --- |
| `worker/index.js` | Fetch entry: `/api/*` vs static assets |
| `worker/api.js` | Route table |
| `worker/auth.js` | Google OAuth + sessions |
| `worker/progress.js` | Load / merge / save |
| `worker/migrations/` | D1 schema |
| `src/lib/auth.js` | Client session |
| `src/lib/sync.js` | Pull / push / merge with `progress.js` |
| `src/components/Account.jsx` | Sign in / out control |
