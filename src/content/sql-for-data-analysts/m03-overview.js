import { overview, p, ul, note } from "./_kit.js";

export default overview({
  id: "m03-overview",
  module: 3,
  title: "Module 3: Aggregations and Grouping",
  subtitle: "COUNT, SUM, AVG, GROUP BY, HAVING, conditional aggregation, and ROLLUP across dialects.",
  minutes: 5,
  introduction: "Executives rarely want raw order rows—they want revenue, active customers, and conversion rates by month, category, or payment method. Module 3 teaches you how to aggregate accurately.",
  objectives: [
    "Understand how COUNT(*), COUNT(col), SUM, and AVG treat NULLs",
    "Group rows with GROUP BY and filter groups with HAVING",
    "Pivot metrics into columns using FILTER (PostgreSQL) and CASE (MySQL/Oracle)",
    "Add subtotals with ROLLUP across all three dialects",
  ],
  sections: [
    {
      id: "roadmap",
      short: "Roadmap",
      title: "What you will learn",
      blocks: [
        p("Module 3 has four lessons, a review with a mini project and 15-question quiz, and an interview Q&A page:"),
        ul([
          "Lesson 1: COUNT, SUM, AVG, and NULLs",
          "Lesson 2: GROUP BY and HAVING",
          "Lesson 3: Conditional aggregation and pivoting",
          "Lesson 4: Subtotals with ROLLUP",
        ]),
        note("Dialect differences", "PostgreSQL supports FILTER (WHERE ...) for conditional aggregation; MySQL uses WITH ROLLUP instead of ROLLUP(...)."),
      ],
    },
  ],
  takeaways: [
    "Always reconcile aggregated totals against a simple baseline query.",
  ],
  next: { id: "m03-count-sum-avg", label: "Lesson 1: COUNT, SUM, AVG, and NULLs", connection: "Start Module 3 with headline KPIs." },
});
