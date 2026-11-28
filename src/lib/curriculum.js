import curriculum from "../data/curriculum.json";

export const newsletterUrl =
  "https://www.linkedin.com/build-relation/newsletter-follow?entityUrn=7518317508362272768";

export const TOTAL_DAYS = 60;

export const COURSE = {
  slug: "software-architecture",
  title: "60 Days of Software Architecture",
  category: "Architecture",
  author: "Nagendra Palla",
  description:
    "Learn to make better decisions about the systems you build, from architecture fundamentals to distributed systems, one short story at a time.",
  tags: ["Beginner friendly", "Story-led lessons", "Free"],
};

// URL structure: /<course-name>/<page-title>, for example /software-architecture/think-like-a-software-architect.
export const COURSE_PATH = `/${COURSE.slug}`;

export function slugify(text) {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/['\u2019"\u201c\u201d]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export const weeks = curriculum.map((week) => {
  const [name, range] = week.label.split(" · ");
  return {
    ...week,
    name,
    range,
    published: week.lessons.filter((lesson) => lesson.published),
    upcoming: week.lessons.filter((lesson) => !lesson.published),
  };
});

export const lessons = weeks.flatMap((week) =>
  week.published.map((lesson) => ({
    ...lesson,
    slug: slugify(lesson.title),
    week: week.name,
    weekTitle: week.title,
  })),
);

export const publishedCount = lessons.length;
export const lessonByDay = new Map(lessons.map((lesson) => [lesson.day, lesson]));

export const lessonBySlug = new Map(lessons.map((lesson) => [lesson.slug, lesson]));

// Link to a lesson. An unpublished day falls back to the course page.
export const lessonPath = (day) => {
  const lesson = lessonByDay.get(Number(day));
  return lesson ? `${COURSE_PATH}/${lesson.slug}` : COURSE_PATH;
};

// The lesson open at a URL path, or null.
export function lessonFromPath(pathname) {
  const match = pathname.match(new RegExp(`^${COURSE_PATH}/([^/]+)/?$`));
  return match ? lessonBySlug.get(match[1]) || null : null;
}

// Old URLs: /day-01.html and /learning-path. They redirect to the new structure.
export function legacyTarget(pathname) {
  if (/^\/learning-path\/?$/.test(pathname)) return COURSE_PATH;
  const day = pathname.match(/^\/day-(\d+)\.html$/);
  return day ? lessonPath(Number(day[1])) : null;
}

export function searchLessons(query) {
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!terms.length) return [];
  return lessons.filter((lesson) => {
    const haystack =
      `day ${lesson.day} ${lesson.title} ${lesson.topic} ${lesson.week} ${lesson.weekTitle}`.toLowerCase();
    return terms.every((term) => haystack.includes(term));
  });
}

export const upcomingCourses = [
  { slug: "java", number: "02", title: "Java", category: "Programming" },
  { slug: "python", number: "03", title: "Python", category: "Programming" },
  { slug: "javascript", number: "04", title: "JavaScript", category: "Programming" },
].map((course) => ({
  ...course,
  description: "A new free course is on the way. Follow the newsletter to hear when it launches.",
}));

const matches = (query, text) =>
  query
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((term) => text.toLowerCase().includes(term));

export function matchesCourse(query) {
  return matches(
    query,
    `${COURSE.title} ${COURSE.category} ${COURSE.description} ${COURSE.tags.join(" ")} ${COURSE.author}`,
  );
}

export function searchUpcoming(query) {
  if (!query.trim()) return upcomingCourses;
  return upcomingCourses.filter((course) =>
    matches(query, `${course.title} ${course.category} coming soon`),
  );
}
