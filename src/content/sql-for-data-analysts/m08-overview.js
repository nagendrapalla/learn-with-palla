import { overview, ul, note } from "./_kit.js";

export default overview({
  id: "m08-overview",
  module: 8,
  title: "Module 8: CTEs and Recursive Queries",
  subtitle: "Readable CTE pipelines, multi-CTE reconciliation, and recursive CTEs for hierarchies.",
  minutes: 5,
  introduction: "Common Table Expressions (CTEs) turn nested, unreadable subqueries into clean top-to-bottom pipelines. Recursive CTEs let you walk org charts and hierarchies.",
  objectives: [
    "Write single and chained CTEs with WITH",
    "Refactor nested subqueries into readable CTEs",
    "Walk hierarchies with recursive CTEs across PostgreSQL, MySQL, and Oracle",
  ],
  sections: [{ id: "roadmap", short: "Roadmap", title: "What you will learn", blocks: [ul(["Lesson 1: Readable CTE pipelines", "Lesson 2: Chaining CTEs for LTV and net revenue", "Lesson 3: Refactoring nested subqueries", "Lesson 4: Recursive CTEs and loop protection"]), note("Dialect note", "PostgreSQL and MySQL use WITH RECURSIVE; Oracle uses WITH cte(col1, col2) AS (...) without the RECURSIVE keyword.")] }],
  takeaways: ["Write complex queries as top-to-bottom CTE pipelines."],
  next: { id: "m08-cte-pipelines", label: "Lesson 1: Readable CTE pipelines", connection: "Start Module 8 with WITH." },
});
