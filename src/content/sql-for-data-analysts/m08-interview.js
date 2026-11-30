import { interview, qs, qa, a } from "./_kit.js";

export default interview({
  id: "m08-interview",
  module: 8,
  title: "Module 8 interview questions",
  subtitle: "Q&A on CTEs, recursion, and refactoring.",
  minutes: 10,
  introduction: "Common intermediate SQL interview questions on CTEs.",
  sections: [{ id: "questions", short: "Questions", title: "Interview Q&A", blocks: [qs([qa("Intermediate", "What is a CTE and when should you use one?", a("A Common Table Expression (WITH ...) is a named temporary result set scoped to one query. Use it to break complex logic into readable, sequential steps.")), qa("Advanced", "How do you prevent infinite loops in a recursive CTE?", a("Add a depth limit (e.g. WHERE depth < 20) or use a CYCLE / path-tracking check."))])] }],
  takeaways: ["Always guard recursive CTEs against cycles."],
  next: { id: "m09-overview", label: "Module 9: Window Functions: Ranking and Partitions", connection: "Continue to Module 9." },
});
