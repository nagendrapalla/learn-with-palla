import { overview, p, lead, ol, t, note } from "./_kit.js";

export default overview({
  id: "m14-overview",
  module: 12,
  title: "Module 12: Execution Plans, Indexes, and Tuning",
  subtitle: "Reading EXPLAIN ANALYZE plans, sargable filters, composite B-tree index order, and O(N) rewrites.",
  minutes: 5,
  introduction:
    "Correct SQL that times out on 50 million rows still fails in production. Module 12 teaches how PostgreSQL, MySQL, and Oracle actually plan and execute your queries—turning full table scans and slow O(N^2) correlations into single-pass indexed queries.",
  objectives: [
    "Read EXPLAIN ANALYZE plans to distinguish sequential scans, index scans, and join strategies",
    "Keep WHERE predicates sargable and design optimal composite B-tree column order",
    "Prune intermediate result sets by filtering and pre-aggregating early inside CTEs",
    "Replace quadratic correlated subqueries cleanly with single-pass window functions and prove exact row parity",
  ],
  sections: [
    {
      id: "introduction",
      short: "Introduction",
      title: "Where this module fits",
      blocks: [
        lead(
          "This final core module completes Advanced SQL & Tuning (Level 3). Once you finish it and its review, jump down to Practice for 15 standalone multi-table SQL projects and 12 modules of interview prep.",
        ),
        {
          type: "pages",
          ids: ["m13-review"],
          notes: ["Review Module 11 behavioral pipelines before diving into physical execution plans."],
        },
      ],
    },
    {
      id: "lessons",
      short: "The lessons",
      title: "What is in the module",
      minutes: 2,
      blocks: [
        p("Four performance-tuning lessons turn query speed from guesswork into evidence-driven engineering:"),
        {
          type: "pages",
          ids: [
            "m14-reading-explain-plans",
            "m14-indexes-and-sargability",
            "m14-reducing-rows-early",
            "m14-rewriting-slow-queries",
            "m14-review",
            "m14-interview",
          ],
          notes: [
            "Inspect actual timing, scan types, and estimated-vs-actual row mismatches across engines.",
            "Eliminate function-wrapped WHERE filters and put equality columns first in composite indexes.",
            "Filter dates and project slim columns before joining billion-row fact tables.",
            "Turn slow per-row correlated subqueries into single-scan window functions.",
            "Module recap, mini project, real-world latency case study, and 15-question quiz.",
            "Twelve performance tuning and execution-plan interview questions.",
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
          t("Measure plans before guessing", "Check EXPLAIN ANALYZE (actual time & rows) instead of running plain EXPLAIN estimates alone."),
          t("Spot optimizer blind spots", "Huge gaps between estimated and actual rows call for ANALYZE / statistics refresh."),
          t("Always prove row equivalence after tuning", "Never ship a fast refactor until EXCEPT / MINUS returns 0 diff rows against the original query."),
        ]),
        note(
          "Note on small sample tables",
          "On tiny 18-row ShopNova tables, planners rightly choose sequential scans because 1 page fits in RAM—the exact indexing and sargability rules shine at 100k–100M+ rows.",
        ),
      ],
    },
  ],
  takeaways: [
    "Always leave indexed columns bare in WHERE predicates (sargable) rather than wrapping them in functions.",
    "Verify rewritten fast queries return 0 diff rows via EXCEPT / MINUS before shipping.",
  ],
  next: {
    id: "m14-reading-explain-plans",
    connection: "Learn to read EXPLAIN ANALYZE execution plans across PostgreSQL, MySQL 8+, and Oracle.",
  },
});
