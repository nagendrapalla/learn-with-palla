// Starts a new level-and-module course: a catalogue entry, an outline file and a content folder.
//
//   npm run new-course -- <slug> "<Title>" [--category Programming] [--short "<Short title>"]
//
// The course starts with status "soon": its pages exist but stay out of search results and the sitemap
// until its status is changed to "live" in src/data/catalogue.json. See docs/curriculum/COURSE_STANDARDS.md.

import fs from "node:fs";
import path from "node:path";

const args = process.argv.slice(2);
const flag = (name) => {
  const at = args.indexOf(`--${name}`);
  return at === -1 ? null : args.splice(at, 2)[1];
};
const category = flag("category") || "Programming";
const shortTitle = flag("short");
const [slug, title] = args;
if (!slug || !title || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) {
  console.error('Usage: npm run new-course -- <slug> "<Title>" [--category Programming] [--short "<Short title>"]\n  The slug uses lowercase letters, digits and hyphens.');
  process.exit(1);
}

const cataloguePath = path.resolve("src/data/catalogue.json");
const catalogue = JSON.parse(fs.readFileSync(cataloguePath, "utf8"));
const existing = catalogue.courses.find((course) => course.slug === slug);
const outlinePath = path.resolve(`src/data/courses/${slug}.json`);
if (fs.existsSync(outlinePath)) {
  console.error(`src/data/courses/${slug}.json already exists.`);
  process.exit(1);
}

const next = String(Math.max(0, ...catalogue.courses.map((course) => Number(course.number) || 0)) + 1).padStart(2, "0");
const entry = {
  ...(existing || {}),
  slug,
  path: `/${slug}`,
  number: existing?.number || next,
  kind: "leveled",
  title,
  ...(shortTitle ? { shortTitle } : {}),
  category,
  author: "Nagendra Palla",
  description: existing?.description && existing.status === "announced" ? "Describe the course in one or two sentences." : "Describe the course in one or two sentences.",
  seoDescription: "Describe the course for search results in 70 to 160 characters.",
  lede: "One sentence for the top of the course page.",
  keywords: slug.replace(/-/g, ", "),
  tags: ["Beginner to advanced", "Free"],
  status: "soon",
  setupCta: "Set up first",
  runtimeCopy: {
    runDetail: "Nothing runs on this site. You use your own tools, as you will at work.",
    versionQuestion: "Which version is it written for?",
    versionAnswer: "Say which version the course was checked against.",
    readyNote: "Ready? Start from setup or pick any module below.",
  },
};
catalogue.courses = existing ? catalogue.courses.map((course) => (course.slug === slug ? entry : course)) : [...catalogue.courses, entry];
fs.writeFileSync(cataloguePath, `${JSON.stringify(catalogue, null, 2)}\n`);

const outline = {
  start: { id: "start", title: "Start here", items: [{ id: "setup", kind: "setup", number: 0, title: `Set up ${shortTitle || title} on your computer`, topic: "What to install and how to run your first file", published: false }] },
  levels: ["Beginner", "Intermediate", "Advanced"].map((name) => ({
    id: name.toLowerCase(),
    name,
    short: name,
    objective: `What a learner can do after the ${name.toLowerCase()} level.`,
    completion: [],
    modules: [],
  })),
  capstone: [],
};
fs.writeFileSync(outlinePath, `${JSON.stringify(outline, null, 2)}\n`);
fs.mkdirSync(path.resolve(`src/content/${slug}`), { recursive: true });
fs.writeFileSync(path.resolve(`src/content/${slug}/.gitkeep`), "");

console.log(`Created ${slug}:
  src/data/catalogue.json            entry added (status "soon")
  src/data/courses/${slug}.json   outline: add modules and pages here
  src/content/${slug}/            one file per page, named by its id

Next: add modules to the outline, write the pages, then run \`npm run catalogue\` and \`npm run build\`.
When the course is ready, change its status to "live" in src/data/catalogue.json.
Also update docs/curriculum/CATALOGUE.md in the same pull request.`);
