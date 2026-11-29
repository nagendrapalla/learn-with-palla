// The topics the site is organised by. A course names its topic in the catalogue ("category").
import { CATALOGUE } from "./curriculum.js";

export const TOPICS = [
  { key: "programming", category: "Programming", label: "Programming", blurb: "Python, Java and JavaScript, data structures and algorithms, and how to crack coding interviews." },
  { key: "databases", category: "Databases", label: "Databases and SQL", blurb: "SQL, MySQL and PostgreSQL, from your first query to running a database in production." },
  { key: "frameworks", category: "Frameworks", label: "Frameworks and web", blurb: "Spring, Django, FastAPI, Flask, Express, NestJS, React, Angular, Next.js and Node.js." },
  { key: "architecture", category: "Architecture", label: "Software architecture", blurb: "System design, patterns, DDD, microservices, events and the decisions behind great systems." },
  { key: "engineering", category: "Engineering", label: "Engineering practices", blurb: "Git, testing, TDD, CI/CD, cloud, security, performance and technical leadership." },
  { key: "machine-learning", category: "Machine Learning", label: "Machine learning", blurb: "Mathematics, machine learning, deep learning, NLP, reinforcement learning and computer vision." },
  { key: "ai", category: "AI", label: "AI engineering", blurb: "From how language models work to building, testing and running AI systems in production." },
];

// Courses for one profession (backend engineers, analysts, data engineers, data scientists) are listed apart from the
// topics. A course says so with "audience": "role" in the catalogue.
export const ROLES = { key: "roles", label: "AI for your role", blurb: "Tracks for backend engineers, data analysts, data engineers and data scientists. Take one after the AI foundation, or start with the analyst track if you are new to data." };
export const isRoleCourse = (course) => course.audience === "role";
export const inTopic = (course, topic) => (topic.key === ROLES.key ? isRoleCourse(course) : course.category === topic.category && !isRoleCourse(course));

export const topicByKey = (key) => [...TOPICS, ROLES].find((topic) => topic.key === key) || null;
export const topicOfCourse = (course) => TOPICS.find((topic) => topic.category === course.category) || null;
export const coursesIn = (topic) => CATALOGUE.filter((course) => course.status !== "announced" && inTopic(course, topic));
