import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { buildCourse } from "../src/lib/courseBuilder.js";

const cat = JSON.parse(fs.readFileSync("src/data/catalogue.json", "utf8"));
const meta = cat.courses.find((c) => c.slug === "sql-for-data-analysts");
const outline = JSON.parse(fs.readFileSync("src/data/courses/sql-for-data-analysts.json", "utf8"));
const course = buildCourse(meta, outline);
const ordered = course.pages.map((p) => p.id);

const root = "src/content/sql-for-data-analysts";
const pages = [];
for (const file of fs.readdirSync(root).filter((n) => n.endsWith(".js") && !n.startsWith("_"))) {
  const lesson = (await import(pathToFileURL(path.join(root, file)).href)).default;
  pages.push({ id: file.replace(/\.js$/, ""), lesson });
}

const issues = [];
for (const { id, lesson } of pages) {
  if (lesson.kind === "overview") continue;
  const next = lesson.nextDayPreview;
  const idx = ordered.indexOf(id);
  if (idx < 0) continue;
  const expected = ordered[idx + 1];
  if (!next?.id) {
    if (expected) issues.push({ id, issue: "missing next", expected });
    continue;
  }
  if (!course.byId.get(next.id)) {
    issues.push({
      id,
      issue: "DEAD next target not in course.byId",
      target: next.id,
      connection: (next.connection || "").slice(0, 100),
    });
  } else if (expected && next.id !== expected) {
    issues.push({
      id,
      issue: "next != course.pages order",
      next: next.id,
      expected,
      connection: (next.connection || "").slice(0, 100),
    });
  }
}
console.log(JSON.stringify(issues, null, 2));
console.log("count", issues.length);

// Compare Python setup next
const pyMeta = cat.courses.find((c) => c.slug === "python");
const pyOutline = JSON.parse(fs.readFileSync("src/data/courses/python.json", "utf8"));
const pyCourse = buildCourse(pyMeta, pyOutline);
const pySetup = (await import(pathToFileURL(path.resolve("src/content/python/setup.js")).href)).default;
console.log("python setup next", pySetup.nextDayPreview, "resolves?", !!pyCourse.byId.get(pySetup.nextDayPreview?.id));
const sqlSetup = pages.find((p) => p.id === "setup").lesson;
console.log("sql setup next", sqlSetup.nextDayPreview, "resolves?", !!course.byId.get(sqlSetup.nextDayPreview?.id));
