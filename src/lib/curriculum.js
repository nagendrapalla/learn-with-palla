// Every course on the site.
//
// Two layers, so the first visit does not carry every course's lesson list:
//
//   The catalogue (src/data/catalogue.json plus the counts in catalogue-index.json) is small and always loaded.
//   It answers "which courses are there, what are they called, are they open". CATALOGUE, LIVE_COURSES,
//   getCourseMeta and upcomingCourses read it.
//
//   A course's outline (src/data/courses/<slug>.json) lists its modules and lessons. It is loaded on demand,
//   when a visitor opens that course, with loadCourse(slug) or the useCourse hook (src/lib/useCourse.js).
//   getCourse(slug) returns an outline that has already been loaded, and null otherwise.
//
// Adding a course means an entry in catalogue.json, an outline file, and its lesson files. No code changes.

import catalogueData from "../data/catalogue.json";
import indexData from "../data/catalogue-index.json";
import pathData from "../data/paths.json";
import { buildCourse, slugify, withKindDefaults } from "./courseBuilder.js";
import { ANALYST_COURSES_PATH, ANALYST_PATH, ROLE_PREFIXES } from "./roles.js";

export { slugify };
export { ANALYST_COURSES_PATH, ANALYST_PATH, ROLE_PREFIXES };

export const newsletterUrl =
  "https://www.linkedin.com/build-relation/newsletter-follow?entityUrn=7518317508362272768";

// ---------- The catalogue (light) ----------


const sets = catalogueData.faqSets || {};
// A course with "hidden": true in catalogue.json stays on disk, outline and lessons included, but is not part of
// the site: it is left out of every list, search and address.
export const CATALOGUE = catalogueData.courses.filter((entry) => !entry.hidden).map((entry) => ({
  ...withKindDefaults(entry),
  runtimeCopy: entry.runtimeCopy || sets[entry.faqSet]?.runtimeCopy,
  setupCta: entry.setupCta || sets[entry.faqSet]?.setupCta,
  publishedCount: indexData.courses[entry.slug]?.publishedCount ?? 0,
  totalLessons: indexData.courses[entry.slug]?.totalLessons ?? entry.totalLessons ?? 0,
  totalProjects: indexData.courses[entry.slug]?.totalProjects ?? 0,
  // Pages that count towards progress when the course is complete: its lessons and its projects.
  totalPlanned: (indexData.courses[entry.slug]?.totalLessons ?? entry.totalLessons ?? 0) + (indexData.courses[entry.slug]?.totalProjects ?? 0),
  firstPath: indexData.courses[entry.slug]?.firstPath ?? entry.path ?? null,
  // The levels a course covers and how many modules it has, for filters and cards. A catalogue entry may state its own levels.
  levelIds: entry.levelIds || indexData.courses[entry.slug]?.levelIds || [],
  moduleCount: indexData.courses[entry.slug]?.moduleCount ?? 0,
}));
const metaBySlug = new Map(CATALOGUE.map((entry) => [entry.slug, entry]));
export const getCourseMeta = (slug) => metaBySlug.get(slug) || null;

// Courses with pages on the site (live, or "soon" with a roadmap). "Announced" courses are only named.
export const COURSE_ENTRIES = CATALOGUE.filter((entry) => entry.status !== "announced");
export const LIVE_COURSES = CATALOGUE.filter((entry) => entry.status === "live");

// The course that "Continue learning" falls back to when nothing else is known.
export const DEFAULT_SLUG = "python";
export const DEFAULT_COURSE = metaBySlug.get(DEFAULT_SLUG);

// Shared wording for the course pages of a family of courses (a course names its set in "faqSet").
export const faqSets = catalogueData.faqSets || {};

// Learning paths for the Courses page. Each step is a course, or a choice between courses.
export const PATHS = pathData.paths.filter((path) => !path.hidden).map((path) => ({
  ...path,
  coverCourse: metaBySlug.get(path.cover) || null,
  steps: path.steps
    .map((step) => (typeof step === "string" ? metaBySlug.get(step) : { choose: step.choose.map((slug) => metaBySlug.get(slug)).filter(Boolean) }))
    .filter(Boolean),
  // A path may group its steps into named stages (the Courses page shows them as headings).
  stages: (path.stages || []).map((stage) => ({ title: stage.title, steps: stage.steps.map((slug) => metaBySlug.get(slug)).filter(Boolean) })),
}));

// The learning paths a course belongs to.
const pathIdsBySlug = new Map();
for (const path of PATHS) for (const step of path.steps) for (const course of step.choose || [step]) pathIdsBySlug.set(course.slug, [...(pathIdsBySlug.get(course.slug) || []), path.id]);
export const pathsOf = (slug) => pathIdsBySlug.get(slug) || [];

// Lesson titles that two courses share. Their title tags get the course name added.
export const sharedTitles = new Set(indexData.sharedTitles);

// The name of the social card (/og/<key>.jpg) for a page. Pages of a module share the module's card, which
// keeps the number of files down as courses are added. A course whose catalogue entry says "cards": "page"
// (Software Architecture, with its original names) has one card per page.
export const cardKey = (item) =>
  getCourseMeta(item.courseSlug).cards === "page" ? item.slug : `${item.courseSlug}--${item.groupId}`;

export const lessonPath = (item) => (item ? `${getCourseMeta(item.courseSlug).path}/${item.slug}` : ANALYST_COURSES_PATH);

// The course whose address is exactly this path, or null.
export function courseFromPath(pathname) {
  const clean = pathname.replace(/\/+$/, "") || "/";
  return COURSE_ENTRIES.find((entry) => entry.path === clean) || null;
}

// For /<role>/<course>/<page-title> or legacy /<course>/<page-title>: the course and the page slug when
// the course exists. It does not say the page exists, because that needs the outline.
export function lessonAddress(pathname) {
  const clean = pathname.replace(/\/+$/, "") || "/";
  // Prefer the longest matching course path so /analyst/python/foo resolves under the role prefix.
  let best = null;
  for (const entry of COURSE_ENTRIES) {
    if (entry.status === "announced") continue;
    const prefix = `${entry.path}/`;
    if (!clean.startsWith(prefix)) continue;
    const rest = clean.slice(prefix.length);
    if (!rest || rest.includes("/")) continue;
    if (!best || entry.path.length > best.path.length) best = { path: entry.path, courseSlug: entry.slug, slug: rest };
  }
  return best ? { courseSlug: best.courseSlug, slug: best.slug } : null;
}

// ---------- Outlines (loaded on demand) ----------

const outlineLoaders = import.meta.glob("../data/courses/*.json", { import: "default" });
const loaded = new Map(); // slug -> built course
const pending = new Map(); // slug -> promise
const listeners = new Set();
let version = 0;

export function registerCourse(course) {
  loaded.set(course.slug, course);
  version += 1;
  listeners.forEach((listener) => listener());
  return course;
}

// A course whose outline has been loaded, or null. Safe on any page below a route that loaded the course.
export const getCourse = (slug) => loaded.get(slug) || null;
export const courseOf = (item) => getCourse(item.courseSlug);

export function loadCourse(slug) {
  const meta = metaBySlug.get(slug);
  const load = meta ? outlineLoaders[`../data/courses/${slug}.json`] : null;
  if (!load) return Promise.resolve(null);
  if (loaded.has(slug)) return Promise.resolve(loaded.get(slug));
  if (!pending.has(slug)) {
    pending.set(
      slug,
      load().then(
        (data) => registerCourse(buildCourse(meta, data)),
        (error) => {
          pending.delete(slug); // let a later visit try again
          throw error;
        },
      ),
    );
  }
  return pending.get(slug);
}

export const loadAllCourses = () => Promise.all(COURSE_ENTRIES.map((entry) => loadCourse(entry.slug)));

export const subscribeCourses = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
export const coursesVersion = () => version;

// The published page open at this path (/<course>/<page-title>), or null. The course must be loaded.
export function lessonFromPath(pathname) {
  const address = lessonAddress(pathname);
  return address ? getCourse(address.courseSlug)?.bySlug.get(address.slug) || null : null;
}

// Old addresses: /day-01.html (the hidden Software Architecture course), /learning-path,
// and flat /<course>/... URLs from before roles lived under /analyst/.
export const legacyDay = (pathname) => pathname.match(/^\/day-(\d+)\.html$/)?.[1] ?? null;

function flatCourseTarget(pathname) {
  const clean = pathname.replace(/\/+$/, "") || "/";
  for (const entry of CATALOGUE) {
    if (!ROLE_PREFIXES.some((prefix) => entry.path === `${prefix}/${entry.slug}`)) continue;
    const oldBase = `/${entry.slug}`;
    if (clean === oldBase) return entry.path;
    if (clean.startsWith(`${oldBase}/`)) return `${entry.path}${clean.slice(oldBase.length)}`;
  }
  return null;
}

export function legacyTarget(pathname) {
  if (/^\/learning-path\/?$/.test(pathname)) return DEFAULT_COURSE.path;
  if (/^\/analyst\/?$/.test(pathname)) return ANALYST_COURSES_PATH;
  const day = legacyDay(pathname);
  if (day !== null) return ANALYST_COURSES_PATH; // the old 60-day course is hidden
  return flatCourseTarget(pathname);
}

// ---------- Search ----------

const matches = (query, text) =>
  query
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((term) => text.toLowerCase().includes(term));

// Lessons across the given (loaded) courses.
export function searchLessons(query, courses) {
  if (!query.trim()) return [];
  return courses
    .filter((course) => course.status === "live")
    .flatMap((course) =>
      course.lessons.filter((lesson) =>
        matches(query, `${course.unit} ${lesson.number} ${lesson.title} ${lesson.topic} ${lesson.group} ${lesson.groupTitle} ${course.title}`),
      ),
    );
}

// Every course that has pages (open or coming soon) that matches a search, in catalogue order.
export function searchCourses(query) {
  return COURSE_ENTRIES.filter((course) =>
    matches(query, `${course.title} ${course.category} ${course.description} ${(course.tags || []).join(" ")} ${course.author} ${course.status === "live" ? "" : "coming soon"}`),
  );
}

// Courses that are published and match a search.
export function matchingCourses(query) {
  return LIVE_COURSES.filter((course) =>
    matches(query, `${course.title} ${course.category} ${course.description} ${(course.tags || []).join(" ")} ${course.author}`),
  );
}

// Courses that are not open yet. "Soon" courses have a roadmap page, "announced" ones are only named.
export const upcomingCourses = CATALOGUE.filter((course) => course.status !== "live").map((course) => ({
  slug: course.slug,
  number: course.number,
  title: course.title,
  shortTitle: course.shortTitle,
  category: course.category,
  status: "soon",
  href: course.status === "soon" ? course.path : null,
  description: course.status === "soon" ? `${course.description} See the roadmap.` : course.description,
}));

export function searchUpcoming(query) {
  if (!query.trim()) return upcomingCourses;
  return upcomingCourses.filter((course) => matches(query, `${course.title} ${course.category} coming soon`));
}
