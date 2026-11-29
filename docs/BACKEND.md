# Backend: Google log-in and progress

A small Cloudflare Worker (`worker/index.js`) and a D1 database (`worker/migrations/`) sit behind `/api`. Everything else on
the site is still static files. The Worker does three things:

1. **Checks the Google log-in.** The browser sends Google's ID token to `POST /api/auth/google`. The Worker verifies its
   signature against Google's public keys, its audience (your client ID), its expiry and that the email is verified, then sets an
   `HttpOnly` session cookie (`lwp_session`, 30 days). Only a hash of the session token is stored.
2. **Keeps each learner's progress** (finished lessons and the last lesson opened in each course) so it follows them across devices.
3. **Ends the session** (`POST /api/logout`).

| Route | Needs log-in | What it does |
| --- | --- | --- |
| `POST /api/auth/google` | no | Verify a Google token, start a session, return the learner and their progress |
| `GET /api/me` | yes | The learner and their progress |
| `POST /api/progress` | yes | One event: `{ course, lesson, completed?, visited? }` |
| `POST /api/progress/sync` | yes | Add this browser's progress to the account (only ever adds) |
| `POST /api/logout` | no | End the session |
| `POST /api/dev-login` | no | Local development only (`DEV_LOGIN=1`): log in as any email, for `npm run api:test` |

## Switching it on

The front end only talks to the API when it is built with `VITE_BACKEND=1`. Without it the site works as before, with the log-in
kept in the browser (see `src/lib/auth.js`).

1. **Google Cloud:** create an OAuth client of type *Web application* (APIs and Services > Credentials). Add the site address
   (for example `https://learnwithpalla.in`) as an **Authorised JavaScript origin**, and `http://localhost:5173` for local work.
2. **Cloudflare:** in the Worker's *Settings > Variables and secrets* add `GOOGLE_CLIENT_ID` (runtime variable). In *Settings >
   Build > Variables* add the build variables `VITE_GOOGLE_CLIENT_ID` (the same ID) and `VITE_BACKEND=1`.
3. **Database:** the first deploy creates the `DB` binding from `wrangler.jsonc`. Apply the schema once:
   `npx wrangler d1 migrations apply learn-with-palla --remote`.
4. Deploy (push to `main`).

Do not set `DEV_LOGIN` anywhere except a local `.dev.vars` file.

## Running it locally

```sh
printf 'DEV_LOGIN=1\nGOOGLE_CLIENT_ID=your-id.apps.googleusercontent.com\n' > .dev.vars   # ignored by git
npm run db:local          # creates the local database
npm run api               # the Worker, on http://localhost:8787 (it also serves dist/ after a build)
npm run api:test          # 15 checks against it
VITE_BACKEND=1 VITE_GOOGLE_CLIENT_ID=your-id.apps.googleusercontent.com npm run dev   # the site, proxying /api to the Worker
```

If you change `worker/migrations/0001_init.sql` after applying it locally, delete the `.wrangler/` folder first, or add a new
numbered migration instead.

## What this does and does not protect

The session cookie proves who is logged in, and the progress API refuses anyone who is not. The lesson pages themselves are still
static files: the front end sends a learner who is not logged in to `/login`, but the files are not behind the Worker. To lock the
lesson files too, add their paths to `run_worker_first` in `wrangler.jsonc` and check the session in `worker/index.js` before
serving them from `env.ASSETS`. That costs a Worker run for every lesson request.

## Privacy

The Worker stores each learner's email address, name and profile photo link (from Google), their finished lessons and last lesson
opened, and a hash of their session token. The Privacy page describes this; update it if more is stored.
