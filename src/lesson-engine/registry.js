import { validateLesson } from "./schema.js";

// Lesson content lives in src/content/architecture/day-NN.js and is loaded on demand.
const loaders = import.meta.glob("../content/architecture/day-*.js");
const keyFor = (day) => `../content/architecture/day-${String(day).padStart(2, "0")}.js`;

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
  const questions = lesson.quizQuestions.map((item, index) => {
    if (item.options.every((option) => option.length <= 18)) return item;
    const random = mulberry32(lesson.dayNumber * 1009 + index * 31 + 7);
    const order = item.options.map((_, i) => i);
    for (let i = order.length - 1; i > 0; i -= 1) {
      const j = Math.floor(random() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    return { ...item, options: order.map((i) => item.options[i]), correct: order.indexOf(item.correct) };
  });
  return { ...lesson, quizQuestions: questions };
}

export const hasStructuredLesson = (day) => keyFor(day) in loaders;

export async function loadStructuredLesson(day) {
  const load = loaders[keyFor(day)];
  if (!load) return null;
  const lesson = (await load()).default;
  if (import.meta.env.DEV) {
    const problems = validateLesson(lesson);
    if (problems.length) console.warn(`Lesson ${day} schema problems:\n- ${problems.join("\n- ")}`);
  }
  return balanceQuiz(lesson);
}
