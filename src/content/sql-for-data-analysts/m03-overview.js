import { overview, p, lead, ol, t, note } from "./_kit.js";

export default overview({
  id: "m03-overview",
  module: 3,
  title: "Module 3: Aggregations and Grouping",
  subtitle: "COUNT, SUM, AVG, GROUP BY, HAVING, conditional aggregation, and ROLLUP across dialects.",
  minutes: 5,
  introduction:
    "Decision-makers rarely inspect raw order rows—they ask for net revenue, unique buyers, and conversion splits by month, state, or status. Module 3 teaches you how SQL collapses rows into exact summaries.",
  objectives: [
    "Contrast COUNT(*), COUNT(col), COUNT(DISTINCT col), SUM, and AVG under NULLs",
    "Filter rows before grouping (WHERE) and filter groups after grouping (HAVING)",
    "Build multi-metric dashboards in one scan with conditional aggregation (CASE vs FILTER)",
    "Generate subtotal and grand-total rows using ROLLUP across PostgreSQL, MySQL, and Oracle",
  ],
  sections: [
    {
      id: "introduction",
      short: "Introduction",
      title: "Where this module fits",
      blocks: [
        lead(
          "After filtering (Module 1) and cleaning (Module 2), aggregating is how you turn transactional ShopNova tables into executive metrics.",
        ),
        {
          type: "pages",
          ids: ["m02-review"],
          notes: ["Make sure Module 2 cleaning and safe division patterns feel second nature first."],
        },
      ],
    },
    {
      id: "lessons",
      short: "The lessons",
      title: "What is in the module",
      minutes: 2,
      blocks: [
        p("Four lessons take you from headline totals to pivoted conditional metrics and subtotals:"),
        {
          type: "pages",
          ids: [
            "m03-count-sum-avg",
            "m03-group-by-having",
            "m03-conditional-aggregation",
            "m03-grouping-sets-rollup",
            "m03-review",
            "m03-interview",
          ],
          notes: [
            "Measure counts, sums, averages, and unique customers without falling into NULL traps.",
            "Split metrics by category or state with GROUP BY and prune buckets using HAVING.",
            "Pivot statuses and channels in one pass with PostgreSQL FILTER or portable CASE.",
            "Produce category subtotals and grand totals with ROLLUP and GROUPING().",
            "Module recap, mini project, real-world case study, and 15-question quiz.",
            "Twelve grouping, NULL-aggregation, and ROLLUP interview questions.",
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
          t("Always check unweighted vs zero-filled AVG", "AVG ignores NULL completely—verify whether a missing row should be skipped or treated as 0."),
          t("Keep non-aggregated columns synced", "Every unaggregated column in SELECT belongs inside GROUP BY."),
          t("Reconcile grand totals", "Whenever you add ROLLUP or filters, verify the sum matches SELECT SUM(...) FROM table."),
        ]),
        note(
          "Dialect alert: ROLLUP and FILTER",
          "PostgreSQL supports FILTER (WHERE ...) cleanly; MySQL uses GROUP BY col WITH ROLLUP rather than GROUP BY ROLLUP(col).",
        ),
      ],
    },
  ],
  takeaways: [
    "Always reconcile aggregated summaries against a plain COUNT(*) / SUM(...) baseline.",
    "Remember WHERE filters raw rows; HAVING filters aggregated groups.",
  ],
  next: {
    id: "m03-count-sum-avg",
    connection: "Start Module 3 by mastering how COUNT, SUM, AVG, MIN, and MAX behave when NULLs exist.",
  },
});
