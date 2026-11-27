import { validateLesson } from "./schema.js";

// Lesson content lives in src/content/architecture/day-NN.js and is loaded on demand.
const loaders = import.meta.glob("../content/architecture/day-*.js");
const keyFor = (day) => `../content/architecture/day-${String(day).padStart(2, "0")}.js`;

export const hasStructuredLesson = (day) => keyFor(day) in loaders;

export async function loadStructuredLesson(day) {
  const load = loaders[keyFor(day)];
  if (!load) return null;
  const lesson = (await load()).default;
  if (import.meta.env.DEV) {
    const problems = validateLesson(lesson);
    if (problems.length) console.warn(`Lesson ${day} schema problems:\n- ${problems.join("\n- ")}`);
  }
  return lesson;
}
