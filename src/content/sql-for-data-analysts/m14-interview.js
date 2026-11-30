import { interview, qs, qa, a } from "./_kit.js";

export default interview({
  id: "m14-interview",
  module: 14,
  title: "Module 14 interview questions",
  subtitle: "Q&A on execution plans, sargability, and query tuning.",
  minutes: 10,
  introduction: "Common senior SQL interview questions on performance tuning.",
  sections: [{ id: "questions", short: "Questions", title: "Interview Q&A", blocks: [qs([qa("Advanced", "What is sargability? Give an example.", a("A predicate is sargable if the database can use an index to evaluate it. Wrapping an indexed column in a function like YEAR(order_date) = 2025 is non-sargable; rewriting it as order_date >= DATE '2025-01-01' AND order_date < DATE '2026-01-01' makes it sargable.")), qa("Advanced", "How do you speed up a slow correlated subquery?", a("Rewrite it as a single-pass window function (e.g. ROW_NUMBER() or AVG() OVER (PARTITION BY ...)) or a pre-aggregated CTE join, and verify equivalence with EXCEPT / MINUS."))])] }],
  takeaways: ["Always check EXPLAIN before and after tuning."],
  next: { id: "m15-overview", label: "Module 15: Advanced SQL Projects", connection: "Complete Level 3 with 10 projects." },
});
