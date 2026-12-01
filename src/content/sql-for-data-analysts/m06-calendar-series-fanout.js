import { lesson, part, p, sql, sqlTabs, table, under, warn, h3, ex } from "./_kit.js";

export default lesson({
  id: "m06-calendar-series-fanout",
  number: 20,
  module: 5,
  title: "Calendar series and fixing join fan-out",
  subtitle: "Filling zero-order dates with series generators and reconciling net revenue cleanly via pre-aggregation.",
  minutes: 15,
  introduction:
    "Executives hate broken line charts missing zero-sale weekends—and finance rejects gross-minus-refund queries whose totals spike because items multiplied against returns. Solving both cleanly is a hallmark intermediate SQL skill.",
  objectives: [
    "Generate contiguous date spines across PostgreSQL, MySQL, Oracle, and recursive CTEs",
    "Attach sparse order counts onto a calendar spine without converting 0-order days into 1",
    "Pre-aggregate order_items and returns to 1-row-per-order grain BEFORE joining them to compute net revenue",
  ],
  parts: [
    part("calendar-spine", "Gapless date spines", "1. Generating calendar series across dialects", [
      p(
        "Group-by directly on orders skips dates with zero transactions (notice ShopNova has orders on Jan 4, 10, 11, 12, 15, etc., leaving blank calendar days). Generate a continuous date spine first, then LEFT JOIN orders onto it:",
      ),
      table(
        ["Date series generator (Jan 10–13)"],
        ["PostgreSQL", "generate_series(DATE '2025-01-10', DATE '2025-01-13', INTERVAL '1 day')::date"],
        ["MySQL 8.0+", "Recursive CTE (WITH RECURSIVE cal AS (...))"],
        ["Oracle 19c/23ai", "SELECT DATE '2025-01-10' + LEVEL - 1 FROM dual CONNECT BY LEVEL <= 4"],
      ),
      sqlTabs(
        sql(
          `WITH cal AS (
  SELECT generate_series(DATE '2025-01-10', DATE '2025-01-13', INTERVAL '1 day')::date AS day
)
SELECT cal.day, COUNT(o.order_id) AS orders, COALESCE(SUM(o.order_total), 0) AS revenue
FROM cal
LEFT JOIN orders o ON o.order_date = cal.day
GROUP BY cal.day
ORDER BY cal.day;`,
          {
            output: `day        | orders | revenue
-----------+--------+--------
2025-01-10 |      1 |     149
2025-01-11 |      1 |      75
2025-01-12 |      1 |     220
2025-01-13 |      0 |       0`,
          },
        ),
        sql(
          `WITH RECURSIVE cal AS (
  SELECT DATE('2025-01-10') AS day
  UNION ALL
  SELECT DATE_ADD(day, INTERVAL 1 DAY)
  FROM cal
  WHERE day < DATE('2025-01-13')
)
SELECT cal.day, COUNT(o.order_id) AS orders, COALESCE(SUM(o.order_total), 0) AS revenue
FROM cal
LEFT JOIN orders o ON o.order_date = cal.day
GROUP BY cal.day
ORDER BY cal.day;`,
        ),
        sql(
          `WITH cal AS (
  SELECT DATE '2025-01-10' + LEVEL - 1 AS day
  FROM dual
  CONNECT BY LEVEL <= 4
)
SELECT cal.day, COUNT(o.order_id) AS orders, COALESCE(SUM(o.order_total), 0) AS revenue
FROM cal
LEFT JOIN orders o ON o.order_date = cal.day
GROUP BY cal.day
ORDER BY cal.day;`,
        ),
      ),
      under("Fixing M:N fan-out between order_items and returns", [
        p(
          "Order 5014 has 3 items AND 1 return (249). If you join order_items and returns directly on order_id, order 5014 repeats return 802 THREE TIMES (reporting 747 in refunds instead of 249!). Aggregating items by order_id in one CTE and returns by order_id in a second CTE ensures a 1-to-1 join at exact order grain.",
        ),
      ]),
    ]),
  ],
  mistakes: [
    h3("Common mistakes at this stage"),
    warn(
      "Joining two child tables (order_items + returns) before aggregating",
      "If an order has 3 items and 2 returns, joining raw tables produces 3 x 2 = 6 rows—multiplying BOTH item sales AND refunds!",
    ),
    warn(
      "Putting COUNT(*) on the calendar LEFT JOIN",
      "January 13 (zero orders) produces 1 NULL-padded row, so COUNT(*) returns 1 instead of 0. Count COUNT(o.order_id)!",
    ),
  ],
  exercises: [
    ex(
      "m06-l4-ex1",
      "predict",
      "Pre-aggregation grain before joining",
      "Suppose an order has 3 rows in order_items and 1 row in returns (249). Compare joining order_items + returns raw vs aggregating items and returns by order_id first on order 5014!",
      "WITH items_by_ord AS (SELECT order_id, SUM(line_total) AS gross FROM order_items GROUP BY order_id),\n     ret_by_ord AS (SELECT order_id, SUM(refund_amount) AS refunds FROM returns GROUP BY order_id)\nSELECT i.order_id, i.gross, COALESCE(r.refunds, 0) AS refunds, i.gross - COALESCE(r.refunds, 0) AS net\nFROM items_by_ord i\nLEFT JOIN ret_by_ord r ON r.order_id = i.order_id\nWHERE i.order_id = 5014;",
      `order_id | gross | refunds | net
---------+-------+---------+----
    5014 |   799 |     249 | 550`,
      ["At order grain, order 5014 appears exactly once with gross = 799 and refunds = 249."],
      "WITH items_by_ord AS (SELECT order_id, SUM(line_total) AS gross FROM order_items GROUP BY order_id),\n     ret_by_ord AS (SELECT order_id, SUM(refund_amount) AS refunds FROM returns GROUP BY order_id)\nSELECT i.order_id, i.gross, COALESCE(r.refunds, 0) AS refunds, i.gross - COALESCE(r.refunds, 0) AS net\nFROM items_by_ord i\nLEFT JOIN ret_by_ord r ON r.order_id = i.order_id\nWHERE i.order_id = 5014;",
      "Pre-aggregating both children to 1 row per order_id yields exact gross 799 - refund 249 = net 550 (raw join would subtract 3 * 249!).",
    ),
    ex(
      "m06-l4-ex2",
      "fix",
      "Fix COUNT(*) on calendar spine",
      "Fix this calendar spine query over daily_summary-style Jan 10–13 so Jan 13 displays 0 orders instead of 1.",
      "WITH cal AS (\n  SELECT '2025-01-10' AS day UNION ALL SELECT '2025-01-11'\n  UNION ALL SELECT '2025-01-12' UNION ALL SELECT '2025-01-13'\n)\nSELECT cal.day, COUNT(*) AS orders\nFROM cal\nLEFT JOIN orders o ON o.order_date = cal.day\nGROUP BY cal.day\nORDER BY cal.day;",
      `day        | orders
-----------+-------
2025-01-10 |      1
2025-01-11 |      1
2025-01-12 |      1
2025-01-13 |      0`,
      ["Change COUNT(*) to COUNT(o.order_id)."],
      "WITH cal AS (\n  SELECT '2025-01-10' AS day UNION ALL SELECT '2025-01-11'\n  UNION ALL SELECT '2025-01-12' UNION ALL SELECT '2025-01-13'\n)\nSELECT cal.day, COUNT(o.order_id) AS orders\nFROM cal\nLEFT JOIN orders o ON o.order_date = cal.day\nGROUP BY cal.day\nORDER BY cal.day;",
      "COUNT(o.order_id) ignores the NULL placeholder on 2025-01-13 and shows 0 cleanly.",
    ),
    ex(
      "m06-l4-ex3",
      "complete",
      "Safe net revenue subtraction",
      "Complete the query subtracting refunds from item gross per order, turning missing returns (NULL) into 0.",
      "WITH items_by_ord AS (SELECT order_id, SUM(line_total) AS gross FROM order_items GROUP BY order_id),\n     ret_by_ord AS (SELECT order_id, SUM(refund_amount) AS refunds FROM returns GROUP BY order_id)\nSELECT i.order_id,\n       i.gross - ___(r.refunds, 0) AS net\nFROM items_by_ord i\nLEFT JOIN ret_by_ord r ON r.order_id = i.order_id\nWHERE i.order_id IN (5008, 5009, 5014)\nORDER BY i.order_id;",
      `order_id | net
---------+----
    5008 | 648
    5009 |   0
    5014 | 550`,
      ["In SQL, 648 - NULL would yield NULL! Wrap r.refunds in COALESCE(r.refunds, 0)."],
      "WITH items_by_ord AS (SELECT order_id, SUM(line_total) AS gross FROM order_items GROUP BY order_id),\n     ret_by_ord AS (SELECT order_id, SUM(refund_amount) AS refunds FROM returns GROUP BY order_id)\nSELECT i.order_id,\n       i.gross - COALESCE(r.refunds, 0) AS net\nFROM items_by_ord i\nLEFT JOIN ret_by_ord r ON r.order_id = i.order_id\nWHERE i.order_id IN (5008, 5009, 5014)\nORDER BY i.order_id;",
      "COALESCE prevents non-returned orders like 5008 from collapsing to NULL when subtracting refunds.",
    ),
    ex(
      "m06-l4-ex4",
      "build",
      "PostgreSQL 7-day spine",
      "Generate a 7-day calendar series from 2025-01-01 through 2025-01-07 in PostgreSQL.",
      "SELECT generate_series(___)::date AS day;",
      "7 rows: 2025-01-01 through 2025-01-07.",
      ["Pass start date, end date, and INTERVAL '1 day' to generate_series(...)."],
      "SELECT generate_series(DATE '2025-01-01', DATE '2025-01-07', INTERVAL '1 day')::date AS day;",
      "PostgreSQL's generate_series handles continuous date, timestamp, and integer ranges effortlessly.",
    ),
    ex(
      "m06-l4-ex5",
      "build",
      "Oracle 7-day spine",
      "Write the Oracle equivalent generating 7 dates starting at 2025-01-01 using dual and CONNECT BY.",
      "SELECT DATE '2025-01-01' + LEVEL - 1 AS day\nFROM dual\n___;",
      "7 rows: 2025-01-01 through 2025-01-07.",
      ["Use CONNECT BY LEVEL <= 7."],
      "SELECT DATE '2025-01-01' + LEVEL - 1 AS day\nFROM dual\nCONNECT BY LEVEL <= 7;",
      "LEVEL starts at 1 in Oracle hierarchical queries, so DATE + LEVEL - 1 emits days 0..6.",
    ),
    ex(
      "m06-l4-ex6",
      "challenge",
      "Fan-out-free total net revenue",
      "Combine pre-aggregated order_items and returns CTEs to compute total net_revenue across all valid ShopNova orders (where order exists in orders).",
      "WITH items_by_ord AS (SELECT order_id, SUM(line_total) AS gross FROM order_items GROUP BY order_id),\n     ret_by_ord AS (SELECT order_id, SUM(refund_amount) AS refunds FROM returns GROUP BY order_id)\nSELECT SUM(___) AS net_revenue\nFROM orders o\nLEFT JOIN items_by_ord i ON i.order_id = o.order_id\nLEFT JOIN ret_by_ord r ON r.order_id = o.order_id;",
      `net_revenue
-----------
       5644`,
      ["Use COALESCE(i.gross, 0) - COALESCE(r.refunds, 0) inside SUM(...)."],
      "WITH items_by_ord AS (SELECT order_id, SUM(line_total) AS gross FROM order_items GROUP BY order_id),\n     ret_by_ord AS (SELECT order_id, SUM(refund_amount) AS refunds FROM returns GROUP BY order_id)\nSELECT SUM(COALESCE(i.gross, 0) - COALESCE(r.refunds, 0)) AS net_revenue\nFROM orders o\nLEFT JOIN items_by_ord i ON i.order_id = o.order_id\nLEFT JOIN ret_by_ord r ON r.order_id = o.order_id;",
      "6,291 valid item revenue - 647 refunds = 5,644 exact net revenue with zero join multiplication!",
    ),
  ],
  takeaways: [
    "Pre-aggregate independent child tables to the shared parent key before joining them.",
    "Always generate a calendar spine with COUNT(o.order_id) so zero-activity days appear accurately.",
  ],
  references: [
    {
      title: "PostgreSQL Set Returning Functions (generate_series)",
      author: "PostgreSQL Global Development Group",
      url: "https://www.postgresql.org/docs/16/functions-srf.html",
      note: "Generating timestamp and date series in SQL.",
    },
    {
      title: "MySQL 8.0 Recursive CTEs for Series Generation",
      author: "Oracle Corporation",
      url: "https://dev.mysql.com/doc/refman/8.0/en/with.html#common-table-expressions-recursive",
      note: "Building continuous date spines in MySQL.",
    },
  ],
  next: {
    id: "m06-review",
    connection: "Review Module 5 with an orphan reconciliation mini project, real-world case study, and 15-question quiz.",
  },
});
