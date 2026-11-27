# Learn With Palla

Learn With Palla is a React learning portal built with Vite. Lessons use short stories, practical examples, and animated walk-throughs.

## Courses
- **60 Days of Software Architecture** — available now, with 37 of 60 lessons published.
- **System Design Foundations** — coming soon.
- **Cloud-Native Engineering** — coming soon.
- **Practical AI Engineering** — coming soon.

The course catalog supports text search and availability filters. Course progress and accounts are not stored. Lesson source files live in `src/content/lessons/` and are rendered through the React lesson routes.

## Run it locally
Install dependencies with `npm install`, then start the development server with `npm run dev`.

Create a production build with `npm run build` and serve it locally with `npm run preview`. The production host should rewrite lesson URLs (such as `/day-01.html`) to `index.html` so the React router can render direct visits and refreshes.
