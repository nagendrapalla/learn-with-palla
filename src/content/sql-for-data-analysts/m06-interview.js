import { interview, qs, qa, a } from "./_kit.js";

export default interview({
  id: "m06-interview",
  module: 6,
  title: "Module 6 interview questions",
  subtitle: "Q&A on FULL JOIN, self-joins, NOT EXISTS, and fan-out.",
  minutes: 10,
  introduction: "Common intermediate SQL interview questions on joins.",
  sections: [{ id: "questions", short: "Questions", title: "Interview Q&A", blocks: [qs([qa("Intermediate", "How do you emulate FULL OUTER JOIN in MySQL?", a("Use LEFT JOIN ... WHERE right.pk IS NULL UNION ALL RIGHT JOIN ... WHERE left.pk IS NULL.")), qa("Intermediate", "How do you fix join fan-out between two child tables?", a("Pre-aggregate each child table to the parent key in a CTE before joining."))])] }],
  takeaways: ["Pre-aggregate child tables to avoid fan-out."],
  next: { id: "m07-overview", label: "Module 7: Subqueries and Set Operations", connection: "Continue to Module 7." },
});
