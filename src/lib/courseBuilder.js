// Turns a course's catalogue entry (src/data/catalogue.json) and its outline (src/data/courses/<slug>.json)
// into the course object the site works with. Pure code, so the app, the prerender step and
// the catalogue script (scripts/catalogue-index.mjs) all build courses the same way.
import { makeRenumberer } from "./renumber.js";
//
// A course has groups (a week of daily lessons, or a module of a longer course) and each group has items
// (lessons, and for some courses setup, overview, review, interview and project pages). Addresses follow
// /<course-name>/<page-title>, for example /software-architecture/think-like-a-software-architect.
//
// Item ids are strings and are what progress is saved against, so they must never change once published.
// For the Software Architecture course an id is its day number, exactly as before.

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
    groupId: group.id,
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
  course.publishedCount = course.lessons.length;
  course.byId = new Map(course.pages.map((item) => [item.id, item]));
  course.bySlug = new Map(course.pages.map((item) => [item.slug, item]));
  course.byNumber = new Map(course.lessons.map((item) => [item.number, item]));
  return course;
}

// Words every course of a kind uses for its pieces. The catalogue entry of a weekly course states its own.
export const withKindDefaults = (entry) =>
  entry.kind === "leveled" ? { unit: "Lesson", groupWord: "module", groupLabel: "Module", ...entry } : entry;

// A course of daily lessons grouped into weeks (60 Days of Software Architecture).
function buildWeekly(meta, weeks) {
  return finish(
    {
      ...meta,
      contentFile: (item) => `day-${pad2(item.number)}`,
      // Saved lesson state for this course keeps its original keys (just the day number).
      stateKey: (item) => item.number,
    },
    weeks.map((week, index) => {
      const [name, range] = week.label.split(" · ");
      return { id: `week-${index + 1}`, name, range, title: week.title, items: week.lessons };
    }),
  );
}

// A course of levels and modules (Python, Java, and the courses to come).
function buildLeveled(meta, data) {
  // A module marked "hidden" stays in the outline file with its lessons but is not part of the course.
  const shown = data.levels
    .map((level) => ({ ...level, modules: level.modules.filter((module) => !module.hidden) }))
    .filter((level) => level.modules.length);
  // An item marked "hidden" (a lesson or project) is left out the same way, and so is every module overview page:
  // the course page already summarises each module. The module's counts follow what is left.
  const visible = (module) => {
    const items = (module.items || []).filter((item) => !item.hidden && item.kind !== "overview");
    if (items.length === (module.items || []).length) return module;
    const count = (kind) => items.filter((item) => item.kind === kind).length;
    // The projects named on the course page follow what is left too.
    const projects = items.filter((item) => item.kind === "project").map((item) => item.topic || item.title);
    return { ...module, items, plannedLessons: count("lesson"), projectCount: count("project"), projects };
  };
  // Numbers follow what is shown: with hidden modules, lessons and projects left out, the rest count 1, 2, 3 in order.
  const shownModules = shown.flatMap((level) => level.modules.map(visible));
  const renumber = makeRenumberer(data.levels.flatMap((level) => level.modules), shownModules);
  const modules = shown.flatMap((level) =>
    level.modules.map(visible).map((module) => ({
      id: module.id,
      name: `Module ${renumber.moduleNo.get(module.number) ?? module.number}`,
      range: module.projectCount
        ? `${module.projectCount} ${module.projectCount === 1 ? "project" : "projects"}`
        : !module.plannedLessons && (module.items || []).length
          ? `${module.items.length} ${module.items.length === 1 ? "page" : "pages"}`
        : `${module.plannedLessons} ${module.plannedLessons === 1 ? "lesson" : "lessons"}${(module.items || []).some((item) => item.published) ? "" : " planned"}`,
      title: module.title,
      level: level.short,
      summary: renumber.text(module.summary, module.number),
      topicCount: module.topicCount,
      projectCount: module.projectCount,
      plannedLessons: module.plannedLessons,
      projects: (module.projects || []).map((name) => renumber.text(name, module.number)),
      items: (module.items || []).map((item) => ({
        ...item,
        originalNumber: item.number,
        number: renumber.itemNo.get(item.number) ?? item.number,
        title: renumber.text(item.title, module.number),
        topic: renumber.text(item.topic, module.number),
      })),
    })),
  );

  const course = finish(
    {
      ...withKindDefaults(meta),
      totalLessons: modules.reduce((sum, module) => sum + module.plannedLessons, 0),
      totalProjects: modules.reduce((sum, module) => sum + module.projectCount, 0),
      totalTopics: modules.reduce((sum, module) => sum + module.topicCount, 0),
      capstone: data.capstone,
      levels: shown.map(({ id, badge, name, short, objective, completion, modules: levelModules }) => ({
        id,
        ...(badge ? { badge } : {}),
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
  // The addresses used by "next lesson" links still use the numbers written in the outline.
  course.byNumber = new Map(course.lessons.map((item) => [item.originalNumber ?? item.number, item]));
  course.renumber = renumber;
  course.levelOf = (group) => course.levels.find((level) => level.moduleIds.includes(group.id)) || null;
  return course;
}

// `meta` is the course's entry in catalogue.json, `data` its outline file.
export function buildCourse(meta, data) {
  return meta.kind === "weekly" ? buildWeekly(meta, data) : buildLeveled(meta, data);
}
