import { project, p, sql, sqlTabs } from "./_kit.js";

export default project({
  id: "m05-p05",
  number: 53,
  module: 13,
  projectNo: 5,
  title: "Project 5: Monthly revenue and order KPIs",
  subtitle: "Summarise monthly orders, unique buyers, gross revenue, and safe AOV across all dialects.",
  minutes: 25,
  introduction:
    "The leadership KPI pack tracks ShopNova's monthly performance from December 2024 through March 2025. Combine date truncation, unique buyer counting, and zero-safe rounded AOV cleanly across PostgreSQL, MySQL, and Oracle.",
  objectives: [
    "Truncate order dates consistently across PostgreSQL, MySQL, and Oracle",
    "Count both total orders and unique active buyers per month (`COUNT(DISTINCT customer_id)`)",
    "Calculate exact AOV guarding against division-by-zero cleanly via NULLIF",
  ],
  plan: [
    p("Combine date truncation, aggregation, and safe division from Level 1:"),
    {
      type: "pages",
      ids: ["m02-dates-and-time", "m02-casting-and-rounding", "m03-count-sum-avg"],
      notes: [
        "Truncate to first of month (`DATE_TRUNC` / `DATE_FORMAT` / `TRUNC`).",
        "Multiply by `1.0 *` and guard with `NULLIF(..., 0)` before rounding.",
        "Measure unique customers accurately with `COUNT(DISTINCT customer_id)`.",
      ],
    },
  ],
  project: {
    title: "Build ShopNova's monthly executive KPI report",
    goal: "Summarise orders (excluding `'cancelled'` rows) per calendar month showing order_month, total_orders, unique_customers, gross_revenue, and AOV rounded to 2 decimal places.",
    requirements: [
      "Exclude `'cancelled'` orders (`WHERE LOWER(TRIM(status)) <> 'cancelled'`)",
      "Truncate `order_date` to the 1st of the month cleanly in your SQL dialect",
      "Return `total_orders`, `unique_customers`, `revenue`, and `aov` (`1.0 * SUM / NULLIF(COUNT(*), 0)`)",
      "Order strictly chronologically (`order_month ASC`)",
    ],
    steps: [
      "Filter out cancelled orders in WHERE before grouping.",
      "Group by month-truncated `order_date` (remember Oracle requires repeating `TRUNC(order_date, 'MM')` in GROUP BY!).",
      "Verify Jan 2025 excludes cancelled order 5009 (`149`) cleanly -> `6` orders totalling `2,114`.",
    ],
    starter: {
      filename: "p05_monthly_kpis.sql",
      code: `SELECT ___ AS order_month,
       COUNT(*) AS orders,
       COUNT(DISTINCT customer_id) AS unique_customers,
       SUM(order_total) AS revenue,
       ROUND(1.0 * SUM(order_total) / NULLIF(COUNT(*), 0), 2) AS aov
FROM orders
WHERE ___
GROUP BY ___
ORDER BY order_month ASC;`,
    },
    stretch: [
      "Pivot in `'cancelled'` order count alongside completed orders (without filtering them out in WHERE) using conditional aggregation!",
      "Join `daily_summary` separately in a follow-up check to verify daily order counts.",
    ],
    solution: sqlTabs(
      sql(
        `SELECT DATE_TRUNC('month', order_date)::date AS order_month,
       COUNT(*) AS orders,
       COUNT(DISTINCT customer_id) AS unique_customers,
       SUM(order_total) AS revenue,
       ROUND(1.0 * SUM(order_total) / NULLIF(COUNT(*), 0), 2) AS aov
FROM orders
WHERE LOWER(TRIM(status)) <> 'cancelled'
GROUP BY DATE_TRUNC('month', order_date)
ORDER BY order_month ASC;`,
        {
          filename: "p05_monthly_kpis.sql",
          output: `order_month | orders | unique_customers | revenue | aov   
------------+--------+------------------+---------+-------
2024-12-01  |      3 |                3 |    1928 | 642.67
2025-01-01  |      6 |                4 |    2114 | 352.33
2025-02-01  |      4 |                4 |    1521 | 380.25
2025-03-01  |      4 |                4 |     678 |  169.5`,
        },
      ),
      sql(
        `SELECT DATE_FORMAT(order_date, '%Y-%m-01') AS order_month,
       COUNT(*) AS orders,
       COUNT(DISTINCT customer_id) AS unique_customers,
       SUM(order_total) AS revenue,
       ROUND(1.0 * SUM(order_total) / NULLIF(COUNT(*), 0), 2) AS aov
FROM orders
WHERE LOWER(TRIM(status)) <> 'cancelled'
GROUP BY DATE_FORMAT(order_date, '%Y-%m-01')
ORDER BY order_month ASC;`,
        { filename: "p05_monthly_kpis.sql" },
      ),
      sql(
        `SELECT TRUNC(order_date, 'MM') AS order_month,
       COUNT(*) AS orders,
       COUNT(DISTINCT customer_id) AS unique_customers,
       SUM(order_total) AS revenue,
       ROUND(1.0 * SUM(order_total) / NULLIF(COUNT(*), 0), 2) AS aov
FROM orders
WHERE LOWER(TRIM(status)) <> 'cancelled'
GROUP BY TRUNC(order_date, 'MM')
ORDER BY order_month ASC;`,
        { filename: "p05_monthly_kpis.sql" },
      ),
    ),
    solutionNote:
      "Notice dropping cancelled order 5009 shifts January from 7 orders ($2,263, 5 buyers) to 6 orders ($2,114, 4 unique buyers), with every month's AOV computed cleanly via `1.0 * SUM / NULLIF(COUNT(*), 0)`.",
  },
  extend: [
    "Combine monthly revenue with return refunds using a pre-aggregated returns CTE in Project 6 next!",
  ],
  takeaways: [
    "Congratulations on completing all 5 Beginner SQL projects!",
    "Reconcile filtered KPI exclusions explicitly so stakeholders always see whether cancelled/refunded orders are kept or stripped.",
  ],
  references: [
    {
      title: "PostgreSQL Date/Time Functions (DATE_TRUNC)",
      author: "PostgreSQL Global Development Group",
      url: "https://www.postgresql.org/docs/16/functions-datetime.html",
      note: "Monthly series bucketing across SQL engines.",
    },
  ],
  next: {
    id: "m11-p01",
    connection: "Step up to Project 6 (Intermediate SQL Projects) to calculate exact net category revenue without join fan-out.",
  },
});
