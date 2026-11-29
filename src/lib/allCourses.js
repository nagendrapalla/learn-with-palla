// Build time only (prerender and the social-card script): every course's outline loaded at once.
// Importing this registers all outlines, so the lookups in curriculum.js work for every course.
// The app itself never imports it, so the outlines stay out of its main bundle.

import { COURSE_ENTRIES, registerCourse } from "./curriculum.js";
import { buildCourse } from "./courseBuilder.js";

const outlines = import.meta.glob("../data/courses/*.json", { eager: true, import: "default" });

export const COURSES = COURSE_ENTRIES.map((entry) => registerCourse(buildCourse(entry, outlines[`../data/courses/${entry.slug}.json`])));
export const LIVE_FULL = COURSES.filter((course) => course.status === "live");
export const ARCHITECTURE = COURSES.find((course) => course.slug === "software-architecture");
