# Learn With Palla

Learn With Palla is a free learning portal for software and AI, built with React and Vite. Courses cover programming, software architecture and AI engineering, with short lessons, hands-on practice and projects.

## Courses
- **60 Days of Software Architecture** (`/software-architecture`): available now, with 38 of 60 lessons published.
- **Complete Python Programming** (`/python`): available now. 34 modules in three levels, with 162 lessons and 26 projects.
- **Complete Core Java** (`/java`): available now. 32 modules in three levels, with 143 lessons and 26 projects.
- **JavaScript** has no content yet and is listed as "Coming soon" (it is `announced` in `src/data/catalogue.json`).

The full plan, with every course, its prerequisites, the learning paths, the course standards and the order of publishing, is in [`docs/curriculum/`](docs/curriculum/README.md). What the platform itself must become to hold them all (build size, catalogue, search, verification) is in [`docs/PLATFORM_PLAN.md`](docs/PLATFORM_PLAN.md). It is the source of truth for what the platform will teach; `src/data/catalogue.json` is what is live.

The portal is free and needs no account. It has a home page (`/`), a course catalog with search (`/courses`), a course page with the full curriculum (`/learning-path`), site-wide lesson search (`/search`), and an about page (`/about`). Lesson pages use a sidebar + content-window layout: the course outline and progress sit in the sidebar, the lesson in the content window, with a "Mark as complete" button and previous/next navigation.

Progress (completed lessons and the last lesson opened) is saved only in the visitor's browser (`localStorage`); there are no accounts or servers. Lesson source files live in `src/content/lessons/` and are rendered through the React lesson routes.

**Lesson engine.** Architecture days can be authored as data and rendered by one reusable engine (`src/lesson-engine/`). A structured lesson is a file `src/content/architecture/day-NN.js` that follows the schema in `src/lesson-engine/schema.js`: standard sections (introduction, core concept, internals, approaches, trade-offs, case study, exercise, assessment; a lesson can use any subset, in that order) made of typed blocks such as diagrams, animated flows, sequence diagrams, comparisons, trade-off matrices, ADRs, case studies, exercises and a graded assessment. If a day has a structured file the engine renders it; every other day keeps using its HTML file in `src/content/lessons/`. Each section declares its `minutes`, which must add up to the lesson's `estimatedMinutes` (the schema check warns otherwise). Anything beyond the core path goes into an optional `deeper` block (closed by default and rendered only when opened), so a day can stay at about 15 minutes while still offering depth. Every lesson (Days 1 to 38) uses the engine in an article layout: a minimal header, one column of text with small figures, a floating "On this page" panel, and the quiz in a popup (`src/lesson-engine/ArticleLesson.jsx`, `article.css`, `article/figures.jsx`). A lesson has six sections (introduction, core concept, how it works, why it matters, in real projects, check yourself; about 13 minutes, no exercises). Day 1 and Day 2 are written directly in article blocks. Days 3 to 38 are written with the small helpers in `src/content/architecture/_kit.js` (`scene`, `step`, `q`) and turned into the article layout by `_article.js`, which draws each lesson's diagram as a static figure and turns interactive pieces (trees, simulators, matrices, comparisons) into lists and tables. The "In real projects" section is data in `_practice.js` (Days 1 to 10) and `_practice-11-37.js`: how the lesson helps on a real project, one documented real-world case shown in a dark highlighted block, and three things to try, with sources under "Further reading". Only add a case whose facts you have checked against a source. The classic layout (`StructuredLesson.jsx`, with animated flows and interactive blocks) is still available to any lesson that does not set `layout: "article"`. Quiz options are shuffled in a fixed order per lesson when it loads, so the right answer is not always in the same place. The older HTML lesson path in `src/lessons.js` is kept for any future day that is not yet converted. Per-lesson progress (finished sections, bookmarks, quiz answers, reflections) is saved in the browser only, and finishing every section of a lesson marks the day complete.

Code layout: `src/pages/` (pages), `src/components/` (header, footer, lesson shell, course cards and outline), `src/lib/` (curriculum data helpers, progress store, theme), and `styles.css` (all styling; light by default, with a dark theme switch).

## Run it locally
Install dependencies with `npm install`, then start the development server with `npm run dev`.

Create a production build with `npm run build` and serve it locally with `npm run preview`.

## URLs and SEO
URLs follow `/<course-name>/<page-title>`:

| Page | URL |
| --- | --- |
| Home | `/` |
| All courses | `/courses` |
| A course | `/software-architecture` |
| A lesson | `/software-architecture/think-like-a-software-architect` |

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
