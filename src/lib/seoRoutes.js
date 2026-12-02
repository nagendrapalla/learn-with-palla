// Build-time only: every public URL with its SEO data and a plain-HTML summary for crawlers.
// Loaded by scripts/prerender.mjs through Vite, so it can read the lesson content directly.
// It is never imported by the app itself.

import { DEFAULT_COURSE, cardKey, lessonPath, newsletterUrl, upcomingCourses } from "./curriculum.js";
import { COURSES, LIVE_FULL as LIVE_COURSES } from "./allCourses.js";
import { ANALYST_COURSES_PATH, ANALYST_PATH, COURSES_PATH, ROLE_PREFIXES, ROLES, roleCoursesPath } from "./roles.js";
import { aboutSeo, analystCoursesSeo, analystHomeSeo, courseSeo, coursesSeo, homeSeo, lessonSeo, privacySeo, searchSeo } from "./seo.js";

const content = import.meta.glob("../content/*/*.js", { eager: true });
const contentFor = (course, item) => {
  const data = content[`../content/${course.contentDir}/${course.contentFile(item)}.js`]?.default;
  return data && course.renumber ? course.renumber.lesson(data) : data;
};

const esc = (text = "") => String(text).replace(/\[([^\]]+)\]\((?:https?:\/\/|\/)[^\s)]*\)/g, "$1").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const link = (path, label) => `<a href="${esc(path)}">${esc(label)}</a>`;
const list = (items) => `<ul>${items.map((item) => `<li>${item}</li>`).join("")}</ul>`;

const nav = () =>
  `<nav aria-label="Main">${list([link("/", "Home"), link(COURSES_PATH, "Courses"), link(ANALYST_COURSES_PATH, "Data analyst courses"), ...LIVE_COURSES.map((course) => link(course.path, course.title)), link("/about", "About")])}</nav>`;

function lessonList(course) {
  return course.groups
    .filter((group) => group.published.length)
    .map((group) => `<h3>${esc(group.name)}: ${esc(group.title)}</h3>${list(group.published.map((l) => link(lessonPath(l), l.title)))}`)
    .join("");
}

// ---------- Text a crawler (or a reader without JavaScript) can use ----------

const summaries = {
  home: () =>
    `<h1>${esc("Learn With Palla")}</h1><p>${esc(homeSeo().description)}</p>${nav()}<h2>Roles</h2>${list(ROLES.map((role) => link(role.status === "live" ? roleCoursesPath(role) : COURSES_PATH, role.title)))}`,
  analyst: () =>
    `<h1>${esc("Data analyst path")}</h1><p>${esc(analystHomeSeo().description)}</p>${nav()}${LIVE_COURSES.map((course) => `<h2>${esc(course.title)}</h2><p>${esc(course.description)}</p>${lessonList(course)}`).join("")}`,
  courses: () =>
    `<h1>Courses by role</h1><p>${esc(coursesSeo().description)}</p>${nav()}${list(ROLES.map((role) => `${esc(role.title)}${role.status === "live" ? `: ${link(ANALYST_COURSES_PATH, "Open courses")}` : " (coming soon)"}`))}`,
  analystCourses: () =>
    `<h1>Data analyst courses</h1><p>${esc(analystCoursesSeo().description)}</p>${nav()}${list([...LIVE_COURSES.map((course) => `${link(course.path, course.title)}: ${esc(course.description)}`), ...upcomingCourses.map((c) => `${esc(c.title)} (coming soon)`)])}`,
  course: (course) => `<h1>${esc(course.title)}</h1><p>${esc(course.description)}</p>${nav()}<h2>Lessons</h2>${lessonList(course)}`,
  about: () => `<h1>About Learn With Palla</h1><p>${esc(aboutSeo().description)}</p>${nav()}<p>${link(newsletterUrl, "Follow the newsletter")}</p>`,
  lesson(course, lesson, data) {
    const takeaways = (data?.sections || []).flatMap((s) => s.blocks || []).find((b) => b.type === "takeaways")?.items || [];
    const sections = (data?.sections || []).map((s) => `<li>${esc(s.title)}</li>`).join("");
    return [
      `<h1>${esc(lesson.title)}</h1>`,
      `<p>${esc(data?.introduction || lesson.topic)}</p>`,
      nav(),
      data?.learningObjectives?.length ? `<h2>What you will learn</h2>${list(data.learningObjectives.map((o) => esc(o.text)))}` : "",
      sections ? `<h2>In this lesson</h2><ul>${sections}</ul>` : "",
      takeaways.length ? `<h2>Key takeaways</h2>${list(takeaways.map(esc))}` : "",
      `<p>${link(course.path, `More lessons in ${course.title}`)}</p>`,
    ].join("");
  },
};

const lessonRoute = (course, lesson) => {
  const data = contentFor(course, lesson);
  return { path: lessonPath(lesson), seo: lessonSeo(lesson, { introduction: data?.introduction, minutes: data?.estimatedMinutes, objectives: data?.learningObjectives?.map((o) => o.text) }), body: summaries.lesson(course, lesson, data) };
};
const courseRoute = (course) => ({ path: course.path, seo: courseSeo(course), body: summaries.course(course) });

// Everything that should be indexed, in sitemap order. Courses that are not open yet are left out.
export function indexableRoutes() {
  return [
    { path: "/", seo: homeSeo(), body: summaries.home() },
    { path: COURSES_PATH, seo: coursesSeo(), body: summaries.courses() },
    { path: ANALYST_PATH, seo: analystHomeSeo(), body: summaries.analyst() },
    { path: ANALYST_COURSES_PATH, seo: analystCoursesSeo(), body: summaries.analystCourses() },
    ...LIVE_COURSES.flatMap((course) => [courseRoute(course), ...course.pages.map((lesson) => lessonRoute(course, lesson))]),
    { path: "/about", seo: aboutSeo(), body: summaries.about() },
  ];
}

// Old addresses that now redirect: learning-path and /<course>/… before the /analyst/ prefix.
export function legacyRedirects() {
  const redirects = [{ from: "/learning-path/index.html", to: DEFAULT_COURSE.path }];
  for (const course of COURSES) {
    const prefixed = ROLE_PREFIXES.some((prefix) => course.path === `${prefix}/${course.slug}`);
    if (!prefixed) continue;
    redirects.push({ from: `/${course.slug}/index.html`, to: course.path });
    for (const page of course.pages) {
      redirects.push({ from: `/${course.slug}/${page.slug}/index.html`, to: lessonPath(page) });
    }
  }
  return redirects;
}

export function duplicateSlugs() {
  return COURSES.flatMap((course) => {
    const seen = new Set();
    return course.pages.filter((l) => (seen.has(l.slug) ? true : (seen.add(l.slug), false))).map((l) => `${course.slug}/${l.slug}`);
  });
}

// Pages that are real URLs but are kept out of search results (and out of the sitemap): search, privacy,
// and every page of a course that is not open yet.
export function utilityRoutes() {
  return [
    { path: "/search", seo: searchSeo(), body: `<h1>Search lessons</h1><p>${esc(searchSeo().description)}</p>${nav()}` },
    { path: "/privacy", seo: privacySeo(), body: `<h1>Privacy and cookies</h1><p>${esc(privacySeo().description)}</p>${nav()}` },
    ...COURSES.filter((course) => course.status !== "live").flatMap((course) => [courseRoute(course), ...course.pages.map((lesson) => lessonRoute(course, lesson))]),
  ];
}

// One card for each module that has published pages, shared by all of the module's pages.
function moduleCards(course) {
  const name = course.shortTitle || course.title;
  return course.groups
    .filter((group) => group.published.length)
    .map((group) => ({
      key: cardKey(group.published[0]),
      kicker: group.id === "start" ? `${name} · Set up` : `${name} · ${group.name}${group.level ? ` · ${group.level}` : ""}`,
      title: group.id === "start" ? `Start learning ${name}` : group.title,
    }));
}

// One social card (1200 x 630) for every indexable page, drawn by scripts/seo-assets.mjs.
export function socialCards() {
  return [
    { key: "home", kicker: "Practice-led paths", title: "Become the professional in your chosen role for free." },
    { key: "courses", kicker: "Data analyst", title: "Explore free courses for data analysts" },
    ...LIVE_COURSES.flatMap((course) => [
      { key: course.slug, kicker: `Free course · ${course.totalLessons} ${course.unit.toLowerCase()}s`, title: course.title },
      ...(course.cards === "page"
        ? course.pages.map((lesson) => ({ key: cardKey(lesson), kicker: `${course.unit} ${lesson.number} · ${lesson.groupTitle}`, title: lesson.title }))
        : moduleCards(course)),
    ]),
    { key: "about", kicker: "About me", title: "Hi, I'm Nagendra Palla." },
  ];
}
