# Learn With Palla

Learn With Palla is a React learning portal built with Vite. Lessons use short stories, practical examples, and animated walk-throughs.

## Courses
- **60 Days of Software Architecture** — available now, with 37 of 60 lessons published.
- **Java**, **Python** and **JavaScript** — listed as "Coming soon" with no lesson content yet (see `upcomingCourses` in `src/lib/curriculum.js`).

The portal is free and needs no account. It has a home page (`/`), a course catalog with search (`/courses`), a course page with the full curriculum (`/learning-path`), site-wide lesson search (`/search`), and an about page (`/about`). Lesson pages use a sidebar + content-window layout: the course outline and progress sit in the sidebar, the lesson in the content window, with a "Mark as complete" button and previous/next navigation.

Progress (completed lessons and the last lesson opened) is saved only in the visitor's browser (`localStorage`); there are no accounts or servers. Lesson source files live in `src/content/lessons/` and are rendered through the React lesson routes.

**Lesson engine.** Architecture days can be authored as data and rendered by one reusable engine (`src/lesson-engine/`). A structured lesson is a file `src/content/architecture/day-NN.js` that follows the schema in `src/lesson-engine/schema.js`: standard sections (introduction, core concept, internals, approaches, trade-offs, case study, exercise, assessment; a lesson can use any subset, in that order) made of typed blocks such as diagrams, animated flows, sequence diagrams, comparisons, trade-off matrices, ADRs, case studies, exercises and a graded assessment. If a day has a structured file the engine renders it; every other day keeps using its HTML file in `src/content/lessons/`. Each section declares its `minutes`, which must add up to the lesson's `estimatedMinutes` (the schema check warns otherwise). Anything beyond the core path goes into an optional `deeper` block (closed by default and rendered only when opened), so a day can stay at about 15 minutes while still offering depth. Every lesson (Days 1 to 37) uses the engine in a concise five-section format (introduction, core concept, how it works, why it matters, check yourself; about 11 minutes, no exercises). Day 1 is the reference lesson; Days 2 to 37 are built with the small helpers in `src/content/architecture/_kit.js` (`makeLesson`, `scene`, `step`, `q`), which only remove boilerplate, so each day is still plain data. Quiz options are shuffled in a fixed order per lesson when it loads, so the right answer is not always in the same place. The older HTML lesson path in `src/lessons.js` is kept for any future day that is not yet converted. Per-lesson progress (finished sections, bookmarks, quiz answers, reflections) is saved in the browser only, and finishing every section of a lesson marks the day complete.

Code layout: `src/pages/` (pages), `src/components/` (header, footer, lesson shell, course cards and outline), `src/lib/` (curriculum data helpers, progress store, theme), and `styles.css` (all styling; light by default, with a dark theme switch).

## Run it locally
Install dependencies with `npm install`, then start the development server with `npm run dev`.

Create a production build with `npm run build` and serve it locally with `npm run preview`. The production host should rewrite lesson URLs (such as `/day-01.html`) to `index.html` so the React router can render direct visits and refreshes.
