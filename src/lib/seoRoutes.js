// Build-time only: every public URL with its SEO data and a plain-HTML summary for crawlers.
// Loaded by scripts/prerender.mjs through Vite, so it can read the lesson content directly.
// It is never imported by the app itself.

import { COURSE, COURSE_PATH, lessonPath, lessons, newsletterUrl, upcomingCourses, weeks } from "./curriculum.js";
import { aboutSeo, courseSeo, coursesSeo, homeSeo, lessonSeo, privacySeo, searchSeo } from "./seo.js";

const content = import.meta.glob("../content/architecture/day-*.js", { eager: true });
const contentFor = (day) => content[`../content/architecture/day-${String(day).padStart(2, "0")}.js`]?.default;

const esc = (text = "") => String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const link = (path, label) => `<a href="${esc(path)}">${esc(label)}</a>`;
const list = (items) => `<ul>${items.map((item) => `<li>${item}</li>`).join("")}</ul>`;

const nav = () =>
  `<nav aria-label="Main">${list([link("/", "Home"), link("/courses", "Courses"), link(COURSE_PATH, COURSE.title), link("/about", "About")])}</nav>`;

function lessonList() {
  return weeks
    .filter((week) => week.published.length)
    .map((week) => `<h3>${esc(week.name)}: ${esc(week.title)}</h3>${list(week.published.map((l) => link(lessonPath(l.day), l.title)))}`)
    .join("");
}

// ---------- Text a crawler (or a reader without JavaScript) can use ----------

const summaries = {
  home: () => `<h1>${esc("Learn With Palla")}</h1><p>${esc(homeSeo().description)}</p>${nav()}<h2>${esc(COURSE.title)}</h2><p>${esc(COURSE.description)}</p>${lessonList()}`,
  courses: () => `<h1>Explore courses</h1><p>${esc(coursesSeo().description)}</p>${nav()}${list([`${link(COURSE_PATH, COURSE.title)}: ${esc(COURSE.description)}`, ...upcomingCourses.map((c) => `${esc(c.title)} (coming soon)`)])}`,
  course: () => `<h1>${esc(COURSE.title)}</h1><p>${esc(COURSE.description)}</p>${nav()}<h2>Lessons</h2>${lessonList()}`,
  about: () => `<h1>About Learn With Palla</h1><p>${esc(aboutSeo().description)}</p>${nav()}<p>${link(newsletterUrl, "Follow the newsletter")}</p>`,
  lesson(lesson, data) {
    const takeaways = (data?.sections || []).flatMap((s) => s.blocks || []).find((b) => b.type === "takeaways")?.items || [];
    const sections = (data?.sections || []).map((s) => `<li>${esc(s.title)}</li>`).join("");
    return [
      `<h1>${esc(lesson.title)}</h1>`,
      `<p>${esc(data?.introduction || lesson.topic)}</p>`,
      nav(),
      data?.learningObjectives?.length ? `<h2>What you will learn</h2>${list(data.learningObjectives.map((o) => esc(o.text)))}` : "",
      sections ? `<h2>In this lesson</h2><ul>${sections}</ul>` : "",
      takeaways.length ? `<h2>Key takeaways</h2>${list(takeaways.map(esc))}` : "",
      `<p>${link(COURSE_PATH, `More lessons in ${COURSE.title}`)}</p>`,
    ].join("");
  },
};

// Everything that should be indexed, in sitemap order.
export function indexableRoutes() {
  return [
    { path: "/", seo: homeSeo(), body: summaries.home() },
    { path: "/courses", seo: coursesSeo(), body: summaries.courses() },
    { path: COURSE_PATH, seo: courseSeo(), body: summaries.course() },
    ...lessons.map((lesson) => {
      const data = contentFor(lesson.day);
      return { path: lessonPath(lesson.day), seo: lessonSeo(lesson, { introduction: data?.introduction, minutes: data?.estimatedMinutes, objectives: data?.learningObjectives?.map((o) => o.text) }), body: summaries.lesson(lesson, data) };
    }),
    { path: "/about", seo: aboutSeo(), body: summaries.about() },
  ];
}

// Old addresses that now redirect.
export function legacyRedirects() {
  return [
    { from: "/learning-path/index.html", to: COURSE_PATH },
    ...lessons.map((lesson) => ({ from: `/day-${String(lesson.day).padStart(2, "0")}.html`, to: lessonPath(lesson.day) })),
  ];
}

export function duplicateSlugs() {
  const seen = new Map();
  return lessons.filter((l) => (seen.has(l.slug) ? true : (seen.set(l.slug, l.day), false))).map((l) => l.slug);
}

// Pages that are real URLs but are kept out of search results (and out of the sitemap).
export function utilityRoutes() {
  return [
    { path: "/search", seo: searchSeo(), body: `<h1>Search lessons</h1><p>${esc(searchSeo().description)}</p>${nav()}` },
    { path: "/privacy", seo: privacySeo(), body: `<h1>Privacy and cookies</h1><p>${esc(privacySeo().description)}</p>${nav()}` },
  ];
}

// One social card (1200 x 630) for every indexable page, drawn by scripts/seo-assets.mjs.
export function socialCards() {
  return [
    { key: "home", kicker: "Free · No sign-up", title: "Learn software architecture, one story at a time." },
    { key: "courses", kicker: "Free courses", title: "Explore software engineering courses" },
    { key: COURSE.slug, kicker: "Free course · 60 days", title: COURSE.title },
    { key: "about", kicker: "About Learn With Palla", title: "Software engineering, made more human." },
    ...lessons.map((lesson) => ({ key: lesson.slug, kicker: `Day ${lesson.day} · ${lesson.weekTitle}`, title: lesson.title })),
  ];
}
