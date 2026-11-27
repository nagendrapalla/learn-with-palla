import curriculum from "../data/curriculum.json";

export const newsletterUrl =
  "https://www.linkedin.com/build-relation/newsletter-follow?entityUrn=7518317508362272768";

export const TOTAL_DAYS = 60;

export const COURSE = {
  title: "60 Days of Software Architecture",
  category: "Architecture",
  author: "Nagendra Palla",
  description:
    "Learn to make better decisions about the systems you build, from architecture fundamentals to distributed systems, one short story at a time.",
  tags: ["Beginner friendly", "Story-led lessons", "Free"],
};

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
    week: week.name,
    weekTitle: week.title,
  })),
);

export const publishedCount = lessons.length;
export const lessonByDay = new Map(lessons.map((lesson) => [lesson.day, lesson]));

export const lessonPath = (day) => `/day-${String(day).padStart(2, "0")}.html`;

export function neighbours(day) {
  const index = lessons.findIndex((lesson) => lesson.day === day);
  return {
    prev: index > 0 ? lessons[index - 1] : null,
    next: index >= 0 && index < lessons.length - 1 ? lessons[index + 1] : null,
  };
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
