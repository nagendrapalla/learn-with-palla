import { project, p, sql } from "./_kit.js";

export default project({
  id: "m11-p01",
  number: 54,
  module: 14,
  projectNo: 6,
  title: "Project 6: Net revenue by category",
  subtitle: "Reconcile category gross sales, return refunds, and true net revenue without M:N join multiplication.",
  minutes: 25,
  introduction:
    "Finance asked for net revenue (valid item sales minus refunds) per ShopNova product category. Joining order_items and returns straight onto orders would triple-subtract partial refunds—so aggregate items and returns cleanly by product_id in separate CTEs first.",
  objectives: [
    "Pre-aggregate item gross revenue cleanly in one CTE (excluding orphan item 9025 via orders join)",
    "Pre-aggregate return refunds cleanly in a second CTE by product_id",
    "Join both onto products and coalesce missing refunds to 0 before subtracting",
  ],
  plan: [
    p("Combine intermediate grain reconciliation techniques from these lessons:"),
    {
      type: "pages",
      ids: ["m04-join-fanout-intro", "m06-calendar-series-fanout", "m08-multi-cte-reconciliation"],
      notes: [
        "Spot why joining raw 1-to-many tables multiplies totals.",
        "Aggregate items and returns in dedicated CTEs before combining.",
        "Coalesce NULL refunds cleanly so Home and Office stay non-NULL.",
      ],
    },
  ],
  project: {
    title: "Compute true category net revenue free of join fan-out",
    goal: "Report every product category's gross valid item sales, total refunds, net revenue, and return rate %.",
    requirements: [
      "CTE `gross_cat`: sum `oi.line_total` for valid orders (`INNER JOIN orders`) grouped by `p.category`",
      "CTE `ret_cat`: sum `r.refund_amount` grouped by `p.category` via `products`",
      "Compute `net_rev = COALESCE(g.gross, 0) - COALESCE(r.refunds, 0)`",
      "Verify `SUM(net_rev)` across all three categories equals `5,644` (matching order grain cleanly)",
    ],
    steps: [
      "Build `gross_cat` joining `order_items -> orders -> products` grouped by `p.category`.",
      "Build `ret_cat` joining `returns -> products` grouped by `p.category`.",
      "LEFT JOIN `ret_cat` onto `gross_cat`, compute `net_rev` and `refund_rate_pct`, and sort by `net_rev DESC`.",
    ],
    starter: {
      filename: "p06_net_category_revenue.sql",
      code: `WITH gross_cat AS (
  SELECT p.category, SUM(oi.line_total) AS gross_rev
  FROM order_items oi
  INNER JOIN orders o ON o.order_id = oi.order_id
  INNER JOIN products p ON p.product_id = oi.product_id
  GROUP BY p.category
),
ret_cat AS (___)
SELECT g.category,
       g.gross_rev,
       COALESCE(r.refund_rev, 0) AS refund_rev,
       ___ AS net_rev,
       ROUND(100.0 * COALESCE(r.refund_rev, 0) / NULLIF(g.gross_rev, 0), 1) AS refund_rate_pct
FROM gross_cat g
LEFT JOIN ret_cat r ON r.category = g.category
ORDER BY net_rev DESC;`,
    },
    stretch: [
      "Reconcile net revenue at product_name grain (`12` rows) preserving zero-order item #12 (Archival Pen Pack).",
      "Exclude `status = 'cancelled'` gross orders as well as returns—careful not to double-deduct cancelled order 5009 (`149`), which ALREADY has return 801 (`149`)!",
    ],
    solution: {
      filename: "p06_net_category_revenue.sql",
      code: `WITH gross_cat AS (
  SELECT p.category, SUM(oi.line_total) AS gross_rev
  FROM order_items oi
  INNER JOIN orders o ON o.order_id = oi.order_id
  INNER JOIN products p ON p.product_id = oi.product_id
  GROUP BY p.category
),
ret_cat AS (
  SELECT p.category, SUM(r.refund_amount) AS refund_rev
  FROM returns r
  INNER JOIN products p ON p.product_id = r.product_id
  GROUP BY p.category
)
SELECT g.category,
       g.gross_rev,
       COALESCE(r.refund_rev, 0) AS refund_rev,
       g.gross_rev - COALESCE(r.refund_rev, 0) AS net_rev,
       ROUND(100.0 * COALESCE(r.refund_rev, 0) / NULLIF(g.gross_rev, 0), 1) AS refund_rate_pct
FROM gross_cat g
LEFT JOIN ret_cat r ON r.category = g.category
ORDER BY net_rev DESC;`,
      output: `category    | gross_rev | refund_rev | net_rev | refund_rate_pct
------------+-----------+------------+---------+----------------
Electronics |      5036 |        647 |    4389 |            12.8
Home        |      1100 |          0 |    1100 |               0
Office      |       155 |          0 |     155 |               0`,
    },
    solutionNote:
      "Works natively in PostgreSQL, MySQL, and Oracle! Every return sits inside Electronics (12.8% refund ratio), while Home ($1,100) and Office ($155) retain 100% of gross sales.",
  },
  extend: [
    "Surface the excluded orphan item 9025 (`75`, LED Task Lamp in Home) in an exception report—see Project 7 next!",
  ],
  takeaways: [
    "Separate fact aggregations into matching-grain CTEs before performing LEFT JOIN subtraction.",
    "Always watch out for double-counting refunds if you also exclude cancelled order statuses.",
  ],
  references: [
    {
      title: "PostgreSQL WITH Queries for Multi-Stage Analytics",
      author: "PostgreSQL Global Development Group",
      url: "https://www.postgresql.org/docs/16/queries-with.html",
      note: "Chaining independent pre-aggregated CTEs.",
    },
  ],
  next: {
    id: "m11-p02",
    connection: "Move to Project 7 to surface orphan order 5018 and item 9025 with two-sided FULL JOIN auditing.",
  },
});
