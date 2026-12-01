import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { buildCourse } from "../src/lib/courseBuilder.js";

const cat = JSON.parse(fs.readFileSync("src/data/catalogue.json", "utf8"));
const meta = cat.courses.find((c) => c.slug === "sql-for-data-analysts");
const outline = JSON.parse(fs.readFileSync("src/data/courses/sql-for-data-analysts.json", "utf8"));
const course = buildCourse(meta, outline);

const mismatches = [];
for (const page of course.pages.filter((p) => p.kind === "project")) {
  const lesson = (await import(pathToFileURL(path.resolve(`src/content/sql-for-data-analysts/${page.id}.js`)).href)).default;
  if (page.minutes !== lesson.estimatedMinutes) {
    mismatches.push({ id: page.id, outlineMinutes: page.minutes, contentMinutes: lesson.estimatedMinutes });
  }
}
console.log(JSON.stringify(mismatches, null, 2));

// Tags claim Tuning on advanced projects with no tuning work
console.log(
  "m15 tags",
  course.pages.filter((p) => p.id.startsWith("m15-p")).map((p) => p.tags),
);
