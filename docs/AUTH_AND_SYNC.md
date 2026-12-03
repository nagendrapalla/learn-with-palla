# Auth and progress sync

<p align="center">
  <strong>Optional Google sign-in</strong> — progress follows the learner across devices.
</p>

<p align="center">
  <img alt="Optional" src="https://img.shields.io/badge/feature-optional-0ea5e9?style=flat-square" />
  <img alt="Google OAuth" src="https://img.shields.io/badge/login-Google%20OAuth-4285F4?style=flat-square&logo=google&logoColor=white" />
  <img alt="D1" src="https://img.shields.io/badge/storage-Cloudflare%20D1-f38020?style=flat-square&logo=cloudflare&logoColor=white" />
  <img alt="Local first" src="https://img.shields.io/badge/local--first-yes-16a34a?style=flat-square" />
</p>

---

## Status

| Piece | Choice | Why |
| --- | --- | --- |
| 🔐 Login | Google OAuth 2.0 on the Worker | Secret stays off the browser |
| 🍪 Session | HttpOnly `lwp_session` cookie | XSS cannot read the token |
| 🗄️ Storage | Cloudflare D1 | Free tier; SQL export later |
| 🔀 Merge | Union of completed IDs | Phone + laptop both keep progress |

Identity key is Google’s stable `sub` — keep that if you leave D1.

---

## Setup

| Step | Action |
| :-: | --- |
| 1️⃣ | Create D1 (`npx wrangler d1 create lwp-progress`) → put `database_id` in `wrangler.jsonc` |
| 2️⃣ | Migrate: `npm run db:migrate:local` / `npm run db:migrate:remote` |
| 3️⃣ | Google OAuth redirects: production + `http://127.0.0.1:5173/api/auth/callback` |
| 4️⃣ | Secrets: `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `SESSION_SECRET` |
| 5️⃣ | Frontend: `VITE_AUTH_ENABLED=true` · run `npm run dev:local` at **127.0.0.1:5173** |

---

## API

| Method | Path | Notes |
| --- | --- | --- |
| `GET` | `/api/auth/google` | Start OAuth (`?next=` optional) |
| `GET` | `/api/auth/callback` | Finish OAuth, set cookie |
| `POST` | `/api/auth/logout` | Clear session |
| `GET` | `/api/me` | Current user or `401` |
| `GET` / `PUT` | `/api/progress` | Load / merge / save |
| `GET` | `/api/health` | `{ ok: true }` |

---

## Sync behaviour

| | |
| --- | --- |
| 👤 Unsigned | Progress in `localStorage` only |
| 🔑 Sign in | Pull → merge → push |
| 💾 Signed in | Debounced push on changes |
| 🚪 Sign out | Cookie cleared; local copy stays |

---

## Migrate later

Export with `npm run db:export:remote`. Keep `google_sub` and the progress JSON shape (`courses`, `completed`, `last`, `lastCourse`, `updatedAt`) unchanged.

| Path | Role |
| --- | --- |
| 🧩 `worker/auth.js` | OAuth + sessions |
| 📦 `worker/progress.js` | Load / merge / save |
| 💻 `src/lib/auth.js` · `sync.js` | Client |
