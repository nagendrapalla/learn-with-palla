import { overview, p, lead, ol, t, note } from "./_kit.js";

export default overview({
  id: "m09-overview",
  module: 8,
  title: "Module 8: Window Functions: Ranking and Partitions",
  subtitle: "OVER (PARTITION BY ...), share-of-total metrics, ROW_NUMBER deduplication, RANK vs DENSE_RANK, and NTILE.",
  minutes: 5,
  introduction:
    "GROUP BY collapses multiple detail rows into one summary row. Window functions let you compute category totals, percentages of total, rankings, and percentiles while keeping every underlying row visible.",
  objectives: [
    "Attach group aggregates alongside individual rows using OVER (PARTITION BY ...)",
    "Deduplicate noisy tables cleanly by filtering ROW_NUMBER() = 1 inside a CTE",
    "Distinguish ROW_NUMBER, RANK, and DENSE_RANK for Top-N per group with ties",
    "Split customers and orders into quantiles cleanly using NTILE(N)",
  ],
  sections: [
    {
      id: "introduction",
      short: "Introduction",
      title: "Where this module fits",
      blocks: [
        lead(
          "Window functions are one of the highest-leverage skills in modern analytics SQL—supported identically across PostgreSQL, MySQL 8.0+, and Oracle.",
        ),
        {
          type: "pages",
          ids: ["m08-review"],
          notes: ["Make sure Module 7 CTE pipelines feel natural before filtering window ranks via CTEs."],
        },
      ],
    },
    {
      id: "lessons",
      short: "The lessons",
      title: "What is in the module",
      minutes: 2,
      blocks: [
        p("Four lessons take you from OVER() shares to deduplicating TrustBank transactions and Top-N leaderboards:"),
        {
          type: "pages",
          ids: [
            "m09-over-partition-by",
            "m09-row-number-dedupe",
            "m09-rank-dense-rank",
            "m09-ntile-deciles",
            "m09-review",
            "m09-interview",
          ],
          notes: [
            "Calculate percentages of customer spend or category totals without collapsing rows.",
            "Remove duplicate TrustBank transaction 7002 cleanly with deterministic tie-breakers.",
            "Handle price or revenue ties accurately using RANK() vs DENSE_RANK().",
            "Bucket buyers into quartiles and quintiles with NTILE(N) for Pareto and RFM reporting.",
            "Module recap, mini project, real-world deduplication case study, and 15-question quiz.",
            "Twelve window function ranking, deduplication, and QUALIFY/CTE interview questions.",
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
          t("Filter window outputs in a CTE", "Because SQL runs SELECT/window evaluation AFTER WHERE, wrap window columns in a WITH step before writing WHERE rn = 1."),
          t("Include unique tie-breakers in ORDER BY", "Whenever ranking or deduplicating, end ORDER BY with primary keys (updated_at DESC, event_seq DESC) so winners never swap randomly."),
          t("Compare ties explicitly", "Remember products #4/#5 (149) and #8/#9 (75) in ShopNova test ROW_NUMBER vs RANK vs DENSE_RANK immediately."),
        ]),
        note(
          "Why PostgreSQL, MySQL 8, and Oracle all require a CTE for filtering",
          "Unlike Snowflake or BigQuery which have QUALIFY, PostgreSQL, MySQL, and Oracle filter window ranks via a CTE or subquery (WHERE rn <= 3).",
        ),
      ],
    },
  ],
  takeaways: [
    "Window functions preserve input row grain unless combined explicitly with GROUP BY.",
    "Always wrap window rankings inside a CTE before filtering with WHERE.",
  ],
  next: {
    id: "m09-over-partition-by",
    connection: "Compute category share of total and customer deltas alongside raw rows using OVER (PARTITION BY ...).",
  },
});
