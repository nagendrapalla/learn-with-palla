// Writes worker/course-lessons.json: the lesson ids of every open course, so the API can check that a course
// is finished before it issues a certificate. `npm run build` runs it; do not edit the file by hand.
import fs from "node:fs";
import path from "node:path";
import { buildCourse } from "../src/lib/courseBuilder.js";

const catalogue = JSON.parse(fs.readFileSync("src/data/catalogue.json", "utf8")).courses;
const out = {};
for (const entry of catalogue.filter((c) => c.status === "live")) {
  const course = buildCourse(entry, JSON.parse(fs.readFileSync(path.join("src/data/courses", `${entry.slug}.json`), "utf8")));
  out[entry.slug] = course.lessons.map((lesson) => String(lesson.id));
}
fs.writeFileSync("worker/course-lessons.json", JSON.stringify(out) + "\n");
console.log(`Wrote worker/course-lessons.json (${Object.keys(out).length} open courses)`);
