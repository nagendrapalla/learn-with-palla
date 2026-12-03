// Writes src/data/catalogue-index.json: the numbers the site shows before a course's outline has loaded
// (how many lessons are published, how many are planned, where a new learner starts), and the lesson titles that two courses share.
// Nobody edits that file by hand. `npm run build` rewrites it, and `--check` fails if it is out of date,
// so CI catches a lesson added without it.
//
// It also checks the catalogue itself: every course has a unique slug, number and address, every course that
// is not only "announced" has an outline file, and every outline file has a catalogue entry.
//
//   node scripts/catalogue-index.mjs           write the index
//   node scripts/catalogue-index.mjs --check   fail if the index on disk is out of date

import fs from "node:fs";
import path from "node:path";
import { buildCourse } from "../src/lib/courseBuilder.js";

const dataDir = path.resolve("src/data");
const outlineDir = path.join(dataDir, "courses");
const target = path.join(dataDir, "catalogue-index.json");
const STATUSES = new Set(["live", "soon", "announced"]);

const catalogue = JSON.parse(fs.readFileSync(path.join(dataDir, "catalogue.json"), "utf8")).courses;
const rolePrefixes = new Set(
  JSON.parse(fs.readFileSync(path.join(dataDir, "roles.json"), "utf8")).roles.map((role) => role.path),
);
const problems = [];

const pathAllowed = (entry) => {
  if (entry.path === `/${entry.slug}`) return true;
  for (const prefix of rolePrefixes) {
    if (entry.path === `${prefix}/${entry.slug}`) return true;
  }
  return false;
};

const seen = { slug: new Set(), number: new Set(), path: new Set() };
for (const entry of catalogue) {
  if (!STATUSES.has(entry.status)) problems.push(`${entry.slug}: status "${entry.status}" is not one of live, soon, announced`);
  for (const [field, value] of [["slug", entry.slug], ["number", entry.number], ["path", entry.path]]) {
    if (!value) continue;
    if (seen[field].has(value)) problems.push(`${entry.slug}: two courses share the ${field} "${value}"`);
    seen[field].add(value);
  }
  if (entry.status !== "announced") {
    if (!pathAllowed(entry)) {
      problems.push(
        `${entry.slug}: path must be "/${entry.slug}" or "<role-prefix>/${entry.slug}" (role prefixes: ${[...rolePrefixes].join(", ")})`,
      );
    }
    if (!fs.existsSync(path.join(outlineDir, `${entry.slug}.json`))) problems.push(`${entry.slug}: status is ${entry.status} but src/data/courses/${entry.slug}.json does not exist`);
  }
}
for (const file of fs.readdirSync(outlineDir).filter((name) => name.endsWith(".json"))) {
  const slug = file.replace(/\.json$/, "");
  if (!catalogue.some((entry) => entry.slug === slug && entry.status !== "announced")) problems.push(`${file}: no catalogue entry for this outline (add one to src/data/catalogue.json)`);
}

// Learning paths (src/data/paths.json) may only name courses that are in the catalogue.
const known = new Set(catalogue.map((entry) => entry.slug));
const paths = JSON.parse(fs.readFileSync(path.join(dataDir, "paths.json"), "utf8")).paths;
const pathIds = new Set();
for (const learningPath of paths) {
  if (pathIds.has(learningPath.id)) problems.push(`paths: two paths share the id "${learningPath.id}"`);
  pathIds.add(learningPath.id);
  const slugs = learningPath.steps.flatMap((step) => (typeof step === "string" ? [step] : step.choose));
  for (const slug of slugs) if (!known.has(slug)) problems.push(`paths: "${learningPath.id}" names "${slug}", which is not in the catalogue`);
  if (learningPath.cover && !known.has(learningPath.cover)) problems.push(`paths: "${learningPath.id}" has cover "${learningPath.cover}", which is not in the catalogue`);
  if (new Set(slugs).size !== slugs.length) problems.push(`paths: "${learningPath.id}" lists a course twice`);
}

const courses = {};
const counts = new Map();
for (const entry of catalogue) {
  const file = path.join(outlineDir, `${entry.slug}.json`);
  if (entry.status === "announced" || !fs.existsSync(file)) continue;
  const course = buildCourse(entry, JSON.parse(fs.readFileSync(file, "utf8")));
  // Prefer the setup/start page when present so firstPath matches what learners open first.
  const first = course.pages[0] || course.lessons[0];
  courses[entry.slug] = { publishedCount: course.publishedCount, totalLessons: course.totalLessons, totalProjects: course.totalProjects ?? 0, firstPath: first ? `${entry.path}/${first.slug}` : entry.path, levelIds: (course.levels || []).map((level) => level.id), moduleCount: course.groups.filter((group) => group.id !== "start").length };
  course.pages.forEach((page) => counts.set(page.title, (counts.get(page.title) || 0) + 1));
}
// A title that appears in two courses (or twice in one) gets the course name added to its title tag.
const sharedTitles = [...counts].filter(([, n]) => n > 1).map(([title]) => title).sort();

// No duplicate lessons: across every course that is shown (not hidden), no two lessons or projects may share a title,
// and no two may be near copies (almost the same words). Teach a concept once, where it is first needed.
const STOP = new Set(["a", "an", "and", "the", "of", "in", "to", "for", "with", "on", "your", "is", "are", "or", "from", "how", "why", "what", "using", "use"]);
const words = (title) => new Set(title.toLowerCase().replace(/[^a-z0-9 ]/g, " ").split(/\s+/).filter((w) => w && !STOP.has(w)));
const seenPages = [];
for (const entry of catalogue) {
  if (entry.hidden || entry.status === "announced") continue;
  const course = buildCourse(entry, JSON.parse(fs.readFileSync(path.join(outlineDir, `${entry.slug}.json`), "utf8")));
  for (const page of course.items.filter((item) => item.kind === "lesson" || item.kind === "project")) {
    const here = { course: entry.slug, title: page.title, words: words(page.title.replace(/^Project \d*:?\s*/i, "")) };
    for (const other of seenPages) {
      const shared = [...here.words].filter((w) => other.words.has(w)).length;
      const similarity = shared / (new Set([...here.words, ...other.words]).size || 1);
      if (similarity >= 0.75) problems.push(`duplicate lesson: "${here.title}" (${here.course}) and "${other.title}" (${other.course}) are the same lesson. Teach it once`);
    }
    seenPages.push(here);
  }
}

if (problems.length) {
  console.error(`Catalogue problems:\n${problems.map((p) => `  ${p}`).join("\n")}`);
  process.exit(1);
}

const text = `${JSON.stringify({ courses, sharedTitles }, null, 2)}\n`;
const current = fs.existsSync(target) ? fs.readFileSync(target, "utf8") : "";
if (process.argv.includes("--check")) {
  if (current !== text) {
    console.error("src/data/catalogue-index.json is out of date. Run `npm run catalogue` and commit the result.");
    process.exit(1);
  }
  console.log(`Catalogue index is current (${Object.keys(courses).length} courses).`);
} else {
  fs.writeFileSync(target, text);
  console.log(`Wrote ${path.relative(".", target)} (${Object.keys(courses).length} courses, ${sharedTitles.length} shared titles).`);
}
