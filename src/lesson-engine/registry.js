import { validateLesson } from "./schema.js";

// Lesson content lives in src/content/<course folder>/ and is loaded on demand: day-NN.js for Software
// Architecture, and one file per page (named by its id) for Python. Files whose names start with "_" are
// helpers, not lessons.
const loaders = import.meta.glob(["../content/architecture/day-*.js", "../content/python/*.js", "../content/java/*.js"]);
const keyFor = (course, item) => `../content/${course.contentDir}/${course.contentFile(item)}.js`;

// Authors list the right answer wherever it reads best. To keep the right answer from sitting in the
// same place every time, quiz options are shuffled in a fixed, repeatable way for each lesson.
// Short label-style sets (for example "Avoid / Transfer / Mitigate / Accept") keep their natural order.
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function balanceQuiz(lesson) {
  if (!lesson.quizQuestions?.length) return lesson;
  const questions = lesson.quizQuestions.map((item, index) => {
    if (item.options.every((option) => option.length <= 18)) return item;
    const random = mulberry32((lesson.dayNumber || 1) * 1009 + index * 31 + 7);
    const order = item.options.map((_, i) => i);
    for (let i = order.length - 1; i > 0; i -= 1) {
      const j = Math.floor(random() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    return { ...item, options: order.map((i) => item.options[i]), correct: order.indexOf(item.correct) };
  });
  return { ...lesson, quizQuestions: questions };
}

export const hasStructuredLesson = (course, item) => keyFor(course, item) in loaders;

// Loads a page of a course. The result also says which course and page it is, and under which key its
// per-learner state (finished sections, quiz answers and so on) is saved.
export async function loadStructuredLesson(course, item) {
  const load = loaders[keyFor(course, item)];
  if (!load) return null;
  const lesson = (await load()).default;
  if (import.meta.env.DEV) {
    const problems = validateLesson(lesson);
    if (problems.length) console.warn(`Lesson ${item.id} schema problems:\n- ${problems.join("\n- ")}`);
  }
  return { ...balanceQuiz(lesson), courseSlug: course.slug, lessonId: item.id, stateKey: course.stateKey(item) };
}
