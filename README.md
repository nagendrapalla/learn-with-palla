# Learn With Palla

<p align="center">
  <a href="https://learnwithpalla.in"><img src="public/brand/learn-with-palla-lockup-on-light.png" alt="Learn With Palla" width="280" /></a>
</p>

<p align="center">
  <strong>Free, role-based learning</strong> — short lessons, serious practice, no paywall.
</p>

<p align="center">
  <a href="https://learnwithpalla.in"><img alt="Live" src="https://img.shields.io/badge/site-live-22c55e?style=flat-square" /></a>
  <a href="https://learnwithpalla.in/analyst/courses"><img alt="Free forever" src="https://img.shields.io/badge/price-free%20forever-0ea5e9?style=flat-square" /></a>
  <a href="https://learnwithpalla.in/courses"><img alt="Data analyst open" src="https://img.shields.io/badge/data%20analyst-open-16a34a?style=flat-square" /></a>
  <a href="https://github.com/nagendrapalla/learn-with-palla/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/nagendrapalla/learn-with-palla/actions/workflows/ci.yml/badge.svg?style=flat-square" /></a>
  <img alt="React" src="https://img.shields.io/badge/React-19-61dafb?style=flat-square&logo=react&logoColor=black" />
  <img alt="Vite" src="https://img.shields.io/badge/Vite-6-646cff?style=flat-square&logo=vite&logoColor=white" />
  <img alt="Cloudflare" src="https://img.shields.io/badge/Cloudflare-Workers-f38020?style=flat-square&logo=cloudflare&logoColor=white" />
</p>

<p align="center">
  <a href="https://learnwithpalla.in">Website</a> ·
  <a href="https://learnwithpalla.in/courses">Courses by role</a> ·
  <a href="https://learnwithpalla.in/analyst/courses">Analyst path</a> ·
  <a href="https://learnwithpalla.in/about">About</a>
</p>

---

## Status

| Area | State | Notes |
| --- | --- | --- |
| 🌐 Site | ![Live](https://img.shields.io/badge/live-22c55e?style=flat-square) | Production at [learnwithpalla.in](https://learnwithpalla.in) |
| 🧭 Data analyst | ![Open](https://img.shields.io/badge/open-16a34a?style=flat-square) | Full route at [`/analyst/courses`](https://learnwithpalla.in/analyst/courses) |
| 📗 Foundations · SQL · Python | ![Open](https://img.shields.io/badge/open-16a34a?style=flat-square) | Lessons, projects, and interview prep live |
| 🧑‍💻 Other roles | ![Coming soon](https://img.shields.io/badge/coming%20soon-64748b?style=flat-square) | Engineer, architect, data scientist, ML |

---

## What you get

| | |
| --- | --- |
| 🎯 **Role-first paths** | Pick a role, then follow the ordered course route |
| 🛠️ **~80% practice** | Lessons built around doing, not only reading |
| 💾 **Progress that sticks** | Saved in the browser; optional Google sync across devices |
| 🔓 **Free for life** | No plans, no upsells, no locked lessons |
| 🔍 **Site-wide search** | Find lessons across the live catalogue |

---

## Analyst route

Courses under `/analyst/courses`, in learning order (`src/data/paths.json`).

| # | Course | Status |
| :-: | --- | --- |
| 01 | Analytics Foundations | ![Open](https://img.shields.io/badge/open-16a34a?style=flat-square) |
| 02 | SQL for Data Analysts | ![Open](https://img.shields.io/badge/open-16a34a?style=flat-square) |
| 03 | Python for AI | ![Open](https://img.shields.io/badge/open-16a34a?style=flat-square) |
| 04 | Data Analysis with Pandas | ![Soon](https://img.shields.io/badge/soon-64748b?style=flat-square) |
| 05 | Power BI, Metrics and Storytelling | ![Soon](https://img.shields.io/badge/soon-64748b?style=flat-square) |
| 06 | Advanced Analytics | ![Soon](https://img.shields.io/badge/soon-64748b?style=flat-square) |
| 07 | Domain Analytics | ![Soon](https://img.shields.io/badge/soon-64748b?style=flat-square) |
| 08 | Generative AI for Analysts | ![Soon](https://img.shields.io/badge/soon-64748b?style=flat-square) |
| 09 | AI-Powered Analytics | ![Soon](https://img.shields.io/badge/soon-64748b?style=flat-square) |
| 10 | AI Agents for Analysts | ![Soon](https://img.shields.io/badge/soon-64748b?style=flat-square) |
| 11 | Portfolio and Job Prep | ![Soon](https://img.shields.io/badge/soon-64748b?style=flat-square) |

Curriculum standards: [`docs/curriculum/COURSE_STANDARDS.md`](docs/curriculum/COURSE_STANDARDS.md)

---

## Quick start

```bash
npm install
npm run dev
```

Open **http://127.0.0.1:5173/** — Vite binds to `127.0.0.1` so Google OAuth matches the local redirect.

```bash
npm run build    # production build + prerender
npm run preview  # serve dist locally
npm run check    # site integrity checks
```

<details>
<summary><strong>Optional — Google sign-in + progress sync</strong></summary>

1. Create D1 and set `database_id` in `wrangler.jsonc`
2. Copy `.dev.vars.example` → `.dev.vars` and `.env.example` → `.env`
3. Add Google redirect URI `http://127.0.0.1:5173/api/auth/callback`
4. Run `npm run db:migrate:local`, then `npm run dev:local`

Full guide: [`docs/AUTH_AND_SYNC.md`](docs/AUTH_AND_SYNC.md)

</details>

---

## Stack

| Layer | Choice |
| --- | --- |
| UI | React 19 + Vite 6 |
| Routing | React Router |
| Hosting | Cloudflare Workers + static assets |
| Progress sync | Cloudflare D1 (optional) |
| Branch | `main` → production |

Deploy notes: [`docs/CLOUDFLARE_DEPLOYMENT.md`](docs/CLOUDFLARE_DEPLOYMENT.md) · set `VITE_SITE_URL` as a build variable.

---

## Docs

| Doc | Covers |
| --- | --- |
| [`docs/AUTH_AND_SYNC.md`](docs/AUTH_AND_SYNC.md) | Google login, D1 sync, migration |
| [`docs/CLOUDFLARE_DEPLOYMENT.md`](docs/CLOUDFLARE_DEPLOYMENT.md) | Hosting, headers, domain |
| [`docs/curriculum/COURSE_STANDARDS.md`](docs/curriculum/COURSE_STANDARDS.md) | How every course is built |
| [`docs/data-analyst-2027/README.md`](docs/data-analyst-2027/README.md) | Analyst curriculum plan |
| [`docs/archive/README.md`](docs/archive/README.md) | Older plans kept for reference |

> Courses marked `"hidden": true` in the catalogue or paths stay in the repo but are not shown on the site.
