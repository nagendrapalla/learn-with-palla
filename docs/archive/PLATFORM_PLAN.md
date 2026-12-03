# Platform plan: one place to learn software development and AI

<p align="center">
  <strong>Archived reference — not used by the live site.</strong>
</p>

<p align="center">
  <img alt="badge" src="https://img.shields.io/badge/status-archived-64748b?style=flat-square" />
  <img alt="badge" src="https://img.shields.io/badge/site-not%20used-dc2626?style=flat-square" />
</p>

---

The goal is a single free portal where someone can go from their first program to designing production AI
systems, with a clear order, no account and no cost. [`docs/curriculum/`](curriculum/README.md) says *what* the
courses are. This document says what the *platform* has to become to hold them, in what order, and what to
measure so that problems show up before they hurt.

It is a plan only. No application code changes with it.

## 1. Where the platform stands

Measured from a production build of `main` once Java was added (three Published courses):

| Fact | Today |
| --- | --- |
| Pages | 595: Python 288, Java 264, and the Architecture course and site pages |
| Files in the deployed folder | 939: 637 HTML, 118 JavaScript files, 112 social-card images, 58 practice packs, and a few others. It was 1,901 before cards moved to one per module and lesson code to one file per module |
| Files per page | about 1.6 (it was 3.2) |
| Size | 26 MB deployed, of which 7.9 MB is the social cards (it was 65 MB with 47 MB of cards). The repository's history grew by 18 MB when the Java cards were committed, and that stays in the history |
| Build time | about 3 seconds for the full build, prerender and SEO audit |
| Main JavaScript bundle | 229 KB (60 KB compressed). It was 154 KB before Java. It was 229 KB while every course outline shipped inside it. Since W2 (first part) it is 83 KB (25 KB compressed) and each outline loads only on that course's pages |
| Lesson content | Loaded on demand, one file per module (Python and Java: 66 files, about 23 KB compressed each on average, the largest 66 KB). Python's lesson source is 3.5 MB |
| Learner progress | Saved in the browser only. No accounts, no server |
| Verification | The Python verifier runs 6,514 checks on three Python versions, and the Java verifier 1,407 checks. CI runs the build, the site check, a browser render check (a sample of every kind of page) and the Python verifier (on one version) on every pull request, and the Java verifier on JDK 21 and 25 when Java content changes |
| Hosting | Cloudflare Workers static assets. The limits are 20,000 files per version on the free plan and 100,000 on the paid plan, and 25 MiB per file ([Cloudflare limits](https://developers.cloudflare.com/workers/platform/limits)) |

What the plan has to deal with is the gap between three courses and the 92 in the catalogue.

### The file-count limit is the first wall

The deployed folder must stay under the file limit. The two figures below are estimates, and they assume the
courses are as big as stated.

| Scenario | Pages | Files at today's 3.2 per page | Files at about 1.2 per page (see W1) |
| --- | --- | --- | --- |
| Every course is as large as Python or Java (about 290 pages) | about 18,300 | about 58,500 | about 21,900 |
| Average course is about 150 pages | about 9,500 | about 30,200 | about 11,300 |

At today's rate even the smaller scenario passes the 20,000-file free limit, at around 6,200 pages, which is
about 21 courses of Python or Java size. With three courses published the site is at 1,424 files. The hosting decision is made: **stay on Cloudflare's free plan for as long
as it supports the site, then move to AWS** (W10). So the plan reduces files per page to stay on the free plan
as long as possible, and prepares the move so that it is not rushed when the limit gets close.

## 2. Principles

1. **Free, and no account needed to learn.** Anything that needs a server, an account or a paid key is
   optional, never required to finish a course.
2. **Static first.** Every page is a prerendered file. That keeps hosting cheap and pages fast, and it is the
   reason search engines see everything.
3. **One source of truth.** A course exists as data. The catalogue page, sitemap, paths, status, search and
   prerequisites are all generated from that data. Nothing is listed by hand in two places.
4. **Verified content.** What a lesson shows is real. The way of proving it differs by course, but the rule does
   not (see W5).
5. **Scale by tripwire.** Each limit has a number, CI measures it, and the work is done *before* the number
   is reached (see section 5).
6. **Existing courses never break.** Architecture and Python URLs, progress and lesson IDs stay as they are.
7. **Portable hosting.** The site is plain static files, and the few rules that belong to a host are kept in
   one host-neutral place, so changing host is a build setting and not a rewrite (W10).

## 3. Workstreams

Each workstream has a goal, the work, and what "done" means. They are ordered by dependency, and the
sequencing in section 4 says when each is needed.

### W1. Build output that scales

Goal: the deployed folder stays well under the file limit at 92 courses.

- **Social cards per page are a third of all files and most of the size.** 595 cards are 47 MB. At 10,000 pages
  they would be about 800 MB and would make the repository unmanageable. Move to cards per course and per
  module (the lesson pages share their module's card), or draw them at build time and do not commit them.
  Either way the cards stop being one file and one committed image per lesson.
- **JavaScript chunks per lesson are another third.** Group lesson content into one chunk per module, so a
  module opens with one request and the file count drops by about a hundred for each Python-sized course.
- **Practice packs** are small. Keep them per lesson only where a lesson has exercises.
- Add a check that fails the build when the number of files passes a stated budget (section 5).
- The aim is to stay on Cloudflare's free plan as long as it fits, so these savings buy time. They do not
  remove the limit, and the move to AWS in W10 is what does.

Done: the build measures its own file count against the budget, and the estimate for the courses that are
Published or in progress stays under it.

**Status.**
- Cards per module: built. Pages of a module share the module's card (`python--m07`, `java--start`), and
  `npm run seo:assets` removes cards no page uses. Software Architecture keeps one card per lesson, set by
  `"cards": "page"` in its catalogue entry. 595 cards became 112 and the deployed folder went from 1,901 to
  1,424 files and from 65 MB to 26 MB. A lesson shared on a social network now shows its module's card.
- The file budget check: built. `npm run check` prints the file count and the largest file, warns at 12,000
  files and fails at 18,000 files or any file over 20 MiB.
- JavaScript chunks per module: built. `vite.config.js` puts the pages of a module (`src/content/<course>/mNN-*.js`) in one file, so a new course that follows the naming needs no setup. The JavaScript files went from 603 to 118 and the deployed folder from 1,424 to 939 files. Opening a lesson loads its whole module (23 KB compressed on average), and the other lessons of that module then open with no download. The largest is Java module 31 at 66 KB compressed. Software Architecture lessons (`day-NN.js`) stay one file each.

### W2. A data-driven course registry

Goal: adding a course means adding data, not editing application code.

Today `src/lib/curriculum.js` builds each course by hand and also keeps a separate hand-written list of
announced courses. Course outlines are imported directly, so all of them ship in the main bundle: Python's
outline alone is 109 KB uncompressed, and 92 of them would be several megabytes loaded on the first visit.

- **Split the catalogue from the outline.** A small index (slug, title, track, level range, status, summary,
  lesson count) loads everywhere. A course's full outline loads only on that course's pages.
- **Move the plan into data.** Tracks, courses, prerequisites, paths and phases become data files
  (`tracks`, `courses`, `paths`), validated by a schema. `docs/curriculum/` is then the explanation of that data and
  not a second copy of it. A check fails if the data and the docs disagree on a course ID or status.
- **Course status lives in one place.** The "Coming soon" list, the sitemap, the catalogue and the roadmap
  all read it. The hand-written `announced` list goes away.
- **A scaffold command** creates a new course: its data file, its content folder and its test stub, from the
  standard structure in `docs/curriculum/COURSE_STANDARDS.md`.

Done: a new course can be added and made live by adding data and content only, and the main bundle does not
grow with the number of courses.

**Status.** The first part is built: the catalogue and outlines are split, the "announced" list is gone, status
lives in one file, and `npm run new-course` scaffolds a course.

- `src/data/catalogue.json` lists every course with its status (`live`, `soon` or `announced`). It is the one
  place the site, the sitemap, the roadmap pages and the "Coming soon" list read.
- `src/data/catalogue-index.json` holds the counts the site shows before an outline has loaded, and the lesson
  titles two courses share. `npm run catalogue` writes it, `npm run build` rewrites it, and CI runs
  `npm run catalogue -- --check`, so a stale copy fails the build.
- `src/lib/courseBuilder.js` builds a course from its entry and outline. `src/lib/curriculum.js` is the
  catalogue plus on-demand loading (`loadCourse`, and the `useCourse` hook in `src/lib/useCourse.js`).
  `src/lib/allCourses.js` loads every outline at build time for prerender and the social cards.
- The home page loads only the Software Architecture outline, the courses page none, a course page its own, and
  search all of them (when someone searches). A learner with progress in a course loads that course's outline to
  find where they stopped.
- Content globs are generic (`src/content/*/*.js`), so a new course needs no code change.

Not built yet: tracks, prerequisites, paths and phases as data (this part of W2 waits for W3), and the check that
the docs and the data agree on course IDs and status.

### W3. Discovery and navigation for 60+ courses

Goal: a visitor finds the right course, and the right order, in under a minute.

A flat course list works for two courses and does not work for sixty-four. The catalogue needs:

- **Tracks** as the top-level structure, with the eight tracks as landing pages, each showing its courses in
  recommended order with status badges.
- **Learning-path pages** (A to D in `LEARNING_PATHS.md`, and more as they are added), showing the
  steps, which are open, and where the learner is, from their saved progress.
- **A prerequisite view** on every course page: mandatory and recommended, linked, with a note when a
  prerequisite is not yet published.
- **Filters and search** by track, level and status over the catalogue, and search over lessons. Today's search
  must be checked for scale: at ten thousand lessons the index has to be built ahead of time and loaded in
  parts, and it cannot be one file read in full.
- **"Where do I start?"** A short skill questionnaire that points to a path and an entry course, so a
  newcomer and an experienced engineer are not shown the same front page.
- **Next steps.** At the end of a course, the courses it unlocks, computed from the prerequisite data.

Done: from the home page, a learner can reach any course in three clicks and can see their path's progress.

### W4. Learner state without accounts

Goal: a learner's progress survives across a long journey of many courses.

Progress is saved in the browser. For a portal where a journey might span dozens of courses and several
years, that is fragile: clearing the browser, or switching device, loses everything.

- **Export and import** progress as a small file. This keeps the no-account model and removes the worst
  failure. It is cheap, and it comes first.
- **Path and track dashboards** built from the saved progress ("12 of 40 lessons in Path B").
- **Optional accounts** are a decision, not a given. They need a server, a database, privacy handling, and
  somewhere to run them, and they would end the "static and free" model. Do not build them until there is
  evidence that learners lose progress or ask for sync. If they are built, they are optional, and learning
  without one keeps working. This is open decision D3 below.

Done: a learner can move their progress to another browser without an account.

### W5. Verification that scales to every kind of course

Goal: "real output only" holds for 92 courses, not just Python.

Python's verifier runs every code block on three interpreters. That cannot be copied unchanged, and it cannot
be run in full on every pull request at 92 courses. The plan:

- **A shared verifier framework** with one runner per kind of course, all reporting the same way: a Java runner
  (compile and run on the supported JDKs), a JavaScript and Node runner, a SQL runner (against the real
  databases the course teaches, so MySQL lessons are checked on MySQL and not on a stand-in), a framework runner
  that builds and starts the example project, and a Python runner (existing).
- **AI courses cannot always be exact.** Model output changes between runs and between model versions. The
  rule for Tracks 5 and 6: examples that must be exact use a fixed fake model or recorded responses, so they
  are checked exactly; examples that show real model behaviour are recorded with the model and version used,
  are labelled as examples and not as guaranteed output, and are re-checked when that model changes.
  Lessons must be possible to follow **without a paid API key**, using the fake model, a local model, or the
  recorded responses.
- **Run what changed.** CI verifies only the courses a pull request touches (path filters). A full
  verification of everything runs on a schedule and whenever a language or tool releases a new version.
- **Freshness.** AI and framework content ages quickly. Each course records what it was checked against
  (versions, not dates) in its data. A lesson that cites a version shows which one. A scheduled job lists
  courses whose checked-against versions are behind the current release, so they are reviewed on purpose.
- **Lesson standards as checks.** The sixteen elements in `COURSE_STANDARDS.md` become a lint over the course
  data: a course missing an assessment, a capstone or its prerequisites list fails its check.

Done: every course kind has a runner, CI time stays flat as courses are added, and a stale course is
reported without anyone having to remember it.

### W6. Learning-experience features the curriculum needs

Goal: the platform can teach every track well. This is the list of gaps found in
`docs/curriculum/COURSE_STANDARDS.md`, with the order they are needed.

| Capability | Needed by | Plan |
| --- | --- | --- |
| Equation rendering | Track 4 (Mathematics, ML, Deep Learning), parts of Track 5 | Choose a typesetting approach that prerenders to static HTML, so it needs no runtime script. Decide before T4-01 |
| In-browser code running | All programming tracks | See decision D4. A browser-side runner for JavaScript and SQL is cheap and safe. Python is possible in the browser with limits (no threads, sockets or system calls, so Modules 25 to 29 stay on the learner's computer). Java and the frameworks need the learner's own machine or an external service |
| More diagram types | T3-04 (class diagrams), T2-05 and T3-03 (data models), T4-04 (neural networks), T6 (reference architectures) | Check whether the existing `diagram`, `flow` and `sequence` blocks can express them before adding new ones |
| Datasets and notebooks | Tracks 4 and 5 | Datasets as downloadable practice packs, with a size budget. Notebooks are a format decision |
| Interactive visualizations | Deep Learning, ML | Small client-side demos (for example a training curve the learner can adjust), built with the same block mechanism |
| Reference sheets | Every track | One-page summaries that the course can link to and learners can print |

### W7. Search visibility at ten thousand pages

Goal: the portal ranks, because it has real, linked, non-duplicated content.

- **Sitemaps** beyond Google's limit of 50,000 URLs per file need a sitemap index. Not urgent at this size,
  but the builder should split by course so each course has its own sitemap file.
- **Unique titles and descriptions** are already audited at build. Keep that audit and make it fail the build
  for any course that adds duplicates, as the Python go-live needed fixing.
- **Internal links.** Tracks, paths, prerequisite links and "next course" links give search engines (and
  learners) the structure between courses. Check how much the pages link across courses today before
  deciding how much to add.
- **Structured data.** `Course` and `ItemList` exist per course. Add `LearningResource` relationships
  between courses once prerequisites are data (W2).
- **Fast pages.** Add a performance budget to CI (page weight and a lab test on a lesson page).

### W8. Authoring and governance

Goal: a course can be written by someone who is not the original author, and stays consistent.

- **One authoring guide.** `docs/python/AUTHORING.md` is the model. Extract its common parts into a shared
  guide, and keep course-specific notes next to each course.
- **A course checklist in the pull request template**, matching the review checklist in
  `COURSE_STANDARDS.md`.
- **Course owners.** Each course names an owner, who is the person to ask and the person who reviews changes.
- **Tiers.** Courses differ a great deal in depth (see section 6). A course declares its tier so that its scope,
  page budget and verification effort are planned for.
- **Feedback and corrections.** A report-a-mistake link on every lesson, going to the repository's issues, so
  an error in a published lesson has a path to being fixed. This matters more as the content grows.
- **Accessibility.** An accessibility check for the page templates (keyboard use, contrast, headings) so every
  course inherits it.

### W9. Measuring what learners do

The site already sends page views and lesson, quiz and share events, only after consent. Add, in the same
privacy-first way: which courses and paths people start and finish, where in a course they stop, and which
searches find nothing. These decide what to write next, so the plan is led by what learners need and not
by the order in this document.

### W10. Hosting: Cloudflare free now, AWS when the site outgrows it

Goal: stay free while that works, and make the move to AWS a planned, low-risk change.

**Decision.** The site stays on Cloudflare's free plan (Workers static assets) while it supports the site. It
moves to AWS when the number of files approaches the free limit, or earlier if the portal needs something a
static host cannot do. The paid Cloudflare plan is not part of the plan.

**What is tied to Cloudflare today.** The build output is plain static files (HTML, JavaScript, CSS, images,
zip packs), which any host can serve. Only these pieces are host-specific:

| Piece | Where | What it controls |
| --- | --- | --- |
| Response headers | `hosting/rules.mjs`, written into `dist/_headers` by the build | The security headers, the content security policy, the cache lifetimes |
| Redirects | `_redirects`, written by `scripts/prerender.mjs` and checked by `scripts/check-site.mjs` | The old addresses that redirect to the current ones |
| Clean URLs and 404 | `wrangler.jsonc` | `/about/` redirecting to `/about`, and a real 404 status for unknown addresses |
| Deployment | Cloudflare's GitHub build, `docs/CLOUDFLARE_DEPLOYMENT.md` | Build and deploy on push to `main`, previews, rollback |

**Prepare now, while it is cheap.**

1. **Make the rules host-neutral.** Describe headers, redirects, the trailing-slash rule and the 404 rule once,
   in a host-independent file. The build turns it into `_headers` and `_redirects` for Cloudflare today, and
   into the equivalent for AWS later. Nothing changes for Cloudflare.
   **Built:** `hosting/rules.mjs` holds the security headers (including the content security policy, one
   directive per line), the cache lifetimes and the trailing-slash and 404 rules. `scripts/hosting.mjs` writes
   `dist/_headers` from it at the end of every build, replacing the hand-written `public/_headers`. The result
   is identical to the old file, and the smoke test passes against it in a local Cloudflare runtime (2,563
   checks). The smoke test and `npm run check` read or check the same rules. `npm run hosting:aws` writes the
   CloudFront side to `hosting-out/aws/`: a viewer-request function (old-address redirects from a
   KeyValueStore, trailing slash, `/about` to `/about/index.html`), the redirect data, and response headers
   policies. The function's logic was run against sample requests in Node. The AWS files have **not** been run
   on AWS: the smoke test against a staging distribution is what proves them. Redirects stay in
   `dist/_redirects`, written by the prerender step, and are the one input the AWS side reads from the build.
   Still true: Cloudflare redirects `/about/` with a 307, not a 301 (its trailing-slash handling), which the
   AWS function does as a 301.
2. **Test the live site, not only the build folder.** A smoke test takes a base URL and checks status codes,
   headers, redirects, trailing-slash behaviour and the 404 for a list of addresses (including every
   Architecture address in `scripts/architecture-urls.json`). It runs against the current site now and against
   AWS during the move, so the same test proves both hosts behave the same.
   **Built:** `npm run smoke -- <url>` (`scripts/smoke-test.mjs`). It checks the Architecture addresses and a
   spread of course and lesson pages (every sitemap address with `--all`), that old addresses redirect with a 301
   to a real page, that `/about/` redirects to `/about`, that unknown addresses return a real 404, that the
   security headers equal `public/_headers`, the cache rules for hashed files and images, and `sitemap.xml`,
   `robots.txt` and the favicon. Against the live site it makes 407 checks in about six seconds (2,563 with
   `--all`) and passes. It also passes against a local copy served by `npx wrangler dev`, which applies `wrangler.jsonc`, `_headers` and `_redirects` the way Cloudflare does, so it can be run before a deploy. It also fails as it should: against a host with no rules it reported 146 problems. The
   `Live site smoke test` workflow runs it every day and by hand, with a chosen address, for the move to AWS.
3. **Keep addresses identical.** The domain, every URL and the canonical links stay the same after the move, so
   search rankings and the Search Console property are unaffected.

**The move.** Start it at the "start preparing" tripwire in section 5, and finish it before the "fail"
tripwire, so it is never done in a hurry.

1. **The AWS hosting shape is decided: a private S3 bucket served through CloudFront.** The bucket holds the
   `dist` folder and only CloudFront can read it (Origin Access Control). CloudFront provides HTTPS on
   `learnwithpalla.in` with an AWS certificate, the response headers policy, a small function for clean URLs,
   and a custom 404 page that returns a real 404 status. A GitHub Actions job builds the site, syncs `dist` to
   the bucket and clears the CloudFront cache. AWS Amplify Hosting is a managed way to get the same
   arrangement, and can be used instead if it is simpler at the time. Check limits, features and pricing
   against AWS's current documentation when the move starts. No figures are assumed here.

   *Why not S3 alone:* the S3 website address serves plain HTTP only, cannot set the security headers, and
   does not map `/about` to `about/index.html`. *Why not EC2:* it needs patching, certificate renewal and
   monitoring by hand, is a single point of failure, has no CDN, and costs money while idle. A static site
   gains nothing from it. EC2 (or a container service) becomes the right choice only if the portal later adds a
   backend, such as accounts (D3). Then the backend runs there and the static files stay on S3 and
   CloudFront.
2. Work out what Cloudflare did that AWS must now do: HTTPS and the certificate for `learnwithpalla.in`, the
   response headers and content security policy, the redirects, clean URLs (so `/about` serves
   `about/index.html`), a real 404 status, the cache rules, deploying from GitHub, a way to preview a change,
   and a way to roll back.
3. Stand up the AWS site on a test address. Run the smoke test against it until it passes.
4. Estimate the monthly cost from real traffic and from the size of the build, set a billing alert, and keep
   the cost within what the portal can carry. Storage, requests and data transfer all count, and the social
   cards and practice packs are the largest files.
5. Switch DNS with a short cache time. Leave the Cloudflare deployment in place as the rollback until the AWS
   site has been stable for a while.
6. Remove what is no longer needed and update `docs/CLOUDFLARE_DEPLOYMENT.md` and this plan.

**What AWS makes possible.** Static hosting on AWS does not have the Cloudflare file-count limit. A move also
opens the way to server-side features, such as optional accounts (D3), if the author later decides to build
them. The move does not require them, and the portal remains static unless that decision is made.

**Open points.** Where the domain's DNS is managed today, and who owns the AWS account, need confirming before
the move starts. They are not needed to prepare.

## 4. Sequencing

Content and platform work run side by side. The content phases are in
[`PUBLISHING_ROADMAP.md`](curriculum/PUBLISHING_ROADMAP.md). The platform work that each phase depends on is below.

| Stage | Platform work first | Why now |
| --- | --- | --- |
| **0. Before more courses** | W2 (registry, split catalogue and outline), W1 (cards per module or at build time, module chunks, file budget check), W10 preparation (host-neutral rules, the live-site smoke test), W8 (shared guide, checklist), the budgets in section 5 | Every later course makes the current approach more expensive. These are cheapest to change while there are two courses |
| **Phase 1 (Core engineering)** | W5 runners for Java, JavaScript and SQL; W3 tracks and course filters; W4 export and import | Java and JavaScript are the next courses, and the catalogue needs structure before the list grows |
| **Phase 2 to 3 (Advanced engineering, Architecture)** | W3 paths and prerequisite view; W6 diagram types; W7 internal linking | Paths A and C become followable, and architecture courses lean on diagrams |
| **Phase 4 to 5 (Generative AI)** | W5 AI-course rules, the fake model and recorded-response approach, version freshness; W6 interactive demos | These courses depend on the part of verification that has no precedent here |
| **Phase 6 (ML specialization)** | W6 equations, datasets, visualizations (decided earlier) | The first course that cannot be written well without them |
| **Phase 7 and 8 (Architecture, production, practices)** | W3 "where do I start", W9 analytics-led ordering, W4 decision on accounts | By now there are enough courses that guidance and state matter most |

## 5. Tripwires

Each limit gets a number. CI measures it and fails, or warns, when the number is passed. The numbers below are
proposals, to be set when W1 is built.

| Measure | Why | Proposed warning |
| --- | --- | --- |
| Files in the deployed folder | Cloudflare's free plan allows 20,000 | Warn at 12,000: start the move to AWS (W10). Fail at 18,000: the move must be finished or the build is blocked. **Built** (`npm run check`) |
| Largest file | Cloudflare's limit is 25 MiB per file | Fail at 20 MiB. **Built** (`npm run check`) |
| Main JavaScript bundle | Everyone downloads it on the first visit | Fail when it grows by more than a set amount in one change |
| Page weight of a lesson page | Learners on slow connections | A budget per page type |
| Build time | Contributors wait for it | Warn when it passes a minute |
| Repository size | Large committed images and packs slow every clone | Warn on any new binary file over a set size |
| Verification time in CI | If it grows, people stop waiting for it | Warn when it passes ten minutes |

## 6. Course tiers

Writing 92 courses at the depth of the Python course (34 modules, 162 lessons, 26 projects, a full verifier)
is a very large amount of work, and not every course needs it. Tiers make that choice on purpose, and they feed
the file and verification budgets. These are proposals for the author to confirm.

| Tier | Size | Verification | Fits |
| --- | --- | --- | --- |
| **Flagship** | 30 or more modules; 100 or more lessons; projects at every level | Full verifier, several tool versions | The languages and the courses many paths depend on: Core Java, Python, JavaScript, Spring Boot, System Design, LLMs, RAG, Agents |
| **Standard** | About 10 to 20 modules; 40 to 100 lessons; one capstone | Runner for what executes, reviewed facts | Most of Tracks 2, 3, 4, 5 and 7 |
| **Focused** | 3 to 8 modules; 10 to 40 lessons | Reviewed facts, runner where code runs | Single-topic courses such as SOLID, ADR, MCP, a database course, or a single practice area |

At average sizes of 290, 70 and 20 pages for the three tiers, a catalogue of 10 Flagship, 30 Standard and 24
Focused courses is about 5,500 pages, which is under the free file limit even before the savings in W1. The
mix is an assumption, and the arithmetic shows why tiers matter for planning.

## 7. What a one-stop portal still lacks: gaps in the catalogue

The 92 courses cover languages, backend, architecture, AI and engineering practice. For a portal meant to cover
"all software development and AI", these areas are not in the catalogue yet. Each is a candidate for a new
course or track, recorded here so the catalogue can grow by decision. None has been added. The recommendation
column says how soon it matters. The catalogue rules (one entry per course, no renumbering) apply when any is
added.

| Area | Candidate courses | Why it matters | Suggest |
| --- | --- | --- | --- |
| **Tools every developer uses** | Git and GitHub; Linux and the command line; the terminal and shell scripting | Every course assumes them. Learners who lack them get stuck on setup | **Early.** Short courses that become recommended prerequisites for Phase 1 |
| **Web basics** | HTML and CSS; web fundamentals (HTTP, browsers, APIs) | The F-WEB primer is spread across courses today, and JavaScript and React assume HTML and CSS | **Early** |
| **More languages** | TypeScript; Go; C#; C and C++; Rust; Kotlin | A developer portal is expected to cover more than Java, Python and JavaScript | After Phase 3. TypeScript first, because Track 7 uses it |
| **Data** | NoSQL (MongoDB); Redis and caching; data modelling; data engineering (pipelines, warehouses, streaming) | Backend and AI both depend on data. Only SQL databases are covered now | Phase 3 to 5 |
| **Data science** | Data analysis with Python (NumPy, pandas); data visualization; statistics | The bridge from Python to Track 4 is thin without it | Before Phase 6 |
| **Cloud and operations** | Docker and containers; Kubernetes; cloud fundamentals; infrastructure as code; observability and SRE | Cloud-Native (T8-04) assumes these | Phase 3 to 7 |
| **Mobile** | Android; iOS; cross-platform | Large part of software development | Later, on demand |
| **Computer science foundations** | Operating systems; computer networks; computer architecture; discrete mathematics | Useful under DSA, systems and AI | Later, on demand |
| **API and integration** | API design (REST, GraphQL, gRPC); integration patterns | Underlies backend, microservices, MCP | Phase 2 to 3 |
| **MLOps and AI platforms** | MLOps; vector databases; fine-tuning and model customization; AI safety and responsible AI | Fills Track 5 and 6 around the courses already planned | Phase 5 to 7 |
| **Security** | Cybersecurity fundamentals; secure coding by language | Application Security (T8-05) is the only course today | Phase 7 |
| **Careers** | Interview preparation; technical writing; resume and portfolio | Interview pages exist per module. A cross-course version helps learners finish the journey | Later |

The two **Early** rows are the strongest recommendation. They are small, they sit under almost everything else,
and they remove the most common reason a beginner gives up.

## 8. Decisions needed from the author

| # | Decision | Recommendation |
| --- | --- | --- |
| D1 | **Hosting plan.** *Decided by the author:* stay on Cloudflare's free plan while it supports the site, then move to AWS, using S3 and CloudFront. The paid Cloudflare plan is not used | Follow W10: make the rules host-neutral and add the live-site smoke test now, start the move at 12,000 files, finish before 18,000. Still to confirm: where the domain's DNS is managed and who owns the AWS account |
| D2 | **Which catalogue gaps in section 7 to adopt**, and when | Adopt Git and GitHub, Linux and the command line, and HTML and CSS now as Focused courses and recommended prerequisites. Decide the rest as each phase starts |
| D3 | **Accounts.** None, or optional accounts for syncing progress | None for now. Build export and import (W4) first and look at what learners do before adding any server |
| D4 | **In-browser code running.** None, or a browser-side runner for JavaScript, SQL and Python | Add JavaScript and SQL, which are small and need no server. Add Python for the early levels only after measuring the bundle cost. Keep Java and frameworks on the learner's own machine |
| D5 | **Tiers.** Confirm or change the tier of each course | Confirm the three tiers in section 6, and assign a tier when a course is first planned |
| D6 | **Who writes the courses.** The author alone, or other contributors | The plan works for either. If there will be other authors, do W8 (guide, checklist, owners) before they start |
| D7 | **AI course examples.** The fake-model and recorded-response approach | Adopt it, so no AI course needs a paid key to follow |

## 9. What stays the same

- The two Published courses, their URLs and the lesson IDs that progress is saved against.
- The free, no-account, static model, until a decision above changes it on purpose.
- The rules in `COURSE_STANDARDS.md`: real output only, sources for facts, no dates in lessons, one home per
  topic, own words.
