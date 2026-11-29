# Accounts, progress sync and the admin dashboard

An optional layer on top of the static site. Without it the site works as before and progress stays in the browser. With it, a learner signs in by email link and their progress, role, streak and certificates follow them across devices.

## How it fits together

- `worker/index.js` is a Cloudflare Worker. It runs first only for `/api/*` (`run_worker_first` in `wrangler.jsonc`); every other address is served straight from the static assets, so the site cannot be taken down by an API fault.
- The database is Cloudflare D1. The schema is `worker/migrations/0001_init.sql`: users, login tokens, sessions, progress, resume points, role enrolments, daily activity, certificates.
- If the database is not set up, the API answers 503 and the site hides the Sign in link and keeps working locally.
- `src/lib/account.js` holds the signed-in learner. After sign-in it sends this browser's finished lessons to the server and takes the account's down; afterwards every completion or visit is sent as a small event. Finished lessons are only ever added by a sync, never removed, so nobody loses progress by signing in on a second device.

## Security choices

- Sign-in links and session tokens are random, stored only as SHA-256 hashes, and a link works once (deleted on use). Links expire in 15 minutes; sessions last 30 days.
- The link opens `/sign-in?token=…` and the page posts it, so mail scanners that fetch links cannot use them up.
- Cookie `lwp_session` is `HttpOnly`, `SameSite=Lax`, `Secure` on https. Changes must be JSON posts from this site's own origin.
- At most 5 sign-in links per email per hour. All input is validated; certificates are issued only after the server sees every lesson of the course finished (`worker/course-lessons.json`, written by `npm run build`).
- Admin access is the `ADMIN_EMAILS` secret, checked on every request. It is never stored in the repository.
- A learner can delete their account; all their rows are removed.

## Set it up (once)

1. Create the database and apply the schema:
   `npx wrangler d1 create learn-with-palla` (or let the first deploy create it), then
   `npx wrangler d1 migrations apply learn-with-palla --remote`.
2. Email: create a Resend account, verify your sending domain, and set
   `npx wrangler secret put RESEND_API_KEY` and `npx wrangler secret put MAIL_FROM` (for example `Learn With Palla <login@yourdomain>`).
3. Admin: `npx wrangler secret put ADMIN_EMAILS` with your address (comma-separated for more).
4. Deploy as usual.

## Develop locally

```
npm run db:local          # create the local database
# .dev.vars (not committed):  DEV_LOGIN=1  and  ADMIN_EMAILS=admin@example.test
npm run build && npx wrangler dev --port 8787
npm run api:test          # 30 checks against the running Worker
```

With `DEV_LOGIN=1` and no email key, the sign-in page shows the link instead of emailing it. Never set `DEV_LOGIN` in production.

## Next steps

Sign in with Google, per-lesson time and quiz scores, cohort and team views, data export, and email reminders for streaks.
