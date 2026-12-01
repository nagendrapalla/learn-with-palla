import { project, p, sql } from "./_kit.js";

export default project({
  id: "m05-p04",
  number: 52,
  module: 13,
  projectNo: 4,
  title: "Project 4: Clean order-status summary",
  subtitle: "Eliminate `' delivered'` whitespace fragmentation and reconcile revenue share by clean status.",
  minutes: 20,
  introduction:
    "Operations spotted two separate `'delivered'` bars in the BI chart (`'delivered'` and `' delivered'` from order 5008). Normalise status values cleanly inside GROUP BY, calculate revenue share %, and reconcile back to ShopNova's full 18 orders and $6,390.",
  objectives: [
    "Clean raw string categories identically inside SELECT and GROUP BY",
    "Compute share-of-orders and share-of-revenue safely with NULLIF denominators",
    "Reconcile grouped summaries against standalone raw counts and sums",
  ],
  plan: [
    p("Review text cleansing and GROUP BY reconciliations if helpful:"),
    {
      type: "pages",
      ids: ["m02-text-cleaning", "m02-casting-and-rounding", "m03-group-by-having"],
      notes: [
        "Use LOWER(TRIM(status)) consistently across SELECT and GROUP BY.",
        "Protect denominators with NULLIF(..., 0) and promote with 100.0 *.",
        "Verify total group counts reconcile back to 18.",
      ],
    },
  ],
  project: {
    title: "Summarise orders cleanly without status duplicates",
    goal: "Aggregate ShopNova `orders` by cleaned status returning order count, total revenue, and percentage of revenue rounded to 1 decimal.",
    requirements: [
      "Compute `LOWER(TRIM(status)) AS status_clean` with zero split statuses",
      "Include `orders` (`COUNT(*)`) and `revenue` (`SUM(order_total)`)",
      "Compute `rev_pct` against total order revenue rounded to 1 decimal",
      "Sort descending by `revenue DESC, status_clean ASC`",
    ],
    steps: [
      "Write `LOWER(TRIM(status)) AS status_clean` and repeat it verbatim in `GROUP BY` (works in PG, MySQL, Oracle).",
      "Sum `order_total` and divide by scalar `(SELECT SUM(order_total) FROM orders)` promoted by `100.0 *`.",
      "Verify the five distinct clean statuses sum back to 18 orders and $6,390.",
    ],
    starter: {
      filename: "p04_clean_status_summary.sql",
      code: `SELECT ___ AS status_clean,
       COUNT(*) AS orders,
       SUM(order_total) AS revenue,
       ROUND(100.0 * SUM(order_total) / NULLIF((SELECT SUM(order_total) FROM orders), 0), 1) AS rev_pct
FROM orders
GROUP BY ___
ORDER BY revenue DESC, status_clean ASC;`,
    },
    stretch: [
      "Compare this output directly against `GROUP BY status` (without TRIM) to prove order 5008 (`648`) was previously split out.",
      "Wrap in `ROLLUP` (PG/MySQL `WITH ROLLUP`) for a grand total bottom line.",
    ],
    solution: {
      filename: "p04_clean_status_summary.sql",
      code: `SELECT LOWER(TRIM(status)) AS status_clean,
       COUNT(*) AS orders,
       SUM(order_total) AS revenue,
       ROUND(100.0 * SUM(order_total) / NULLIF((SELECT SUM(order_total) FROM orders), 0), 1) AS rev_pct
FROM orders
GROUP BY LOWER(TRIM(status))
ORDER BY revenue DESC, status_clean ASC;`,
      output: `status_clean | orders | revenue | rev_pct
-------------+--------+---------+--------
shipped      |     11 |    4410 |      69
delivered    |      4 |    1483 |    23.2
refunded     |      1 |     249 |     3.9
cancelled    |      1 |     149 |     2.3
pending      |      1 |      99 |     1.5`,
    },
    solutionNote:
      "Works natively in PostgreSQL, MySQL, and Oracle! Order 5008 merges cleanly into `delivered` (`4` orders = `1,483`), and counts reconcile strictly `11 + 4 + 1 + 1 + 1 = 18`.",
  },
  extend: [
    "Filter out cancelled and pending orders and compute realized fulfillment share cleanly.",
  ],
  takeaways: [
    "Inspect raw categorical values with DISTINCT and always TRIM/LOWER messy status fields in GROUP BY.",
    "Always verify grouped totals equal the ungrouped table totals.",
  ],
  references: [
    {
      title: "MySQL 8.0 Handling of GROUP BY",
      author: "Oracle Corporation",
      url: "https://dev.mysql.com/doc/refman/8.0/en/group-by-handling.html",
      note: "Matching SELECT and GROUP BY expressions cleanly.",
    },
  ],
  next: {
    id: "m05-p05",
    connection: "Finish Level 1 Projects with Project 5: monthly revenue, unique buyers, and safe AOV KPIs.",
  },
});
