// Numbering that follows what a learner can see. A course keeps its hidden modules, lessons and projects in the
// outline, so the numbers written in it can skip (Module 11, then 13, then 18). The learner should see 1, 2, 3 with
// nothing missing, so every visible module, lesson and project is numbered again in order, and the words that name a
// number ("Module 13 review", "see Lesson 46") are rewritten to match.

const SKIP_KEYS = new Set(["code", "output", "expected", "starter", "filename", "id", "ids", "slug", "ref", "type", "lang"]);

export function makeRenumberer(allModules, shownModules) {
  const moduleNo = new Map();
  const lessonNo = new Map();
  const projectNo = new Map(); // by the number written in the title: "Project 6: ..."
  const itemNo = new Map(); // the running number of a lesson or project, as before: both count in one sequence
  let m = 0;
  let n = 0;
  let p = 0;
  for (const module of shownModules) {
    moduleNo.set(module.number, ++m);
    for (const item of module.items || []) {
      if (item.kind === "lesson") {
        lessonNo.set(item.number, ++n);
        itemNo.set(item.number, n);
      } else if (item.kind === "project") {
        // "Project 6: ..." in a title counts the projects, so the projects are numbered again among themselves.
        const label = /^Project (\d+)\b/.exec(item.title || "")?.[1];
        if (label) projectNo.set(Number(label), ++p);
        itemNo.set(item.number, ++n);
      }
    }
  }
  // "the six lessons of Module 13" says how many lessons the module really has once the hidden ones are left out.
  const lessonCount = new Map(shownModules.map((module) => [module.number, (module.items || []).filter((item) => item.kind === "lesson").length]));
  const WORDS = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
  const knownModules = new Set(allModules.map((module) => module.number));
  const changed = [...moduleNo].some(([from, to]) => from !== to) || [...lessonNo].some(([from, to]) => from !== to) || [...projectNo].some(([from, to]) => typeof from === "number" && from !== to);

  const later = (match, before) => (/(^|[.!?]\s+|["“(]\s*)$/.test(before) ? "A later module" : "a later module");
  function text(value, fromModule = null) {
    if (!changed || typeof value !== "string") return value;
    return value
      .replace(/\bthe (\w+) lessons of Module (\d+)\b/g, (whole, word, n) => {
        const count = lessonCount.get(Number(n));
        return count && WORDS[count] && WORDS.indexOf(word) !== count ? `the ${WORDS[count]} lessons of Module ${n}` : whole;
      })
      .replace(/\bProject (\d+)\b/g, (whole, n) => (projectNo.has(Number(n)) ? `Project ${projectNo.get(Number(n))}` : whole))
      .replace(/\bLessons (\d+) and (\d+)\b/g, (whole, a, b) => (lessonNo.has(Number(a)) && lessonNo.has(Number(b)) ? `Lessons ${lessonNo.get(Number(a))} and ${lessonNo.get(Number(b))}` : whole))
      .replace(/\bLesson (\d+)\b/g, (whole, n) => (lessonNo.has(Number(n)) ? `Lesson ${lessonNo.get(Number(n))}` : whole))
      .replace(/\bModule (\d+)\b/g, (whole, n, offset, all) => {
        const number = Number(n);
        if (moduleNo.has(number)) return `Module ${moduleNo.get(number)}`;
        // A module that is not part of the course yet, and comes after this one: say so without a number.
        if (knownModules.has(number) && fromModule !== null && number > fromModule) return later(whole, all.slice(0, offset));
        return whole;
      });
  }

  // Every piece of text in a lesson, except code and its output, with the lesson's own numbers replaced.
  function lesson(source) {
    const fromModule = source.module ?? source.chapterNumber ?? null;
    const walk = (value, key) => {
      if (typeof value === "string") return SKIP_KEYS.has(key) ? value : text(value, fromModule);
      if (Array.isArray(value)) return value.map((item) => walk(item, key));
      if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, walk(v, k)]));
      return value;
    };
    const result = walk(source, "");
    if (changed) {
      if (lessonNo.has(source.number)) result.number = lessonNo.get(source.number);
      if (lessonNo.has(source.dayNumber)) result.dayNumber = lessonNo.get(source.dayNumber);
      if (moduleNo.has(source.module)) result.module = moduleNo.get(source.module);
      if (moduleNo.has(source.chapterNumber)) result.chapterNumber = moduleNo.get(source.chapterNumber);
    }
    return result;
  }

  return { changed, moduleNo, lessonNo, projectNo, itemNo, text, lesson };
}
