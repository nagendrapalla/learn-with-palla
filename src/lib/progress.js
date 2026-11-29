import { trackEvent } from "./analytics.js";
import { useMemo, useSyncExternalStore } from "react";
import { DEFAULT_COURSE, getCourse, getCourseMeta, lessonPath } from "./curriculum.js";
import { useCourse } from "./useCourse.js";

// Progress is saved only in this browser (no accounts), separately for each course:
// the ids of the finished lessons, and the last lesson opened.
//
//   lwp-progress-v2  { courses: { "<course>": { completed: ["1", "2"], last: "2" } }, lastCourse: "<course>" }
//   lwp-progress-v1  the original format ({ completed: [1, 2], last: 2 }), which only ever held the
//                    Software Architecture course.
//
// Version 1 is read once to fill version 2 and is still kept up to date for the Software Architecture
// course, so going back to an older copy of the site never loses anyone's progress.
const KEY = "lwp-progress-v2";
const LEGACY_KEY = "lwp-progress-v1";
const LEGACY_COURSE = "software-architecture";
const listeners = new Set();

const ids = (list) => (Array.isArray(list) ? [...new Set(list.filter((x) => x !== null && x !== undefined).map(String))] : []);
const blank = () => ({ completed: [], last: null });

function normalize(raw) {
  const courses = {};
  Object.entries(raw?.courses || {}).forEach(([slug, value]) => {
    courses[slug] = { completed: ids(value?.completed), last: value?.last == null ? null : String(value.last) };
  });
  return { courses, lastCourse: typeof raw?.lastCourse === "string" ? raw.lastCourse : null };
}

function fromLegacy(raw) {
  const slot = { completed: ids(raw?.completed), last: Number.isInteger(raw?.last) ? String(raw.last) : null };
  const started = slot.completed.length > 0 || slot.last !== null;
  return { courses: started ? { [LEGACY_COURSE]: slot } : {}, lastCourse: slot.last !== null ? LEGACY_COURSE : null };
}

function readLocal() {
  try {
    const current = localStorage.getItem(KEY);
    if (current) return normalize(JSON.parse(current));
    const legacy = localStorage.getItem(LEGACY_KEY);
    return legacy ? fromLegacy(JSON.parse(legacy)) : normalize({});
  } catch {
    return normalize({});
  }
}

function writeLocal(next) {
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
    // Keep the original format current for the Software Architecture course.
    const slot = next.courses[LEGACY_COURSE] || blank();
    localStorage.setItem(
      LEGACY_KEY,
      JSON.stringify({
        completed: slot.completed.map(Number).filter(Number.isInteger),
        last: slot.last !== null && Number.isInteger(Number(slot.last)) ? Number(slot.last) : null,
      }),
    );
  } catch {
    // Storage can be blocked (private mode); progress then lasts for this visit only.
  }
}

let state = readLocal();

// When someone is signed in, account.js registers a function here that sends each change to the server.
let syncer = null;
export const setProgressSyncer = (fn) => { syncer = fn; };
export const exportProgress = () => state;
// Add what the account holds to this browser. Finished lessons are only ever added here, never removed.
export function mergeProgress(remote) {
  const courses = { ...state.courses };
  for (const [slug, slot] of Object.entries(remote?.courses || {})) {
    const own = courses[slug] || blank();
    courses[slug] = { completed: ids([...own.completed, ...(slot.completed || [])]), last: own.last ?? (slot.last == null ? null : String(slot.last)) };
  }
  write({ courses, lastCourse: state.lastCourse || remote?.lastCourse || null });
}

const emit = () => listeners.forEach((listener) => listener());

function write(next) {
  state = next;
  writeLocal(next);
  emit();
}

if (typeof window !== "undefined") {
  window.addEventListener("storage", (event) => {
    if (event.key === KEY || event.key === LEGACY_KEY) {
      state = readLocal();
      emit();
    }
  });
}

const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

const slotOf = (slug) => state.courses[slug] || blank();
const withSlot = (slug, change) => ({
  ...state,
  courses: { ...state.courses, [slug]: { ...slotOf(slug), ...change } },
});

function announce(courseSlug, id) {
  const lesson = getCourse(courseSlug)?.byId.get(String(id));
  trackEvent("lesson_complete", { lesson_day: lesson?.number ?? String(id), lesson_id: String(id), course: courseSlug });
}

export function toggleComplete(courseSlug, id) {
  const key = String(id);
  const slot = slotOf(courseSlug);
  const has = slot.completed.includes(key);
  if (!has) announce(courseSlug, key);
  syncer?.({ course: courseSlug, lesson: key, completed: !has });
  write(withSlot(courseSlug, { completed: has ? slot.completed.filter((item) => item !== key) : [...slot.completed, key] }));
}

export function setComplete(courseSlug, id, value) {
  const key = String(id);
  const slot = slotOf(courseSlug);
  const has = slot.completed.includes(key);
  if (value === has) return;
  if (value) announce(courseSlug, key);
  syncer?.({ course: courseSlug, lesson: key, completed: value });
  write(withSlot(courseSlug, { completed: value ? [...slot.completed, key] : slot.completed.filter((item) => item !== key) }));
}

export function markVisited(courseSlug, id) {
  const key = String(id);
  if (slotOf(courseSlug).last === key && state.lastCourse === courseSlug) return;
  syncer?.({ course: courseSlug, lesson: key, visited: true });
  write({ ...withSlot(courseSlug, { last: key }), lastCourse: courseSlug });
}

// Progress for one course. With no argument it describes the course the learner was last in, or the
// Software Architecture course, which is what "Continue learning" in the header follows.
export function useProgress(courseSlug) {
  const snapshot = useSyncExternalStore(subscribe, () => state);
  // The course's outline is loaded on demand. A learner with no progress in the course does not need it
  // (the catalogue says where to start), so it loads only for someone who has started, to find where
  // they stopped. Until it arrives the counts come from the catalogue.
  const remembered = getCourseMeta(snapshot.lastCourse);
  const meta = (courseSlug ? getCourseMeta(courseSlug) : null) || (remembered?.publishedCount ? remembered : DEFAULT_COURSE);
  const own = snapshot.courses[meta.slug];
  const hasProgress = Boolean(own && (own.completed.length > 0 || own.last !== null));
  const outline = useCourse(hasProgress ? meta.slug : null) || getCourse(meta.slug);
  return useMemo(() => {
    const course = outline || meta;
    const slot = snapshot.courses[course.slug] || blank();
    const completed = new Set(slot.completed);
    const lessons = outline ? outline.lessons : [];
    if (!outline) {
      const done = slot.completed.length;
      return {
        course,
        completed,
        done,
        total: meta.publishedCount,
        percent: meta.publishedCount ? Math.min(100, Math.round((done / meta.publishedCount) * 100)) : 0,
        started: done > 0 || slot.last !== null,
        resume: null,
        resumePath: meta.firstPath,
        last: slot.last,
      };
    }
    const done = lessons.filter((lesson) => completed.has(lesson.id)).length;
    const started = done > 0 || slot.last !== null;

    // Where "Continue learning" should go.
    let resume = lessons[0] || null;
    if (slot.last !== null) {
      const index = lessons.findIndex((lesson) => lesson.id === slot.last);
      if (index >= 0) resume = completed.has(slot.last) && index < lessons.length - 1 ? lessons[index + 1] : lessons[index];
    }

    return {
      course,
      completed,
      done,
      total: lessons.length,
      percent: lessons.length ? Math.round((done / lessons.length) * 100) : 0,
      started,
      resume,
      resumePath: resume ? lessonPath(resume) : course.path,
      last: slot.last,
    };
  }, [snapshot, outline, meta]);
}
