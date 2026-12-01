import { overview, p, lead, ol, t, note } from "./_kit.js";

export default overview({
  id: "m10-overview",
  module: 9,
  title: "Module 9: Window Functions: Running Totals and Frames",
  subtitle: "Cumulative totals, LAG/LEAD period-over-period growth, rolling moving averages, ROWS vs RANGE, and LAST_VALUE.",
  minutes: 5,
  introduction:
    "Time-series analytics relies on looking backward and forward across rows without self-joining the table. Module 9 masters running totals, MoM/DoD growth with LAG and LEAD, explicit ROWS vs default RANGE frames, and the classic LAST_VALUE trap.",
  objectives: [
    "Compute deterministic running balances and Pareto shares using ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW",
    "Measure period-over-period revenue changes and time-between-orders using LAG and LEAD",
    "Avoid default RANGE peer double-counting by specifying exact ROWS window frames for moving averages",
    "Side-step SQL's default frame trap on LAST_VALUE() using UNBOUNDED FOLLOWING or reversed FIRST_VALUE",
  ],
  sections: [
    {
      id: "introduction",
      short: "Introduction",
      title: "Where this module fits",
      blocks: [
        lead(
          "This module closes Intermediate SQL (Level 2). Building on Module 8's ranking functions, you now add time-ordered frames across TrustBank balances, daily_orders, and ShopNova order timelines.",
        ),
        {
          type: "pages",
          ids: ["m09-review"],
          notes: ["Revisit Module 8 OVER() partitioning and ranking fundamentals first if needed."],
        },
      ],
    },
    {
      id: "lessons",
      short: "The lessons",
      title: "What is in the module",
      minutes: 2,
      blocks: [
        p("Four focused lessons unlock every cumulative and rolling-window pattern:"),
        {
          type: "pages",
          ids: [
            "m10-running-totals",
            "m10-lag-lead-growth",
            "m10-moving-averages-frames",
            "m10-last-value-trap",
            "m10-review",
            "m10-interview",
          ],
          notes: [
            "Calculate running sums and cumulative account balances deterministically.",
            "Measure daily growth rates and customer repurchase intervals with LAG and LEAD.",
            "Distinguish ROWS (physical count) from RANGE (logical value range) in rolling averages.",
            "Understand why default LAST_VALUE only sees the current row and fix it cleanly.",
            "Module recap, mini project, real-world time-series case study, and 15-question quiz.",
            "Twelve interview questions on frames, LAG/LEAD, moving averages, and LAST_VALUE.",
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
          t("Write the explicit frame every time", "Whenever OVER includes ORDER BY, write ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW rather than relying on the default RANGE frame."),
          t("Partition before ordering", "Never omit PARTITION BY customer_id or account_id on LAG/LEAD or balances leak between accounts."),
          t("Test tied dates", "Remember SQL's default RANGE groups tied timestamps together—add a unique tie-breaker like event_seq or order_id."),
        ]),
        note(
          "Window syntax works across all three dialects",
          "PostgreSQL, MySQL 8.0+, and Oracle all share standard ROWS BETWEEN / RANGE BETWEEN frame syntax.",
        ),
      ],
    },
  ],
  takeaways: [
    "Explicit ROWS frames make running totals and moving averages predictable even when dates repeat.",
    "LAST_VALUE without ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING returns CURRENT ROW.",
  ],
  next: {
    id: "m10-running-totals",
    connection: "Compute cumulative daily revenue and partitioned TrustBank balances with explicit ROWS frames.",
  },
});
