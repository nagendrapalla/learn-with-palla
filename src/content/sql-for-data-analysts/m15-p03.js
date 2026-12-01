import { project, p, sql, sqlTabs } from "./_kit.js";

export default project({
  id: "m15-p03",
  number: 61,
  module: 15,
  projectNo: 13,
  title: "Project 13: ShopNova cohort retention matrix",
  subtitle: "Track Month-0 through Month-3 retention cleanly across PostgreSQL, MySQL 8.0+, and Oracle.",
  minutes: 30,
  introduction:
    "Product leadership wants to compare retention curves across ShopNova's monthly customer acquisition cohorts (`2024-12-01` through `2025-03-01`). Compute exact cohort assignments, month offsets across dialects, Month-0 cohort sizes, and retention rates.",
  objectives: [
    "Assign every customer a unique first-order cohort_month excluding cancelled rows consistently",
    "Compute whole calendar `month_n` offsets identically in PostgreSQL, MySQL, and Oracle",
    "Prevent >100% bugs with `COUNT(DISTINCT customer_id)` and compute `retention_pct` via `FIRST_VALUE`",
  ],
  plan: [
    p("Review cohort assignment, month-offset calculation, and Month-0 normalisation:"),
    {
      type: "pages",
      ids: ["m12-cohort-assignment", "m12-cohort-retention", "m10-last-value-trap"],
      notes: [
        "Apply consistent valid-order filter (`status <> 'cancelled'`) in both cohorts and activity.",
        "Calculate `month_n` strictly between month-floored timestamps.",
        "Use `FIRST_VALUE(active_buyers) OVER (PARTITION BY cohort_month ORDER BY month_n)` safely.",
      ],
    },
  ],
  project: {
    title: "Build ShopNova's non-cancelled acquisition cohort retention table",
    goal: "Output `(cohort_month, month_n, cohort_size, active_buyers, retention_pct)` for all valid non-cancelled ShopNova orders sorted by cohort and offset.",
    requirements: [
      "Exclude `status = 'cancelled'` consistently in BOTH CTE `cohorts` and CTE `activity`",
      "Floor both cohort dates and activity dates to the 1st of the month",
      "Count unique customers (`COUNT(DISTINCT o.customer_id)`) in every `(cohort_month, month_n)` cell",
      "Attach `cohort_size` via `FIRST_VALUE` and round `retention_pct` to 1 decimal",
    ],
    steps: [
      "Build `cohorts` grouping non-cancelled orders by `customer_id`.",
      "Join `cohorts` to non-cancelled `orders` computing `month_n` for your SQL dialect.",
      "Attach `cohort_size` cleanly and divide `100.0 * active_buyers / cohort_size`.",
    ],
    starter: {
      filename: "p13_cohort_retention.sql",
      code: `WITH cohorts AS (
  SELECT customer_id, DATE_TRUNC('month', MIN(order_date))::date AS cohort_month
  FROM orders
  WHERE LOWER(TRIM(status)) <> 'cancelled'
  GROUP BY customer_id
),
activity AS (
  SELECT c.cohort_month,
         ___ AS month_n,
         ___ AS active_buyers
  FROM cohorts c
  INNER JOIN orders o ON o.customer_id = c.customer_id
  WHERE LOWER(TRIM(o.status)) <> 'cancelled'
  GROUP BY 1, 2
)
SELECT cohort_month,
       month_n,
       FIRST_VALUE(active_buyers) OVER (PARTITION BY cohort_month ORDER BY month_n) AS cohort_size,
       active_buyers,
       ROUND(___, 1) AS retention_pct
FROM activity
ORDER BY cohort_month, month_n;`,
    },
    stretch: [
      "Pivot `month_n = 0, 1, 2, 3` horizontally into columns (`m0_pct`, `m1_pct`, `m2_pct`, `m3_pct`) using conditional MAX(CASE WHEN month_n = K THEN retention_pct END)!",
      "Track cohort *revenue* retention (`SUM(order_total)`) right next to buyer count retention.",
    ],
    solution: sqlTabs(
      sql(
        `WITH cohorts AS (
  SELECT customer_id, DATE_TRUNC('month', MIN(order_date))::date AS cohort_month
  FROM orders
  WHERE LOWER(TRIM(status)) <> 'cancelled'
  GROUP BY customer_id
),
activity AS (
  SELECT c.cohort_month,
         (EXTRACT(YEAR FROM o.order_date) - EXTRACT(YEAR FROM c.cohort_month)) * 12
         + (EXTRACT(MONTH FROM o.order_date) - EXTRACT(MONTH FROM c.cohort_month)) AS month_n,
         COUNT(DISTINCT o.customer_id) AS active_buyers
  FROM cohorts c
  INNER JOIN orders o ON o.customer_id = c.customer_id
  WHERE LOWER(TRIM(o.status)) <> 'cancelled'
  GROUP BY 1, 2
)
SELECT cohort_month,
       month_n,
       FIRST_VALUE(active_buyers) OVER (PARTITION BY cohort_month ORDER BY month_n) AS cohort_size,
       active_buyers,
       ROUND(100.0 * active_buyers / FIRST_VALUE(active_buyers) OVER (PARTITION BY cohort_month ORDER BY month_n), 1) AS retention_pct
FROM activity
ORDER BY cohort_month, month_n;`,
        {
          filename: "p13_cohort_retention.sql",
          output: `cohort_month | month_n | cohort_size | active_buyers | retention_pct
-------------+---------+-------------+---------------+--------------
2024-12-01   |       0 |           3 |             3 |           100
2024-12-01   |       1 |           3 |             3 |           100
2024-12-01   |       2 |           3 |             1 |          33.3
2024-12-01   |       3 |           3 |             1 |          33.3
2025-01-01   |       0 |           1 |             1 |           100
2025-01-01   |       2 |           1 |             1 |           100
2025-02-01   |       0 |           3 |             3 |           100
2025-02-01   |       1 |           3 |             1 |          33.3
2025-03-01   |       0 |           1 |             1 |           100`,
        },
      ),
      sql(
        `WITH cohorts AS (
  SELECT customer_id, DATE_FORMAT(MIN(order_date), '%Y-%m-01') AS cohort_month
  FROM orders
  WHERE LOWER(TRIM(status)) <> 'cancelled'
  GROUP BY customer_id
),
activity AS (
  SELECT c.cohort_month,
         TIMESTAMPDIFF(MONTH, c.cohort_month, DATE_FORMAT(o.order_date, '%Y-%m-01')) AS month_n,
         COUNT(DISTINCT o.customer_id) AS active_buyers
  FROM cohorts c
  INNER JOIN orders o ON o.customer_id = c.customer_id
  WHERE LOWER(TRIM(o.status)) <> 'cancelled'
  GROUP BY 1, 2
)
SELECT cohort_month,
       month_n,
       FIRST_VALUE(active_buyers) OVER (PARTITION BY cohort_month ORDER BY month_n) AS cohort_size,
       active_buyers,
       ROUND(100.0 * active_buyers / FIRST_VALUE(active_buyers) OVER (PARTITION BY cohort_month ORDER BY month_n), 1) AS retention_pct
FROM activity
ORDER BY cohort_month, month_n;`,
        { filename: "p13_cohort_retention.sql" },
      ),
      sql(
        `WITH cohorts AS (
  SELECT customer_id, TRUNC(MIN(order_date), 'MM') AS cohort_month
  FROM orders
  WHERE LOWER(TRIM(status)) <> 'cancelled'
  GROUP BY customer_id
),
activity AS (
  SELECT c.cohort_month,
         ROUND(MONTHS_BETWEEN(TRUNC(o.order_date, 'MM'), c.cohort_month)) AS month_n,
         COUNT(DISTINCT o.customer_id) AS active_buyers
  FROM cohorts c
  INNER JOIN orders o ON o.customer_id = c.customer_id
  WHERE LOWER(TRIM(o.status)) <> 'cancelled'
  GROUP BY c.cohort_month, ROUND(MONTHS_BETWEEN(TRUNC(o.order_date, 'MM'), c.cohort_month))
)
SELECT cohort_month,
       month_n,
       FIRST_VALUE(active_buyers) OVER (PARTITION BY cohort_month ORDER BY month_n) AS cohort_size,
       active_buyers,
       ROUND(100.0 * active_buyers / FIRST_VALUE(active_buyers) OVER (PARTITION BY cohort_month ORDER BY month_n), 1) AS retention_pct
FROM activity
ORDER BY cohort_month, month_n;`,
        { filename: "p13_cohort_retention.sql" },
      ),
    ),
    solutionNote:
      "Notice how excluding cancelled order 5009 shifts Omar Patel (118) cleanly to February cohort (`cohort_size = 3` in Feb, with 33.3% retention into March when he placed order 5018!).",
  },
  extend: [
    "Generate a full `cohorts x month_n (0..3)` calendar grid using CROSS JOIN so missing months render explicitly as 0% instead of omitted rows.",
  ],
  takeaways: [
    "Enforce identical order status rules in cohort assignment AND retention activity.",
    "Verify Month 0 == 100.0% across every cohort before sharing dashboards.",
  ],
  references: [
    {
      title: "Oracle MONTHS_BETWEEN Function Reference",
      author: "Oracle Corporation",
      url: "https://docs.oracle.com/en/database/oracle/oracle-database/23/sqlrf/MONTHS_BETWEEN.html",
      note: "Exact calendar month offset calculation.",
    },
  ],
  next: {
    id: "m15-p04",
    connection: "Move on to Project 14 to measure repeat purchase rates across ShopNova acquisition channels.",
  },
});
