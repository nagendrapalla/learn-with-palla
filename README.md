# Learn With Palla

Learn With Palla is a free learning portal, built with React and Vite. **Courses are reached by role:** `/courses` lists roles only; each role’s course list lives under its prefix (today `/analyst/courses`). Every course aims for about **80% hands-on practice and 20% theory**. Progress is keyed by course slug, so moving under `/analyst/` does not reset learner progress. Old flat course URLs (`/python/…`) redirect to `/analyst/…`.

## Courses (visible under `/analyst/courses`)
The data analyst route, in order. It is `data-analyst` in `src/data/paths.json`. The order is the order to learn in: foundations, SQL, Python, Pandas, BI, advanced analytics, domain skills, then AI (prompting and validation first, then AI-powered analytics, then agents), then the portfolio. `/analyst` redirects to `/analyst/courses`.

1. **Analytics Foundations: Thinking, Excel and Statistics** (`/analyst/analytics-foundations`), live roadmap
2. **SQL for Data Analysts** (`/analyst/sql-for-data-analysts`), live roadmap
3. **Python for AI** (`/analyst/python`), **open now**: 14 modules, lessons and projects
4. **Data Analysis with Pandas** (`/analyst/data-analysis-with-pandas`), coming soon
5. **Power BI, Metrics and Data Storytelling** (`/analyst/power-bi-and-storytelling`), coming soon
6. **Advanced Analytics: Experiments, Forecasting and Predictive Models** (`/analyst/advanced-analytics`), coming soon
7. **Domain Analytics: Product, Marketing, Finance and Operations** (`/analyst/domain-analytics`), coming soon
8. **Generative AI, Prompting and Validation for Analysts** (`/analyst/generative-ai-for-analysts`), coming soon
9. **AI-Powered SQL, Python and BI** (`/analyst/ai-powered-analytics`), coming soon
10. **Reporting Automation and AI Agents for Analysts** (`/analyst/ai-agents-for-analysts`), coming soon
11. **Analyst Portfolio, Job Preparation and Capstone** (`/analyst/analyst-portfolio-and-job-prep`), coming soon

Courses 1, 2 and 4 to 11 are roadmaps with no lessons written yet. Courses 1, 2, 4, 5 and 8 to 10 come from the old single "AI for Data Analysts" course (now hidden), split by module and de-duplicated; Advanced Analytics and Domain Analytics are new.

**No duplicate lessons.** `npm run catalogue` (and so `npm run build`) fails if two lessons or projects in the visible courses share a title or are near copies. Teach a concept once, where it is first needed; a later course applies it and links back instead of teaching it again.

## Design
Minimal: a white page, one ink colour, hairlines instead of boxes, and amber only as a small accent. There are no images or gradients. The home page, the Courses page, About and the course pages share a few pieces: the course list (`src/components/CourseList.jsx`), `page-head`, `section` and `split` blocks. The styles are in `styles.css`; its unused rules can be removed with a class-usage check, so do not leave dead styles behind.

## Hidden, not deleted
Everything else (AI for Data Analysts as one course, SQL Fundamentals, Software Architecture, Java, JavaScript, and the other roadmap courses) is **hidden**: it stays in the repository with its outline and lessons, but is not shown anywhere on the site and its address returns "not found".
- A course is hidden with `"hidden": true` on its entry in `src/data/catalogue.json`. Remove the flag to bring it back.
- A module is hidden with `"hidden": true` on its entry in the course's outline file (`src/data/courses/<slug>.json`). The Python course hides the modules the analyst role does not need this way.
- A learning path is hidden with `"hidden": true` in `src/data/paths.json`.

## Plans
The site has no plans page: it shows only the data analyst route. The earlier course and role plans are kept for reference in [`docs/archive/`](docs/archive/). The data analyst curriculum is in [`docs/data-analyst-2027/`](docs/data-analyst-2027/README.md). The standard for every course (including the 80/20 rule) is [`docs/curriculum/COURSE_STANDARDS.md`](docs/curriculum/COURSE_STANDARDS.md).

The portal is free for life. It has a role home (`/`), the data analyst course list (`/analyst/courses`; bare `/analyst` redirects there), course pages under `/analyst/<course>`, site-wide lesson search (`/search`), and an about page (`/about`). Lesson pages use a sidebar + content-window layout: the course outline and progress sit in the sidebar, the lesson in the content window, with a "Mark as complete" button and previous/next navigation.

Progress (completed lessons and the last lesson opened) is saved in the visitor's browser (`localStorage`). Optional **Sign in with Google** syncs that progress to Cloudflare D1 so it follows the learner across devices. See [`docs/AUTH_AND_SYNC.md`](docs/AUTH_AND_SYNC.md) for the API, D1 schema, local setup, and how to migrate off D1 later without losing `google_sub`-keyed progress.

**Lesson engine.** Architecture days can be authored as data and rendered by one reusable engine (`src/lesson-engine/`). A structured lesson is a file `src/content/architecture/day-NN.js` that follows the schema in `src/lesson-engine/schema.js`: standard sections (introduction, core concept, internals, approaches, trade-offs, case study, exercise, assessment; a lesson can use any subset, in that order) made of typed blocks such as diagrams, animated flows, sequence diagrams, comparisons, trade-off matrices, ADRs, case studies, exercises and a graded assessment. If a day has a structured file the engine renders it; every other day keeps using its HTML file in `src/content/lessons/`. Each section declares its `minutes`, which must add up to the lesson's `estimatedMinutes` (the schema check warns otherwise). Anything beyond the core path goes into an optional `deeper` block (closed by default and rendered only when opened), so a day can stay at about 15 minutes while still offering depth. Every lesson (Days 1 to 38) uses the engine in an article layout: a minimal header, one column of text with small figures, a floating "On this page" panel, and the quiz in a popup (`src/lesson-engine/ArticleLesson.jsx`, `article.css`, `article/figures.jsx`). A lesson has six sections (introduction, core concept, how it works, why it matters, in real projects, check yourself; about 13 minutes, no exercises). Day 1 and Day 2 are written directly in article blocks. Days 3 to 38 are written with the small helpers in `src/content/architecture/_kit.js` (`scene`, `step`, `q`) and turned into the article layout by `_article.js`, which draws each lesson's diagram as a static figure and turns interactive pieces (trees, simulators, matrices, comparisons) into lists and tables. The "In real projects" section is data in `_practice.js` (Days 1 to 10) and `_practice-11-37.js`: how the lesson helps on a real project, one documented real-world case shown in a dark highlighted block, and three things to try, with sources under "Further reading". Only add a case whose facts you have checked against a source. The classic layout (`StructuredLesson.jsx`, with animated flows and interactive blocks) is still available to any lesson that does not set `layout: "article"`. Quiz options are shuffled in a fixed order per lesson when it loads, so the right answer is not always in the same place. The older HTML lesson path in `src/lessons.js` is kept for any future day that is not yet converted. Per-lesson progress (finished sections, bookmarks, quiz answers, reflections) is saved in the browser only, and finishing every section of a lesson marks the day complete.

Code layout: `src/pages/` (pages), `src/components/` (header, footer, lesson shell, course cards and outline), `src/lib/` (curriculum data helpers, progress store, theme), and `styles.css` (all styling; light by default, with a dark theme switch).

## Run it locally
Install dependencies with `npm install`, then start the site with `npm run dev` and open **http://127.0.0.1:5173/** (Vite binds to `127.0.0.1` so Google login matches the local OAuth redirect).

Create a production build with `npm run build` and serve it locally with `npm run preview`.

### Google login + sync (optional)
1. Create D1 and set `database_id` in `wrangler.jsonc` (`npx wrangler d1 create lwp-progress`).
2. Copy `.dev.vars.example` → `.dev.vars` and `.env.example` → `.env` (`VITE_AUTH_ENABLED=true`).
3. In Google Cloud, add redirect URI `http://127.0.0.1:5173/api/auth/callback`.
4. `npm run db:migrate:local`, then `npm run dev:local` (or `dev:api` + `dev` in two terminals).
5. Open **http://127.0.0.1:5173/** — not `:8787` (API only) and not `localhost` (breaks OAuth cookies).
6. Full steps, secrets, and **future migration off Cloudflare/D1**: [`docs/AUTH_AND_SYNC.md`](docs/AUTH_AND_SYNC.md).

## URLs and SEO
URLs follow `/<role>/<course-name>/<page-title>` for live roles:

| Page | URL |
| --- | --- |
| Portal | `/` |
| Courses (roles only) | `/courses` |
| Analyst courses | `/analyst/courses` (`/analyst` redirects here) |
| A course | `/analyst/python` |
| A lesson | `/analyst/python/what-python-is-and-why-so-many-people-use-it` |

The lesson part is made from the lesson title (`slugify` in `src/lib/courseBuilder.js`), so a new lesson gets its URL as soon as it is added to `src/data/curriculum.json`. Old addresses (`/day-01.html`, `/learning-path`) redirect to the new ones.

- **`src/lib/seo.js`** builds, for each kind of page, the title (about 60 characters), a description made of whole sentences (about 160 characters), the canonical URL, `hreflang`, robots directives (`max-image-preview`, `max-snippet`), Open Graph and Twitter tags (large image card), and JSON-LD structured data: `WebSite` with a search action, `Organization`, `CollectionPage`, `Course` (free offer, course instance and the list of lessons), `ItemList`, `AboutPage`, `Article` (with the topic, keywords and what the lesson teaches, as a `LearningResource`) and `BreadcrumbList`. Pages call `useSeo(...)`. Search results and the 404 page are `noindex`, and `/search` is not blocked in `robots.txt` so crawlers can see that.
- **`npm run seo:assets`** (`scripts/seo-assets.mjs`) draws a 1200 x 630 social card for the home page, each course, each module (every page of a module shares its card) and each Software Architecture lesson into `public/og/`, and removes cards no page uses, plus the favicons and `site.webmanifest`, using headless Chrome. The files are committed, so a normal build does not need Chrome. Run it again after adding a module or changing a title.
- **`npm run build`** runs `vite build`, then `scripts/prerender.mjs`. That writes a real HTML file for every public URL (`dist/<path>/index.html`) with its own head tags and a plain-text summary with links in `<noscript>`, plus `sitemap.xml` (with page images), `robots.txt`, `404.html` and small redirect pages for the old addresses. It also audits every page and prints a warning for a missing, duplicate or over-long title or description, or a missing social image. It works on any static host without rewrite rules; if you add one, rewrite unknown paths to `index.html` (or `404.html`) so the router can render them.
- **Set `VITE_SITE_URL`** (see `.env.example`) where the site is built, for example `VITE_SITE_URL=https://example.com npm run build`. Without it, canonical links, social URLs, structured data and `sitemap.xml` are skipped, and the build says so.

## Analytics
Google Analytics 4 is built in and runs in production builds with the Measurement ID `G-W8CP0900PZ`, so there is nothing to configure. To use another property, set `VITE_GA_MEASUREMENT_ID`. To load a Google Tag Manager container instead, set `VITE_GTM_ID=GTM-XXXXXXX`; only one of the two runs, so nothing is counted twice.

`src/lib/analytics.js` loads Google's script only in a production build, never on localhost, and **only after the visitor clicks Accept** on the cookie banner (`src/components/Consent.jsx`). Until then nothing is requested from Google and no cookie is set. Decline keeps it that way. The choice is stored in the browser (`lwp-consent`) and can be changed from "Cookie settings" in the footer or sidebar, which also removes the Google Analytics cookies when someone declines. `/privacy` explains what is collected. The site is a single-page app, so on every route change it sends a `page_view` with the page path, URL and title (the path only, never the query string). In Tag Manager mode it pushes a `virtual_page_view` event to the data layer instead. `trackEvent(name, params)` sends custom events either way. Every page view carries `content_group` (Lesson, Course, Courses, Home, About, Search), and lesson pages add `course`, `lesson_day` and `lesson_title`, so the reports can rank every lesson. The site also sends `share` (with the method), `lesson_complete` and `quiz_submit` (with the score).

## Deploying
The site deploys to Cloudflare as a Worker with static assets, built from GitHub (build command `npm run build`, deploy command `npx wrangler deploy`, production branch `main`). `wrangler.jsonc` points at `dist`, returns real 404s and drops trailing slashes. Set `VITE_SITE_URL` as a **build** variable. See `docs/CLOUDFLARE_DEPLOYMENT.md` for the exact settings, the security headers, the custom domain steps for `learnwithpalla.in`, rollback and troubleshooting.
