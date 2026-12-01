import { lesson, part, p, sql, sqlTabs, table, under, warn, h3, ex } from "./_kit.js";

export default lesson({
  id: "m12-cohort-retention",
  number: 39,
  module: 10,
  title: "Cohort retention tables and rates",
  subtitle: "Computing month offsets cleanly across dialects and dividing by Month-0 cohort size.",
  minutes: 15,
  introduction:
    "Once every customer has a cohort_month, joining back to orders lets you measure how many buyers return in Month 1, Month 2, and Month 3. Computing the month offset (`month_n`) correctly across PostgreSQL, MySQL, and Oracle is where analysts earn their stripes.",
  objectives: [
    "Calculate integer month_n (`order_month - cohort_month`) in PostgreSQL, MySQL, and Oracle",
    "Prevent retention > 100% by counting COUNT(DISTINCT o.customer_id) inside every cell",
    "Attach cohort_size via FIRST_VALUE(active_buyers) OVER (PARTITION BY cohort_month ORDER BY month_n) to compute retention_pct",
  ],
  parts: [
    part("retention-calc", "Month-N retention", "1. Month differences and retention percentages across dialects", [
      p(
        "Watch how Dec 2024 cohort (`101`, `102`, `104` = 3 buyers) retains in ShopNova: Month 0 = 3/3 (100%), Month 1 = 3/3 (100%—all three ordered again in Jan!), Month 2 = 1/3 (33.3%), Month 3 = 1/3 (33.3%):",
      ),
      table(
        ["Months between cohort_month and order_month"],
        ["PostgreSQL", "(EXTRACT(YEAR FROM AGE(om, cm)) * 12 + EXTRACT(MONTH FROM AGE(om, cm)))::int"],
        ["MySQL 8.0+", "TIMESTAMPDIFF(MONTH, cm, om)"],
        ["Oracle 19c/23ai", "ROUND(MONTHS_BETWEEN(om, cm))"],
      ),
      sqlTabs(
        sql(
          `WITH cohorts AS (
  SELECT customer_id, DATE_TRUNC('month', MIN(order_date))::date AS cohort_month
  FROM orders
  GROUP BY customer_id
),
activity AS (
  SELECT c.cohort_month,
         (EXTRACT(YEAR FROM o.order_date) - EXTRACT(YEAR FROM c.cohort_month)) * 12
         + (EXTRACT(MONTH FROM o.order_date) - EXTRACT(MONTH FROM c.cohort_month)) AS month_n,
         COUNT(DISTINCT o.customer_id) AS active_buyers
  FROM cohorts c
  INNER JOIN orders o ON o.customer_id = c.customer_id
  GROUP BY 1, 2
)
SELECT cohort_month, month_n, active_buyers,
       ROUND(100.0 * active_buyers / FIRST_VALUE(active_buyers) OVER (PARTITION BY cohort_month ORDER BY month_n), 1) AS retention_pct
FROM activity
ORDER BY cohort_month, month_n;`,
          {
            output: `cohort_month | month_n | active_buyers | retention_pct
-------------+---------+---------------+--------------
2024-12-01   |       0 |             3 |           100
2024-12-01   |       1 |             3 |           100
2024-12-01   |       2 |             1 |          33.3
2024-12-01   |       3 |             1 |          33.3
2025-01-01   |       0 |             2 |           100
2025-01-01   |       1 |             1 |            50
2025-01-01   |       2 |             2 |           100
2025-02-01   |       0 |             2 |           100
2025-03-01   |       0 |             1 |           100`,
          },
        ),
        sql(
          `WITH cohorts AS (
  SELECT customer_id, DATE_FORMAT(MIN(order_date), '%Y-%m-01') AS cohort_month
  FROM orders
  GROUP BY customer_id
),
activity AS (
  SELECT c.cohort_month,
         TIMESTAMPDIFF(MONTH, c.cohort_month, DATE_FORMAT(o.order_date, '%Y-%m-01')) AS month_n,
         COUNT(DISTINCT o.customer_id) AS active_buyers
  FROM cohorts c
  INNER JOIN orders o ON o.customer_id = c.customer_id
  GROUP BY 1, 2
)
SELECT cohort_month, month_n, active_buyers,
       ROUND(100.0 * active_buyers / FIRST_VALUE(active_buyers) OVER (PARTITION BY cohort_month ORDER BY month_n), 1) AS retention_pct
FROM activity
ORDER BY cohort_month, month_n;`,
        ),
        sql(
          `WITH cohorts AS (
  SELECT customer_id, TRUNC(MIN(order_date), 'MM') AS cohort_month
  FROM orders
  GROUP BY customer_id
),
activity AS (
  SELECT c.cohort_month,
         ROUND(MONTHS_BETWEEN(TRUNC(o.order_date, 'MM'), c.cohort_month)) AS month_n,
         COUNT(DISTINCT o.customer_id) AS active_buyers
  FROM cohorts c
  INNER JOIN orders o ON o.customer_id = c.customer_id
  GROUP BY c.cohort_month, ROUND(MONTHS_BETWEEN(TRUNC(o.order_date, 'MM'), c.cohort_month))
)
SELECT cohort_month, month_n, active_buyers,
       ROUND(100.0 * active_buyers / FIRST_VALUE(active_buyers) OVER (PARTITION BY cohort_month ORDER BY month_n), 1) AS retention_pct
FROM activity
ORDER BY cohort_month, month_n;`,
        ),
      ),
      under("Why you avoid dividing calendar days by 30 for month_n", [
        p(
          "Dividing `(order_date - cohort_date) / 30` breaks across 28-day Feb and 31-day Jan/Mar—putting two February orders into month_n = 0 or jumping over month_n = 1! Truncating both dates to the 1st of the month first guarantees crisp calendar-month alignment (`month_n = 0, 1, 2...`).",
        ),
      ]),
    ]),
  ],
  mistakes: [
    h3("Common mistakes at this stage"),
    warn(
      "Putting COUNT(*) instead of COUNT(DISTINCT o.customer_id)",
      "In Jan 2025 (month_n = 1), Maya Lin placed THREE orders (`5005, 5006, 5007`)! Using COUNT(*) reports 5 active rows over 3 buyers = 166.7% Month-1 retention!",
    ),
    warn(
      "Mismatched WHERE status filters between cohorts and activity",
      "If cohorts excluded cancelled orders (`cohort_month` shifts later for customer 118) while activity included cancelled orders, order 5009 creates a bogus negative `month_n = -1`!",
    ),
  ],
  exercises: [
    ex(
      "m12-l3-ex1",
      "predict",
      "Month-0 retention baseline",
      "Verify that for EVERY acquisition cohort in ShopNova, Month 0 retention equals 100.0% cleanly when counting distinct buyers.",
      "WITH cohorts AS (\n  SELECT customer_id, DATE_TRUNC('month', MIN(order_date))::date AS cohort_month FROM orders GROUP BY customer_id\n),\nactivity AS (\n  SELECT c.cohort_month,\n         TIMESTAMPDIFF(MONTH, c.cohort_month, DATE_TRUNC('month', o.order_date)::date) AS month_n,\n         COUNT(DISTINCT o.customer_id) AS buyers\n  FROM cohorts c INNER JOIN orders o ON o.customer_id = c.customer_id\n  GROUP BY 1, 2\n)\nSELECT cohort_month, month_n, buyers,\n       ROUND(100.0 * buyers / FIRST_VALUE(buyers) OVER (PARTITION BY cohort_month ORDER BY month_n), 1) AS retention_pct\nFROM activity\nWHERE month_n = 0\nORDER BY cohort_month;",
      `cohort_month | month_n | buyers | retention_pct
-------------+---------+--------+--------------
2024-12-01   |       0 |      3 |           100
2025-01-01   |       0 |      2 |           100
2025-02-01   |       0 |      2 |           100
2025-03-01   |       0 |      1 |           100`,
      ["Every buyer in a cohort bought in their own cohort_month, so Month 0 always equals 100.0%."],
      "WITH cohorts AS (\n  SELECT customer_id, DATE_TRUNC('month', MIN(order_date))::date AS cohort_month FROM orders GROUP BY customer_id\n),\nactivity AS (\n  SELECT c.cohort_month,\n         TIMESTAMPDIFF(MONTH, c.cohort_month, DATE_TRUNC('month', o.order_date)::date) AS month_n,\n         COUNT(DISTINCT o.customer_id) AS buyers\n  FROM cohorts c INNER JOIN orders o ON o.customer_id = c.customer_id\n  GROUP BY 1, 2\n)\nSELECT cohort_month, month_n, buyers,\n       ROUND(100.0 * buyers / FIRST_VALUE(buyers) OVER (PARTITION BY cohort_month ORDER BY month_n), 1) AS retention_pct\nFROM activity\nWHERE month_n = 0\nORDER BY cohort_month;",
      "In every healthy retention table, month_n = 0 ALWAYS anchors at 100%!",
    ),
    ex(
      "m12-l3-ex2",
      "fix",
      "Stop retention exceeding 100% on Month 1",
      "Because COUNT(*) counts Maya Lin's 3 January orders separately, Dec 2024 Month 1 retention jumps to 166.7%! Fix it with COUNT(DISTINCT o.customer_id).",
      "WITH cohorts AS (\n  SELECT customer_id, DATE_TRUNC('month', MIN(order_date))::date AS cohort_month FROM orders GROUP BY customer_id\n),\nactivity AS (\n  SELECT c.cohort_month,\n         TIMESTAMPDIFF(MONTH, c.cohort_month, DATE_TRUNC('month', o.order_date)::date) AS month_n,\n         COUNT(*) AS active_buyers\n  FROM cohorts c INNER JOIN orders o ON o.customer_id = c.customer_id\n  WHERE c.cohort_month = DATE '2024-12-01'\n  GROUP BY 1, 2\n)\nSELECT month_n, active_buyers,\n       ROUND(100.0 * active_buyers / FIRST_VALUE(active_buyers) OVER (ORDER BY month_n), 1) AS retention_pct\nFROM activity ORDER BY month_n;",
      `month_n | active_buyers | retention_pct
--------+---------------+--------------
      0 |             3 |           100
      1 |             3 |           100
      2 |             1 |          33.3
      3 |             1 |          33.3`,
      ["Count COUNT(DISTINCT o.customer_id) instead of COUNT(*)."],
      "WITH cohorts AS (\n  SELECT customer_id, DATE_TRUNC('month', MIN(order_date))::date AS cohort_month FROM orders GROUP BY customer_id\n),\nactivity AS (\n  SELECT c.cohort_month,\n         TIMESTAMPDIFF(MONTH, c.cohort_month, DATE_TRUNC('month', o.order_date)::date) AS month_n,\n         COUNT(DISTINCT o.customer_id) AS active_buyers\n  FROM cohorts c INNER JOIN orders o ON o.customer_id = c.customer_id\n  WHERE c.cohort_month = DATE '2024-12-01'\n  GROUP BY 1, 2\n)\nSELECT month_n, active_buyers,\n       ROUND(100.0 * active_buyers / FIRST_VALUE(active_buyers) OVER (ORDER BY month_n), 1) AS retention_pct\nFROM activity ORDER BY month_n;",
      "COUNT(DISTINCT o.customer_id) ensures multiple orders in the same month count each retained customer once.",
    ),
    ex(
      "m12-l3-ex3",
      "complete",
      "Attach Month-0 cohort denominator via FIRST_VALUE",
      "Complete the window expression extracting Month-0 cohort size for each cohort_month partition.",
      "WITH cohorts AS (\n  SELECT customer_id, DATE_TRUNC('month', MIN(order_date))::date AS cohort_month FROM orders GROUP BY customer_id\n),\nactivity AS (\n  SELECT c.cohort_month,\n         TIMESTAMPDIFF(MONTH, c.cohort_month, DATE_TRUNC('month', o.order_date)::date) AS month_n,\n         COUNT(DISTINCT o.customer_id) AS buyers\n  FROM cohorts c INNER JOIN orders o ON o.customer_id = c.customer_id\n  GROUP BY 1, 2\n)\nSELECT cohort_month, month_n, buyers,\n       ___ AS cohort_size\nFROM activity\nWHERE cohort_month <= DATE '2025-01-01'\nORDER BY cohort_month, month_n;",
      `cohort_month | month_n | buyers | cohort_size
-------------+---------+--------+------------
2024-12-01   |       0 |      3 |           3
2024-12-01   |       1 |      3 |           3
2024-12-01   |       2 |      1 |           3
2024-12-01   |       3 |      1 |           3
2025-01-01   |       0 |      2 |           2
2025-01-01   |       1 |      1 |           2
2025-01-01   |       2 |      2 |           2`,
      ["Use FIRST_VALUE(buyers) OVER (PARTITION BY cohort_month ORDER BY month_n)."],
      "WITH cohorts AS (\n  SELECT customer_id, DATE_TRUNC('month', MIN(order_date))::date AS cohort_month FROM orders GROUP BY customer_id\n),\nactivity AS (\n  SELECT c.cohort_month,\n         TIMESTAMPDIFF(MONTH, c.cohort_month, DATE_TRUNC('month', o.order_date)::date) AS month_n,\n         COUNT(DISTINCT o.customer_id) AS buyers\n  FROM cohorts c INNER JOIN orders o ON o.customer_id = c.customer_id\n  GROUP BY 1, 2\n)\nSELECT cohort_month, month_n, buyers,\n       FIRST_VALUE(buyers) OVER (PARTITION BY cohort_month ORDER BY month_n) AS cohort_size\nFROM activity\nWHERE cohort_month <= DATE '2025-01-01'\nORDER BY cohort_month, month_n;",
      "Ordering by month_n ASC pins Month 0 cleanly at row 1 inside each cohort partition.",
    ),
    ex(
      "m12-l3-ex4",
      "build",
      "Oracle MONTHS_BETWEEN offset",
      "Write the Oracle month-offset query computing `ROUND(MONTHS_BETWEEN(TRUNC(o.order_date, 'MM'), c.cohort_month))` for the Dec 2024 cohort.",
      "WITH cohorts AS (\n  SELECT customer_id, TRUNC(MIN(order_date), 'MM') AS cohort_month FROM orders GROUP BY customer_id\n)\nSELECT c.cohort_month,\n       ___ AS month_n,\n       COUNT(DISTINCT o.customer_id) AS buyers\nFROM cohorts c INNER JOIN orders o ON o.customer_id = c.customer_id\nWHERE c.cohort_month = DATE '2024-12-01'\nGROUP BY c.cohort_month, ___\nORDER BY month_n;",
      `cohort_month | month_n | buyers
-------------+---------+-------
2024-12-01   |       0 |      3
2024-12-01   |       1 |      3
2024-12-01   |       2 |      1
2024-12-01   |       3 |      1`,
      ["Truncate both endpoints to 'MM' and pass (later_month, cohort_month) to ROUND(MONTHS_BETWEEN(...))."],
      "WITH cohorts AS (\n  SELECT customer_id, TRUNC(MIN(order_date), 'MM') AS cohort_month FROM orders GROUP BY customer_id\n)\nSELECT c.cohort_month,\n       ROUND(MONTHS_BETWEEN(TRUNC(o.order_date, 'MM'), c.cohort_month)) AS month_n,\n       COUNT(DISTINCT o.customer_id) AS buyers\nFROM cohorts c INNER JOIN orders o ON o.customer_id = c.customer_id\nWHERE c.cohort_month = DATE '2024-12-01'\nGROUP BY c.cohort_month, ROUND(MONTHS_BETWEEN(TRUNC(o.order_date, 'MM'), c.cohort_month))\nORDER BY month_n;",
      "In Oracle, MONTHS_BETWEEN takes later_date first and returns exact whole numbers when both inputs are floored to day 1.",
    ),
    ex(
      "m12-l3-ex5",
      "build",
      "MySQL TIMESTAMPDIFF(MONTH, ...) offset",
      "Write the MySQL 8.0 cohort retention query using TIMESTAMPDIFF(MONTH, c.cohort_month, DATE_FORMAT(o.order_date, '%Y-%m-01')) for cohort '2024-12-01'.",
      "WITH cohorts AS (\n  SELECT customer_id, DATE_FORMAT(MIN(order_date), '%Y-%m-01') AS cohort_month FROM orders GROUP BY customer_id\n)\nSELECT c.cohort_month,\n       ___ AS month_n,\n       COUNT(DISTINCT o.customer_id) AS buyers\nFROM cohorts c INNER JOIN orders o ON o.customer_id = c.customer_id\nWHERE c.cohort_month = '2024-12-01'\nGROUP BY 1, 2\nORDER BY month_n;",
      `cohort_month | month_n | buyers
-------------+---------+-------
2024-12-01   |       0 |      3
2024-12-01   |       1 |      3
2024-12-01   |       2 |      1
2024-12-01   |       3 |      1`,
      ["MySQL TIMESTAMPDIFF takes (MONTH, start_date, end_date) — note earlier date FIRST, opposite of DATEDIFF!"],
      "WITH cohorts AS (\n  SELECT customer_id, DATE_FORMAT(MIN(order_date), '%Y-%m-01') AS cohort_month FROM orders GROUP BY customer_id\n)\nSELECT c.cohort_month,\n       TIMESTAMPDIFF(MONTH, c.cohort_month, DATE_FORMAT(o.order_date, '%Y-%m-01')) AS month_n,\n       COUNT(DISTINCT o.customer_id) AS buyers\nFROM cohorts c INNER JOIN orders o ON o.customer_id = c.customer_id\nWHERE c.cohort_month = '2024-12-01'\nGROUP BY 1, 2\nORDER BY month_n;",
      "Remember MySQL's classic argument reversal: DATEDIFF(end, start) vs TIMESTAMPDIFF(unit, start, end)!",
    ),
    ex(
      "m12-l3-ex6",
      "challenge",
      "Rank cohorts by Month-1 retention",
      "Combine the full retention CTE pipeline to return EVERY cohort with Month-1 data (`month_n = 1`), ranked lowest Month-1 retention_pct first so growth teams spot weak acquisition waves.",
      "WITH cohorts AS (\n  SELECT customer_id, DATE_TRUNC('month', MIN(order_date))::date AS cohort_month FROM orders GROUP BY customer_id\n),\nactivity AS (\n  SELECT c.cohort_month,\n         TIMESTAMPDIFF(MONTH, c.cohort_month, DATE_TRUNC('month', o.order_date)::date) AS month_n,\n         COUNT(DISTINCT o.customer_id) AS buyers\n  FROM cohorts c INNER JOIN orders o ON o.customer_id = c.customer_id\n  GROUP BY 1, 2\n),\nretention AS (\n  SELECT cohort_month, month_n, buyers,\n         ROUND(100.0 * buyers / FIRST_VALUE(buyers) OVER (PARTITION BY cohort_month ORDER BY month_n), 1) AS retention_pct\n  FROM activity\n)\nSELECT cohort_month, buyers, retention_pct\nFROM retention\nWHERE ___\nORDER BY retention_pct ASC, cohort_month ASC;",
      `cohort_month | buyers | retention_pct
-------------+--------+--------------
2025-01-01   |      1 |            50
2024-12-01   |      3 |           100`,
      ["Filter WHERE month_n = 1."],
      "WITH cohorts AS (\n  SELECT customer_id, DATE_TRUNC('month', MIN(order_date))::date AS cohort_month FROM orders GROUP BY customer_id\n),\nactivity AS (\n  SELECT c.cohort_month,\n         TIMESTAMPDIFF(MONTH, c.cohort_month, DATE_TRUNC('month', o.order_date)::date) AS month_n,\n         COUNT(DISTINCT o.customer_id) AS buyers\n  FROM cohorts c INNER JOIN orders o ON o.customer_id = c.customer_id\n  GROUP BY 1, 2\n),\nretention AS (\n  SELECT cohort_month, month_n, buyers,\n         ROUND(100.0 * buyers / FIRST_VALUE(buyers) OVER (PARTITION BY cohort_month ORDER BY month_n), 1) AS retention_pct\n  FROM activity\n)\nSELECT cohort_month, buyers, retention_pct\nFROM retention\nWHERE month_n = 1\nORDER BY retention_pct ASC, cohort_month ASC;",
      "Filtering on a computed CTE column isolates Month-1 drop-offs cleanly across cohorts.",
    ),
  ],
  takeaways: [
    "Always count COUNT(DISTINCT customer_id) inside retention cells so repeat same-month buyers stay bounded <= 100%.",
    "Remember TIMESTAMPDIFF(MONTH, start, end) vs Oracle MONTHS_BETWEEN(end, start) argument order.",
  ],
  references: [
    {
      title: "PostgreSQL Age and Date Arithmetic",
      author: "PostgreSQL Global Development Group",
      url: "https://www.postgresql.org/docs/16/functions-datetime.html",
      note: "Computing exact calendar month intervals.",
    },
    {
      title: "MySQL 8.0 TIMESTAMPDIFF Reference",
      author: "Oracle Corporation",
      url: "https://dev.mysql.com/doc/refman/8.0/en/date-and-time-functions.html#function_timestampdiff",
      note: "Argument ordering in TIMESTAMPDIFF.",
    },
  ],
  next: {
    id: "m12-stickiness-wau-mau",
    connection: "Measure customer repeat rate and weekly-vs-monthly WAU/MAU stickiness ratios.",
  },
});
