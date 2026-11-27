# Learn With Palla

Learn With Palla is a React learning portal built with Vite. Lessons use short stories, practical examples, and animated walk-throughs.

## Courses
- **60 Days of Software Architecture** — available now, with 37 of 60 lessons published.
- **Java**, **Python** and **JavaScript** — listed as "Coming soon" with no lesson content yet (see `upcomingCourses` in `src/lib/curriculum.js`).

The portal is free and needs no account. It has a home page (`/`), a course catalog with search (`/courses`), a course page with the full curriculum (`/learning-path`), site-wide lesson search (`/search`), and an about page (`/about`). Lesson pages use a sidebar + content-window layout: the course outline and progress sit in the sidebar, the lesson in the content window, with a "Mark as complete" button and previous/next navigation.

Progress (completed lessons and the last lesson opened) is saved only in the visitor's browser (`localStorage`); there are no accounts or servers. Lesson source files live in `src/content/lessons/` and are rendered through the React lesson routes.

Code layout: `src/pages/` (pages), `src/components/` (header, footer, lesson shell, course cards and outline), `src/lib/` (curriculum data helpers, progress store, theme), and `styles.css` (all styling; light by default, with a dark theme switch).

## Run it locally
Install dependencies with `npm install`, then start the development server with `npm run dev`.

Create a production build with `npm run build` and serve it locally with `npm run preview`. The production host should rewrite lesson URLs (such as `/day-01.html`) to `index.html` so the React router can render direct visits and refreshes.
