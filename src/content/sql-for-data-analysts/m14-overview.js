import { overview, ul, note } from "./_kit.js";

export default overview({
  id: "m14-overview",
  module: 14,
  title: "Module 14: Execution Plans, Indexes, and Tuning",
  subtitle: "EXPLAIN / EXPLAIN ANALYZE / EXPLAIN PLAN, sargable filters, composite indexes, and query rewrites.",
  minutes: 5,
  introduction: "Correct SQL is half the job; fast SQL is the other half. Module 14 teaches you how to read execution plans and fix the most common performance bottlenecks.",
  objectives: [
    "Read execution plans in PostgreSQL, MySQL, and Oracle",
    "Write sargable WHERE clauses so indexes are actually used",
    "Filter rows early before joining large tables",
    "Rewrite slow correlated subqueries into single-pass window functions",
  ],
  sections: [{ id: "roadmap", short: "Roadmap", title: "What you will learn", blocks: [ul(["Lesson 1: Reading execution plans", "Lesson 2: Indexes and sargability", "Lesson 3: Reducing rows early", "Lesson 4: Rewriting slow correlated subqueries"]), note("Dialect differences", "Each database has its own EXPLAIN command, but sequential/full table scans vs index scans mean the same thing everywhere.")] }],
  takeaways: ["Always check EXPLAIN before and after adding an index or rewriting a query."],
  next: { id: "m14-reading-explain-plans", label: "Lesson 1: Reading execution plans", connection: "Start Module 14 with EXPLAIN." },
});
