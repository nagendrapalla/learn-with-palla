import { useMemo, useSyncExternalStore } from "react";

// Per-lesson learner state, saved only in this browser:
// finished sections, bookmarks, quiz answers, exercise work and reflections.
const KEY = "lwp-lesson-state-v1";
const listeners = new Set();

function read() {
  try {
    const value = JSON.parse(localStorage.getItem(KEY) || "{}");
    return value && typeof value === "object" ? value : {};
  } catch {
    return {};
  }
}

let store = read();

function commit(next) {
  store = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Storage may be blocked; state then lasts for this visit only.
  }
  listeners.forEach((listener) => listener());
}

if (typeof window !== "undefined") {
  window.addEventListener("storage", (event) => {
    if (event.key === KEY) {
      store = read();
      listeners.forEach((listener) => listener());
    }
  });
}

const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

const blank = () => ({
  done: [],
  bookmarks: [],
  quiz: { answers: {}, submitted: false },
  exercises: {},
  reflections: {},
});

const dayState = (day) => ({ ...blank(), ...(store[day] || {}) });
const update = (day, change) => commit({ ...store, [day]: change(dayState(day)) });
const toggled = (list, id) => (list.includes(id) ? list.filter((item) => item !== id) : [...list, id]);

export const lessonActions = {
  toggleSection: (day, id) => update(day, (s) => ({ ...s, done: toggled(s.done, id) })),
  setSectionDone: (day, id, on) =>
    update(day, (s) => ({ ...s, done: on ? [...new Set([...s.done, id])] : s.done.filter((item) => item !== id) })),
  toggleBookmark: (day, id) => update(day, (s) => ({ ...s, bookmarks: toggled(s.bookmarks, id) })),
  answer: (day, questionId, choice) =>
    update(day, (s) =>
      s.quiz.submitted ? s : { ...s, quiz: { ...s.quiz, answers: { ...s.quiz.answers, [questionId]: choice } } },
    ),
  submitQuiz: (day) => update(day, (s) => ({ ...s, quiz: { ...s.quiz, submitted: true } })),
  resetQuiz: (day) => update(day, (s) => ({ ...s, quiz: { answers: {}, submitted: false } })),
  patchExercise: (day, id, patch) =>
    update(day, (s) => ({ ...s, exercises: { ...s.exercises, [id]: { ...(s.exercises[id] || {}), ...patch } } })),
  setReflection: (day, id, text) =>
    update(day, (s) => ({ ...s, reflections: { ...s.reflections, [id]: text } })),
};

export function useLessonState(day) {
  const snapshot = useSyncExternalStore(subscribe, () => store);
  return useMemo(() => dayState(day), [snapshot, day]); // eslint-disable-line react-hooks/exhaustive-deps
}
