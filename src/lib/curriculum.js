// Every course on the site, built from the files in src/data/courses/.
//
// A course has groups (a week of daily lessons, or a module of a longer course) and each group has items
// (lessons, and for some courses setup, overview, review, interview and project pages). Addresses follow
// /<course-name>/<page-title>, for example /software-architecture/think-like-a-software-architect.
//
// Item ids are strings and are what progress is saved against, so they must never change once published.
// For the Software Architecture course an id is its day number, exactly as before.

import architectureWeeks from "../data/courses/software-architecture.json";
import pythonData from "../data/courses/python.json";
import javaData from "../data/courses/java.json";
import javascriptData from "../data/courses/javascript.json";

export const newsletterUrl =
  "https://www.linkedin.com/build-relation/newsletter-follow?entityUrn=7518317508362272768";

export function slugify(text) {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/['’"“”]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const pad2 = (number) => String(number).padStart(2, "0");

// What counts towards a learner's progress. Overview, review and interview pages do not.
const COUNTS_FOR_PROGRESS = new Set(["lesson", "project"]);

// ---------- Building a course ----------

function makeItem(course, group, raw) {
  const number = raw.number ?? raw.day ?? null;
  return {
    ...raw,
    id: String(raw.id ?? raw.day),
    number,
    day: number, // kept for the Software Architecture lessons, where the number is the day
    kind: raw.kind || "lesson",
    slug: raw.title ? slugify(raw.title) : "",
    courseSlug: course.slug,
    group: group.name,
    groupTitle: group.title,
    level: group.level || null,
  };
}

function finish(course, groups) {
  course.groups = groups.map((group) => {
    const items = (group.items || []).map((raw) => makeItem(course, group, raw));
    return {
      ...group,
      items,
      published: items.filter((item) => item.published),
      upcoming: items.filter((item) => !item.published),
    };
  });
  course.items = course.groups.flatMap((group) => group.items);
  course.pages = course.items.filter((item) => item.published); // every published page
  course.lessons = course.pages.filter((item) => COUNTS_FOR_PROGRESS.has(item.kind)); // pages that count
  course.byId = new Map(course.pages.map((item) => [item.id, item]));
  course.bySlug = new Map(course.pages.map((item) => [item.slug, item]));
  course.byNumber = new Map(course.lessons.map((item) => [item.number, item]));
  return course;
}

// ---------- 60 Days of Software Architecture ----------

const architecture = finish(
  {
    slug: "software-architecture",
    path: "/software-architecture",
    number: "01",
    title: "60 Days of Software Architecture",
    category: "Architecture",
    author: "Nagendra Palla",
    description:
      "Learn to make better decisions about the systems you build, from architecture fundamentals to distributed systems, one short story at a time.",
    seoDescription:
      "Learn to make better decisions about the systems you build, from architecture fundamentals to distributed systems. A free 60-day course.",
    lede: "A practical path from the foundations to the decisions behind resilient, distributed systems.",
    keywords: "software architecture, system design, domain-driven design, microservices, distributed systems",
    tags: ["Beginner friendly", "Story-led lessons", "Free"],
    status: "live",
    unit: "Day",
    groupWord: "week",
    groupLabel: "Chapter",
    totalLessons: 60,
    workload: "PT13M per lesson",
    contentDir: "architecture",
    contentFile: (item) => `day-${pad2(item.number)}`,
    // Saved lesson state for this course keeps its original keys (just the day number).
    stateKey: (item) => item.number,
  },
  architectureWeeks.map((week, index) => {
    const [name, range] = week.label.split(" · ");
    return { id: `week-${index + 1}`, name, range, title: week.title, items: week.lessons };
  }),
);

// ---------- Leveled courses (Python, Java) ----------

function makeLeveledCourse(meta, data) {
  const modules = data.levels.flatMap((level) =>
    level.modules.map((module) => ({
      id: module.id,
      name: `Module ${module.number}`,
      range: module.projectCount
        ? `${module.projectCount} projects`
        : `${module.plannedLessons} ${module.plannedLessons === 1 ? "lesson" : "lessons"}${(module.items || []).some((item) => item.published) ? "" : " planned"}`,
      title: module.title,
      level: level.short,
      summary: module.summary,
      topicCount: module.topicCount,
      projectCount: module.projectCount,
      plannedLessons: module.plannedLessons,
      projects: module.projects || [],
      items: module.items,
    })),
  );

  const course = finish(
    {
      ...meta,
      unit: "Lesson",
      groupWord: "module",
      groupLabel: "Module",
      totalLessons: modules.reduce((sum, module) => sum + module.plannedLessons, 0),
      totalProjects: modules.reduce((sum, module) => sum + module.projectCount, 0),
      totalTopics: modules.reduce((sum, module) => sum + module.topicCount, 0),
      capstone: data.capstone,
      levels: data.levels.map(({ id, name, short, objective, completion, modules: levelModules }) => ({
        id,
        name,
        short,
        objective,
        completion,
        moduleIds: levelModules.map((module) => module.id),
      })),
      contentDir: meta.slug,
      contentFile: (item) => item.id,
      stateKey: (item) => `${meta.slug}:${item.id}`,
    },
    [{ id: data.start.id, name: "Start", range: "Set up", title: data.start.title, items: data.start.items }, ...modules],
  );
  course.levelOf = (group) => course.levels.find((level) => level.moduleIds.includes(group.id)) || null;
  return course;
}

const python = makeLeveledCourse(
  {
    slug: "python",
    path: "/python",
    number: "02",
    title: "Complete Python Programming",
    shortTitle: "Python",
    category: "Programming",
    author: "Nagendra Palla",
    description:
      "Learn Python from your first program to internals, concurrency and performance. Short lessons, then practice on your own computer.",
    seoDescription:
      "Learn Python from your first program to internals, concurrency and performance. A free course with short lessons and practice on your own computer.",
    lede: "From your first program to internals, concurrency and performance, with a lot of practice on your own computer.",
    keywords: "python, python programming, learn python, python course, python tutorial, python for beginners",
    tags: ["Beginner to advanced", "Learn by doing", "Free"],
    status: "live",
    setupCta: "Set up Python first",
    runtimeCopy: {
      runDetail: "Nothing runs on this site. You use your own Python, as you will at work.",
      versionQuestion: "Which version of Python is it written for?",
      versionAnswer: "Python 3.12 or newer, and most lessons also run on 3.11. When a lesson needs a newer version, its code carries a badge such as “Python 3.10+”.",
      readyNote: "Ready? Every level is open, and Module 1 takes about an afternoon.",
    },
  },
  pythonData,
);

const java = makeLeveledCourse(
  {
    slug: "java",
    path: "/java",
    number: "03",
    title: "Complete Core Java",
    shortTitle: "Java",
    category: "Programming",
    author: "Nagendra Palla",
    description:
      "Learn Pure Core Java from your first program to JVM internals, concurrency, Virtual Threads and Java 8-27 evolution. Short lessons, then practice on your own computer.",
    seoDescription:
      "Learn Java from your first program to JVM internals, concurrency and version evolution. A free course with short lessons and practice on your own computer.",
    lede: "From your first program to JVM internals, concurrency and Java 8 to 27 evolution, with a lot of practice on your own computer.",
    keywords: "java, core java, learn java, java course, java tutorial, jvm internals, java concurrency",
    tags: ["Beginner to advanced", "Pure Core Java", "Free"],
    status: "live",
    setupCta: "Set up Java first",
    runtimeCopy: {
      runDetail: "Nothing runs on this site. You use your own JDK, as you will at work.",
      versionQuestion: "Which version of Java is it written for?",
      versionAnswer: "Java 21 LTS or newer, covering Java 8 through Java 27. When an example uses a feature added after Java 21, its code carries a badge such as “Java 25+”.",
      readyNote: "All 32 modules across Beginner, Intermediate and Advanced Pure Core Java are open—start from setup or pick any module below.",
    },
  },
  javaData,
);

const javascript = makeLeveledCourse(
  {
    slug: "javascript",
    path: "/javascript",
    number: "04",
    title: "Complete JavaScript Programming",
    shortTitle: "JavaScript",
    category: "Programming",
    author: "Nagendra Palla",
    description:
      "Learn pure JavaScript from your first script to closures, prototypes, async/await, V8 internals and ECMAScript evolution. Short lessons, then practice on your own computer.",
    seoDescription:
      "Learn pure JavaScript from your first script to V8 internals, concurrency and ECMAScript evolution. A free course with short lessons and practice on your own computer.",
    lede: "From your first script to closures, async/await, V8 internals and ECMAScript evolution, with practice on your own computer.",
    keywords: "javascript, learn javascript, javascript course, javascript tutorial, es6, closures, async await, v8 internals",
    tags: ["Beginner to advanced", "Pure JavaScript", "Free"],
    status: "soon",
    setupCta: "Set up JavaScript first",
    runtimeCopy: {
      runDetail: "Nothing runs on this site. You use your own Node.js and browser console, as you will at work.",
      versionQuestion: "Which version of JavaScript is it written for?",
      versionAnswer: "Modern ECMAScript (ES2024/ES2025 baseline) running on Node.js 20 LTS or newer and modern browsers. Features from newer editions carry a badge such as “ES 2025+”.",
      readyNote: "The 52-module roadmap across four levels is ready. Lessons are being written and verified—follow the newsletter for updates.",
    },
  },
  javascriptData,
);

// ---------- Looking things up ----------

export const COURSES = [architecture, python, java, javascript];
const bySlug = new Map(COURSES.map((course) => [course.slug, course]));
export const getCourse = (slug) => bySlug.get(slug) || null;

// The course that "Continue learning" falls back to when nothing else is known.
export const DEFAULT_COURSE = bySlug.get("software-architecture");
export const LIVE_COURSES = COURSES.filter((course) => course.status === "live");
export const publishedCount = (course) => course.lessons.length;

// The name of the social card (/og/<key>.jpg) for a page. Software Architecture keeps its original names.
export const cardKey = (item) => (item.courseSlug === "software-architecture" ? item.slug : `${item.courseSlug}--${item.slug}`);

export const lessonPath = (item) => (item ? `${getCourse(item.courseSlug).path}/${item.slug}` : "/courses");
export const courseOf = (item) => getCourse(item.courseSlug);

// The course page whose address is exactly this path, or null.
export function courseFromPath(pathname) {
  const clean = pathname.replace(/\/+$/, "") || "/";
  return COURSES.find((course) => course.path === clean) || null;
}

// The published page open at this path (/<course>/<page-title>), or null.
export function lessonFromPath(pathname) {
  const match = pathname.match(/^\/([^/]+)\/([^/]+)\/?$/);
  if (!match) return null;
  return getCourse(match[1])?.bySlug.get(match[2]) || null;
}

// Old Software Architecture addresses: /day-01.html and /learning-path.
export function legacyTarget(pathname) {
  if (/^\/learning-path\/?$/.test(pathname)) return architecture.path;
  const day = pathname.match(/^\/day-(\d+)\.html$/);
  const lesson = day ? architecture.byNumber.get(Number(day[1])) : null;
  return day ? (lesson ? lessonPath(lesson) : architecture.path) : null;
}

// ---------- Search ----------

const matches = (query, text) =>
  query
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((term) => text.toLowerCase().includes(term));

export function searchLessons(query) {
  if (!query.trim()) return [];
  return LIVE_COURSES.flatMap((course) =>
    course.lessons.filter((lesson) =>
      matches(query, `${course.unit} ${lesson.number} ${lesson.title} ${lesson.topic} ${lesson.group} ${lesson.groupTitle} ${course.title}`),
    ),
  );
}

// Courses that are published and match a search.
export function matchingCourses(query) {
  return LIVE_COURSES.filter((course) =>
    matches(query, `${course.title} ${course.category} ${course.description} ${course.tags.join(" ")} ${course.author}`),
  );
}

// Courses that are announced but not yet open: Python, Java and JavaScript have roadmap pages.
const announced = [].map((course) => ({
  ...course,
  status: "soon",
  href: null,
  description: "A new free course is on the way. Follow the newsletter to hear when it launches.",
}));

export const upcomingCourses = [
  ...COURSES.filter((course) => course.status === "soon").map((course) => ({
    slug: course.slug,
    number: course.number,
    title: course.title,
    shortTitle: course.shortTitle,
    category: course.category,
    status: "soon",
    href: course.path,
    description: `${course.description} See the roadmap.`,
  })),
  ...announced,
];

export function searchUpcoming(query) {
  if (!query.trim()) return upcomingCourses;
  return upcomingCourses.filter((course) => matches(query, `${course.title} ${course.category} coming soon`));
}
