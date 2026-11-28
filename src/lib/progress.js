import { trackEvent } from "./analytics.js";
import { useMemo, useSyncExternalStore } from "react";
import { lessons } from "./curriculum.js";

// Progress = completed days + the last lesson opened, saved only in this browser (no accounts).
const KEY = "lwp-progress-v1";
const listeners = new Set();

function normalize(raw) {
  return {
    completed: Array.isArray(raw?.completed)
      ? [...new Set(raw.completed.filter(Number.isInteger))]
      : [],
    last: Number.isInteger(raw?.last) ? raw.last : null,
  };
}

function readLocal() {
  try {
    return normalize(JSON.parse(localStorage.getItem(KEY) || "{}"));
  } catch {
    return normalize({});
  }
}

function writeLocal(next) {
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Storage can be blocked (private mode); progress then lasts for this visit only.
  }
}

let state = readLocal();

function emit() {
  listeners.forEach((listener) => listener());
}

function write(next) {
  state = next;
  writeLocal(next);
  emit();
}

if (typeof window !== "undefined") {
  window.addEventListener("storage", (event) => {
    if (event.key === KEY) {
      state = readLocal();
      emit();
    }
  });
}

function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function toggleComplete(day) {
  if (!state.completed.includes(day)) trackEvent("lesson_complete", { lesson_day: day, course: "software-architecture" });
  const completed = state.completed.includes(day)
    ? state.completed.filter((item) => item !== day)
    : [...state.completed, day];
  write({ ...state, completed });
}

export function setComplete(day, value) {
  const has = state.completed.includes(day);
  if (value === has) return;
  if (value) trackEvent("lesson_complete", { lesson_day: day, course: "software-architecture" });
  write({ ...state, completed: value ? [...state.completed, day] : state.completed.filter((item) => item !== day) });
}

export function markVisited(day) {
  if (state.last !== day) write({ ...state, last: day });
}

export function useProgress() {
  const snapshot = useSyncExternalStore(subscribe, () => state);
  return useMemo(() => {
    const completed = new Set(snapshot.completed);
    const done = lessons.filter((lesson) => completed.has(lesson.day)).length;
    const started = done > 0 || snapshot.last !== null;

    // Where "Continue learning" should go.
    let resume = 1;
    if (snapshot.last !== null) {
      const index = lessons.findIndex((lesson) => lesson.day === snapshot.last);
      resume =
        completed.has(snapshot.last) && index >= 0 && index < lessons.length - 1
          ? lessons[index + 1].day
          : snapshot.last;
    }

    return {
      completed,
      done,
      total: lessons.length,
      percent: lessons.length ? Math.round((done / lessons.length) * 100) : 0,
      started,
      resume,
      last: snapshot.last,
    };
  }, [snapshot]);
}
