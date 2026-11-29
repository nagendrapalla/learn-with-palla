import { useEffect, useSyncExternalStore } from "react";
import { COURSE_ENTRIES, coursesVersion, getCourse, loadAllCourses, loadCourse, subscribeCourses } from "./curriculum.js";

// The full outline of a course (its modules and lessons), or null while it loads or when the course has
// none. Loading starts when the component first asks. Pass null to ask for nothing.
export function useCourse(slug) {
  useSyncExternalStore(subscribeCourses, coursesVersion, coursesVersion);
  useEffect(() => {
    if (slug) loadCourse(slug).catch((error) => console.error(`Could not load the ${slug} course:`, error));
  }, [slug]);
  return slug ? getCourse(slug) : null;
}

// Every course with pages, or null until all of them have loaded. Only search needs this, so it is
// requested only when `enabled` is true.
export function useAllCourses(enabled = true) {
  useSyncExternalStore(subscribeCourses, coursesVersion, coursesVersion);
  useEffect(() => {
    if (enabled) loadAllCourses().catch((error) => console.error("Could not load the courses:", error));
  }, [enabled]);
  const courses = COURSE_ENTRIES.map((entry) => getCourse(entry.slug));
  return enabled && courses.every(Boolean) ? courses : null;
}
