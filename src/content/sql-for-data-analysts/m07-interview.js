import { interview, qs, qa, a } from "./_kit.js";

export default interview({
  id: "m07-interview",
  module: 7,
  title: "Module 7 interview questions",
  subtitle: "Q&A on UNION vs UNION ALL, EXISTS, and set operations.",
  minutes: 10,
  introduction: "Common intermediate SQL interview questions on subqueries and set operations.",
  sections: [{ id: "questions", short: "Questions", title: "Interview Q&A", blocks: [qs([qa("Intermediate", "What is the difference between UNION and UNION ALL?", a("UNION removes duplicate rows (requiring a sort/hash), whereas UNION ALL keeps all rows and is faster.")), qa("Intermediate", "How do you compare two tables or query results for differences?", a("Use EXCEPT (PostgreSQL, MySQL 8.0.31+) or MINUS (Oracle) in both directions."))])] }],
  takeaways: ["Prefer UNION ALL unless deduplication is required."],
  next: { id: "m08-overview", label: "Module 8: CTEs and Recursive Queries", connection: "Continue to Module 8." },
});
