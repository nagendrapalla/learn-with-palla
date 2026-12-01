import { lesson, part, p, sql, under, warn, h3, ex } from "./_kit.js";

export default lesson({
  id: "m12-stickiness-wau-mau",
  number: 40,
  module: 10,
  title: "Repeat rate and WAU/MAU stickiness",
  subtitle: "Measuring repeat purchase rate and average weekly active users relative to monthly reach.",
  minutes: 15,
  introduction:
    "Acquiring one-time buyers is expensive. Executives track two stickiness vital signs: what % of active customers come back for a second order (repeat rate), and how densely weekly active buyers fill each month (WAU / MAU).",
  objectives: [
    "Compute repeat buyer rate (`>= 2 orders`) cleanly across all buyers without off-by-one `>= 1` bugs",
    "Join weekly WAU snapshots back to monthly MAU to calculate stickiness between 0 and 1",
    "Interpret WAU/MAU bounds (average weekly buyers / distinct monthly buyers)",
  ],
  parts: [
    part("stickiness", "Repeat & WAU/MAU", "1. Measuring repeat buyers and WAU/MAU stickiness", [
      p(
        "Compute per-customer order frequency first, then measure the share of buyers with >= 2 orders. Notice WAU/MAU compares average weekly unique buyers inside a month against total unique buyers across that whole month:",
      ),
      sql(
        `WITH customer_freq AS (
  SELECT customer_id, COUNT(*) AS orders_cnt
  FROM orders
  WHERE status <> 'cancelled'
  GROUP BY customer_id
)
SELECT COUNT(*) AS active_buyers,
       SUM(CASE WHEN orders_cnt >= 2 THEN 1 ELSE 0 END) AS repeat_buyers,
       ROUND(100.0 * SUM(CASE WHEN orders_cnt >= 2 THEN 1 ELSE 0 END) / NULLIF(COUNT(*), 0), 1) AS repeat_rate_pct
FROM customer_freq;`,
        {
          output: `active_buyers | repeat_buyers | repeat_rate_pct
--------------+---------------+----------------
            8 |             5 |            62.5`,
        },
      ),
      under("Why WAU / MAU must always satisfy 0 <= ratio <= 1", [
        p(
          "Every buyer active in any week inside March MUST also belong to March's distinct monthly active set—so any week's `wau` is <= that month's `mau` (except edge weeks crossing month boundaries if you don't filter orders strictly inside the target month!). Truncating both week and month inside the same calendar month preserves exact `0 <= wau_avg / mau <= 1` bounds.",
        ),
      ]),
    ]),
  ],
  mistakes: [
    h3("Common mistakes at this stage"),
    warn(
      "Using SUM(CASE WHEN orders >= 1 ...) for repeat buyers",
      "Anyone with orders = 1 is a one-time buyer! Repeat customers require >= 2 completed orders.",
    ),
    warn(
      "Averaging WAU percentages across a month that skips zero-order weeks vs includes them",
      "Make sure weekly buckets cover active weeks consistently or spine all weeks of the month so weeks without orders aren't silently ignored.",
    ),
  ],
  exercises: [
    ex(
      "m12-l4-ex1",
      "predict",
      "WAU/MAU ratio bounds",
      "Compare average weekly active ShopNova buyers vs MAU in January 2025 (`ORDER_DATE` between 2025-01-01 and 2025-01-31)—why must the ratio sit strictly inside `[0, 1]`?",
      "WITH jan_w AS (\n  SELECT DATE_TRUNC('week', order_date) AS wk,\n         COUNT(DISTINCT customer_id) AS wau\n  FROM orders\n  WHERE order_date >= DATE '2025-01-01' AND order_date < DATE '2025-02-01'\n  GROUP BY 1\n),\njan_m AS (\n  SELECT COUNT(DISTINCT customer_id) AS mau\n  FROM orders\n  WHERE order_date >= DATE '2025-01-01' AND order_date < DATE '2025-02-01'\n)\nSELECT ROUND(AVG(w.wau), 2) AS avg_wau, m.mau,\n       ROUND(AVG(w.wau) / NULLIF(m.mau, 0), 3) AS stickiness\nFROM jan_w w CROSS JOIN jan_m m\nGROUP BY m.mau;",
      `avg_wau | mau | stickiness
--------+-----+-----------
      1 |   5 |        0.2`,
      ["Because every week's unique users are a subset of the month's unique users, avg(wau) <= mau always keeps ratio <= 1."],
      "WITH jan_w AS (\n  SELECT DATE_TRUNC('week', order_date) AS wk,\n         COUNT(DISTINCT customer_id) AS wau\n  FROM orders\n  WHERE order_date >= DATE '2025-01-01' AND order_date < DATE '2025-02-01'\n  GROUP BY 1\n),\njan_m AS (\n  SELECT COUNT(DISTINCT customer_id) AS mau\n  FROM orders\n  WHERE order_date >= DATE '2025-01-01' AND order_date < DATE '2025-02-01'\n)\nSELECT ROUND(AVG(w.wau), 2) AS avg_wau, m.mau,\n       ROUND(AVG(w.wau) / NULLIF(m.mau, 0), 3) AS stickiness\nFROM jan_w w CROSS JOIN jan_m m\nGROUP BY m.mau;",
      "In Jan 2025, 5 unique buyers averaged 1.00 weekly active buyer across active weeks -> stickiness = 0.20 (20%).",
    ),
    ex(
      "m12-l4-ex2",
      "fix",
      "Fix repeat buyer threshold (>= 2)",
      "Someone wrote >= 1 and got 100% repeat rate! Fix the threshold over ALL orders so only multi-order buyers (2+) count.",
      "WITH freq AS (\n  SELECT customer_id, COUNT(*) AS orders_cnt FROM orders GROUP BY customer_id\n)\nSELECT COUNT(*) AS active_buyers,\n       SUM(CASE WHEN orders_cnt >= 1 THEN 1 ELSE 0 END) AS repeat_buyers\nFROM freq;",
      `active_buyers | repeat_buyers
--------------+--------------
            8 |             5`,
      ["Change orders_cnt >= 1 to orders_cnt >= 2."],
      "WITH freq AS (\n  SELECT customer_id, COUNT(*) AS orders_cnt FROM orders GROUP BY customer_id\n)\nSELECT COUNT(*) AS active_buyers,\n       SUM(CASE WHEN orders_cnt >= 2 THEN 1 ELSE 0 END) AS repeat_buyers\nFROM freq;",
      "5 of 8 active buyers placed 2+ total orders (101, 102, 104, 105, 118).",
    ),
    ex(
      "m12-l4-ex3",
      "complete",
      "Safe stickiness division",
      "Complete the stickiness calculation dividing average WAU by NULLIF(mau, 0) per month across 2025 Q1.",
      "WITH w AS (\n  SELECT DATE_TRUNC('month', order_date) AS mth,\n         DATE_TRUNC('week', order_date) AS wk,\n         COUNT(DISTINCT customer_id) AS wau\n  FROM orders\n  WHERE order_date >= DATE '2025-01-01'\n  GROUP BY 1, 2\n),\nm AS (\n  SELECT DATE_TRUNC('month', order_date) AS mth,\n         COUNT(DISTINCT customer_id) AS mau\n  FROM orders\n  WHERE order_date >= DATE '2025-01-01'\n  GROUP BY 1\n)\nSELECT m.mth, m.mau,\n       ROUND(AVG(w.wau), 2) AS avg_wau,\n       ROUND(___, 3) AS stickiness\nFROM m INNER JOIN w ON w.mth = m.mth\nGROUP BY m.mth, m.mau\nORDER BY m.mth;",
      `mth        | mau | avg_wau | stickiness
-----------+-----+---------+-----------
2025-01-01 |   5 |       1 |        0.2
2025-02-01 |   4 |    1.33 |       0.33
2025-03-01 |   4 |       1 |       0.25`,
      ["Compute 1.0 * AVG(w.wau) / NULLIF(m.mau, 0)."],
      "WITH w AS (\n  SELECT DATE_TRUNC('month', order_date) AS mth,\n         DATE_TRUNC('week', order_date) AS wk,\n         COUNT(DISTINCT customer_id) AS wau\n  FROM orders\n  WHERE order_date >= DATE '2025-01-01'\n  GROUP BY 1, 2\n),\nm AS (\n  SELECT DATE_TRUNC('month', order_date) AS mth,\n         COUNT(DISTINCT customer_id) AS mau\n  FROM orders\n  WHERE order_date >= DATE '2025-01-01'\n  GROUP BY 1\n)\nSELECT m.mth, m.mau,\n       ROUND(AVG(w.wau), 2) AS avg_wau,\n       ROUND(1.0 * AVG(w.wau) / NULLIF(m.mau, 0), 3) AS stickiness\nFROM m INNER JOIN w ON w.mth = m.mth\nGROUP BY m.mth, m.mau\nORDER BY m.mth;",
      "Monthly WAU/MAU rises to 0.333 in February before settling back at 0.250 in March.",
    ),
    ex(
      "m12-l4-ex4",
      "build",
      "Monthly Active Buyers (MAU)",
      "Compute monthly active buyers (MAU = COUNT(DISTINCT customer_id)) for every month present in ShopNova orders sorted chronologically.",
      "SELECT DATE_TRUNC('month', order_date) AS month,\n       ___ AS mau\nFROM orders\nGROUP BY 1\nORDER BY 1;",
      `month      | mau
-----------+----
2024-12-01 |   3
2025-01-01 |   5
2025-02-01 |   4
2025-03-01 |   4`,
      ["Use COUNT(DISTINCT customer_id) AS mau."],
      "SELECT DATE_TRUNC('month', order_date) AS month,\n       COUNT(DISTINCT customer_id) AS mau\nFROM orders\nGROUP BY 1\nORDER BY 1;",
      "Monthly active customers peak at 5 in January 2025.",
    ),
    ex(
      "m12-l4-ex5",
      "build",
      "Weekly Active Buyers (WAU) in February–March 2025",
      "Compute WAU per Monday-start week (`DATE_TRUNC('week', order_date)`) for orders from 2025-02-01 onward.",
      "SELECT ___ AS week_start,\n       COUNT(DISTINCT customer_id) AS wau\nFROM orders\nWHERE order_date >= DATE '2025-02-01'\nGROUP BY 1\nORDER BY 1;",
      `week_start | wau
-----------+----
2025-02-03 |   1
2025-02-10 |   2
2025-02-17 |   1
2025-02-24 |   1
2025-03-03 |   1
2025-03-10 |   1
2025-03-24 |   1`,
      ["Use DATE_TRUNC('week', order_date) in SELECT and GROUP BY 1."],
      "SELECT DATE_TRUNC('week', order_date) AS week_start,\n       COUNT(DISTINCT customer_id) AS wau\nFROM orders\nWHERE order_date >= DATE '2025-02-01'\nGROUP BY 1\nORDER BY 1;",
      "Week of 2025-02-10 saw two distinct buyers (115 Sofia Rossi and 101 Ava Chen).",
    ),
    ex(
      "m12-l4-ex6",
      "challenge",
      "Fleet-wide repeat rate across all signed-up customers",
      "Join all 10 ShopNova customers LEFT JOIN orders to compute fleet_repeat_pct (customers with >= 2 orders out of all 10 customers, including Hana Sato and Lucas Meyer who have 0).",
      "WITH buyer_counts AS (\n  SELECT c.customer_id, COUNT(o.order_id) AS orders_cnt\n  FROM customers c\n  LEFT JOIN orders o ON o.customer_id = c.customer_id\n  GROUP BY c.customer_id\n)\nSELECT COUNT(*) AS total_customers,\n       SUM(CASE WHEN orders_cnt >= 2 THEN 1 ELSE 0 END) AS repeat_buyers,\n       ___ AS fleet_repeat_pct\nFROM buyer_counts;",
      `total_customers | repeat_buyers | fleet_repeat_pct
----------------+---------------+-----------------
             10 |             5 |               50`,
      ["Divide 100.0 * repeat_buyers by NULLIF(COUNT(*), 0)."],
      "WITH buyer_counts AS (\n  SELECT c.customer_id, COUNT(o.order_id) AS orders_cnt\n  FROM customers c\n  LEFT JOIN orders o ON o.customer_id = c.customer_id\n  GROUP BY c.customer_id\n)\nSELECT COUNT(*) AS total_customers,\n       SUM(CASE WHEN orders_cnt >= 2 THEN 1 ELSE 0 END) AS repeat_buyers,\n       ROUND(100.0 * SUM(CASE WHEN orders_cnt >= 2 THEN 1 ELSE 0 END) / NULLIF(COUNT(*), 0), 1) AS fleet_repeat_pct\nFROM buyer_counts;",
      "Counting against all 10 registered buyers (5 / 10 = 50.0%) avoids survivor bias compared with dividing only by active buyers (5 / 8 = 62.5%).",
    ),
  ],
  takeaways: [
    "Repeat buyers require >= 2 valid orders; verify whether denominator is active buyers or total signups.",
    "Always group both weekly WAU and monthly MAU within consistent calendar windows so stickiness stays inside [0, 1].",
  ],
  references: [
    {
      title: "a16z DAU/MAU & WAU/MAU Product Stickiness Guide",
      author: "Andrew Chen / Andreessen Horowitz",
      url: "https://a16z.com/",
      note: "Benchmarking weekly vs monthly engagement ratios.",
    },
    {
      title: "PostgreSQL Date/Time Functions (DATE_TRUNC)",
      author: "PostgreSQL Global Development Group",
      url: "https://www.postgresql.org/docs/16/functions-datetime.html",
      note: "Monthly and Monday-week aggregation keys.",
    },
  ],
  next: {
    id: "m12-review",
    connection: "Review Module 10 with a retention mini project, real-world case study, and 15-question quiz.",
  },
});
