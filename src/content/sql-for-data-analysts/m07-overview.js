import { overview, p, lead, ol, t, note } from "./_kit.js";

export default overview({
  id: "m07-overview",
  module: 6,
  title: "Module 6: Subqueries and Set Operations",
  subtitle: "Scalar and IN subqueries, correlated EXISTS, derived tables in FROM, and UNION/INTERSECT/EXCEPT.",
  minutes: 5,
  introduction:
    "Before refactoring queries into multi-step CTE pipelines, every analyst needs fluency with subqueries inside SELECT/WHERE/FROM and set operations that stack, intersect, or subtract complete result sets.",
  objectives: [
    "Filter against dynamic benchmarks using single-row scalar and IN subqueries",
    "Understand when subqueries correlate to each outer row and when EXISTS short-circuits",
    "Aggregate twice cleanly using derived tables in FROM with portable table aliases",
    "Combine and compare datasets using UNION ALL, UNION, INTERSECT, and EXCEPT/MINUS",
  ],
  sections: [
    {
      id: "introduction",
      short: "Introduction",
      title: "Where this module fits",
      blocks: [
        lead(
          "Subqueries let one query dynamically feed a second query—finding above-average orders, aggregating customer lifetimes twice, or comparing customer cohorts via set operations.",
        ),
        {
          type: "pages",
          ids: ["m06-review"],
          notes: ["Ensure Module 5 anti-joins and fan-out prevention feel solid before continuing."],
        },
      ],
    },
    {
      id: "lessons",
      short: "The lessons",
      title: "What is in the module",
      minutes: 2,
      blocks: [
        p("Four lessons unpack every place a subquery can appear, followed by vertical set operations:"),
        {
          type: "pages",
          ids: [
            "m07-scalar-and-in-subqueries",
            "m07-exists-and-correlated",
            "m07-derived-tables",
            "m07-set-operations",
            "m07-review",
            "m07-interview",
          ],
          notes: [
            "Use scalar comparisons (=, >) and IN subqueries without hitting cardinality crashes.",
            "Write correlated subqueries and short-circuiting EXISTS predicates accurately.",
            "Run aggregations-of-aggregations (AVG customer spend, order buckets) via derived tables.",
            "Stack or diff result sets cleanly across PostgreSQL, MySQL 8+, and Oracle MINUS.",
            "Module recap, mini project, real-world refactoring case study, and 15-question quiz.",
            "Twelve interview questions on subqueries, correlation performance, and UNION vs UNION ALL.",
          ],
        },
      ],
    },
    {
      id: "how",
      short: "How to work",
      title: "How to work through it",
      minutes: 2,
      blocks: [
        ol([
          t("Test inner queries standalone first", "Always highlight and run the inner subquery alone to confirm its row count and columns."),
          t("Skip AS on derived table aliases", "PostgreSQL and MySQL require an alias on FROM (...) t, and Oracle rejects ) AS t—use ) t everywhere."),
          t("Default to UNION ALL", "Never pay for a DISTINCT sort via UNION unless you genuinely want duplicates removed."),
        ]),
        note(
          "Dialect alert: EXCEPT vs MINUS",
          "PostgreSQL and MySQL 8.0.31+ use EXCEPT; Oracle uses MINUS (and also supports EXCEPT starting in Oracle 21c).",
        ),
      ],
    },
  ],
  takeaways: [
    "Scalar subqueries (=, >) fail at runtime if they ever return 2+ rows.",
    "Always give derived tables in FROM a short alias without AS: ) t.",
  ],
  next: {
    id: "m07-scalar-and-in-subqueries",
    connection: "Benchmark individual orders and products dynamically with scalar and IN subqueries.",
  },
});
