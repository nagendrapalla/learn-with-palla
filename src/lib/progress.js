import { trackEvent } from "./analytics.js";
import { useMemo, useSyncExternalStore } from "react";
import { DEFAULT_COURSE, getCourse, getCourseMeta, lessonPath } from "./curriculum.js";
import { useCourse } from "./useCourse.js";

// Progress is saved in this browser, and when the learner is signed in it also syncs to D1 via /api/progress.
// Shape (lwp-progress-v2):
//   { courses: { "<course>": { completed: ["1", "2"], last: "2", updatedAt: "ISO" } }, lastCourse, updatedAt }
//
// Keys are course slugs (python, analytics-foundations, …), not URL paths. Moving the analyst tree under
// /analyst/ does not require a progress migration — resume links are rebuilt from catalogue paths.
//
// Version 1 ({ completed, last }) only ever held Software Architecture. It is still kept up to date so
// an older copy of the site never loses progress.
const KEY = "lwp-progress-v2";
const LEGACY_KEY = "lwp-progress-v1";
const LEGACY_COURSE = "software-architecture";
const listeners = new Set();

const ids = (list) => (Array.isArray(list) ? [...new Set(list.filter((x) => x !== null && x !== undefined).map(String))] : []);
const blank = () => ({ completed: [], last: null, updatedAt: null });
const nowIso = () => new Date().toISOString();

function normalize(raw) {
  const courses = {};
  Object.entries(raw?.courses || {}).forEach(([slug, value]) => {
    courses[slug] = {
      completed: ids(value?.completed),
      last: value?.last == null ? null : String(value.last),
      updatedAt: typeof value?.updatedAt === "string" ? value.updatedAt : null,
    };
  });
  return {
    courses,
    lastCourse: typeof raw?.lastCourse === "string" ? raw.lastCourse : null,
    updatedAt: typeof raw?.updatedAt === "string" ? raw.updatedAt : null,
  };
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

const emit = () => listeners.forEach((listener) => listener());

function write(next, { sync = true } = {}) {
  state = next;
  writeLocal(next);
  emit();
  // Dynamic import avoids a cycle with sync.js (which reads this module).
  if (sync) {
    import("./sync.js").then((mod) => mod.scheduleProgressPush()).catch(() => {});
  }
}

export function getProgressSnapshot() {
  return state;
}

/** Replace local progress (used after a server merge). Does not push again. */
export function replaceProgress(next) {
  write(normalize(next), { sync: false });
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
const withSlot = (slug, change) => {
  const stamp = nowIso();
  return {
    ...state,
    courses: {
      ...state.courses,
      [slug]: { ...slotOf(slug), ...change, updatedAt: stamp },
    },
    updatedAt: stamp,
  };
};

function announce(courseSlug, id) {
  const lesson = getCourse(courseSlug)?.byId.get(String(id));
  trackEvent("lesson_complete", { lesson_day: lesson?.number ?? String(id), lesson_id: String(id), course: courseSlug });
}

export function toggleComplete(courseSlug, id) {
  const key = String(id);
  const slot = slotOf(courseSlug);
  const has = slot.completed.includes(key);
  if (!has) announce(courseSlug, key);
  write(withSlot(courseSlug, { completed: has ? slot.completed.filter((item) => item !== key) : [...slot.completed, key] }));
}

export function setComplete(courseSlug, id, value) {
  const key = String(id);
  const slot = slotOf(courseSlug);
  const has = slot.completed.includes(key);
  if (value === has) return;
  if (value) announce(courseSlug, key);
  write(withSlot(courseSlug, { completed: value ? [...slot.completed, key] : slot.completed.filter((item) => item !== key) }));
}

export function markVisited(courseSlug, id) {
  const key = String(id);
  if (slotOf(courseSlug).last === key && state.lastCourse === courseSlug) return;
  const next = withSlot(courseSlug, { last: key });
  write({ ...next, lastCourse: courseSlug });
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
