import { lesson, part, p, sql, sqlTabs, warn, ex } from "./_kit.js";

export default lesson({
  id: "m06-calendar-series-fanout",
  number: 20,
  module: 6,
  title: "Calendar series and fixing join fan-out",
  subtitle: "Showing days with zero orders and pre-aggregating before joining.",
  minutes: 15,
  introduction: "Two classic intermediate problems: (1) GROUP BY skips days with zero orders, so you need a calendar series; (2) joining order_items to returns multiplies rows unless you aggregate each side first.",
  objectives: [
    "Generate a daily calendar series in PostgreSQL, MySQL, and Oracle",
    "Pre-aggregate 1-to-many tables in CTEs/subqueries before joining",
  ],
  parts: [
    part("calendar", "Calendar series", "1. Days with zero orders", [
      p("Generate every date in a range and LEFT JOIN orders:"),
      sqlTabs(
        { type: "code", lang: "sql", code: "WITH cal AS (\n  SELECT generate_series(DATE '2025-01-01', DATE '2025-01-31', INTERVAL '1 day')::date AS day\n)\nSELECT c.day, COUNT(o.order_id) AS orders\nFROM cal c\nLEFT JOIN orders o ON o.order_date = c.day\nGROUP BY c.day\nORDER BY c.day;" },
        { type: "code", lang: "sql", code: "WITH RECURSIVE cal AS (\n  SELECT DATE('2025-01-01') AS day\n  UNION ALL\n  SELECT DATE_ADD(day, INTERVAL 1 DAY) FROM cal WHERE day < '2025-01-31'\n)\nSELECT c.day, COUNT(o.order_id) AS orders\nFROM cal c\nLEFT JOIN orders o ON o.order_date = c.day\nGROUP BY c.day\nORDER BY c.day;" },
        { type: "code", lang: "sql", code: "WITH cal AS (\n  SELECT DATE '2025-01-01' + LEVEL - 1 AS day\n  FROM dual\n  CONNECT BY LEVEL <= 31\n)\nSELECT c.day, COUNT(o.order_id) AS orders\nFROM cal c\nLEFT JOIN orders o ON o.order_date = c.day\nGROUP BY c.day\nORDER BY c.day;" },
      ),
    ]),
    part("preagg", "Fix fan-out", "2. Aggregate before joining", [
      p("When joining order_items and returns, aggregate each to order_id first so both sides are 1-row-per-order:"),
      sql(
`WITH items AS (
  SELECT order_id, SUM(line_total) AS gross
  FROM order_items
  GROUP BY order_id
),
ret AS (
  SELECT order_id, SUM(refund_amount) AS refunds
  FROM returns
  GROUP BY order_id
)
SELECT i.order_id,
       i.gross,
       COALESCE(r.refunds, 0) AS refunds,
       i.gross - COALESCE(r.refunds, 0) AS net
FROM items i
LEFT JOIN ret r ON r.order_id = i.order_id;`,
      ),
    ]),
  ],
  mistakes: [
    warn("Joining raw order_items to raw returns", "If an order has 3 items and 2 returns, joining them directly produces 6 rows and doubles/triples both gross and refunds."),
  ],
  exercises: [
    ex("m06-l4-ex1", "predict", "Pre-aggregation grain", "After grouping both order_items and returns by order_id, what is the grain of each CTE?", "GROUP BY order_id", "One row per order_id.", ["1-to-1 join on order_id cannot fan out."], "GROUP BY order_id", "Matching grains prevent multiplication."),
    ex("m06-l4-ex2", "fix", "Fix COUNT(*) on calendar", "Fix this calendar query so zero-order days show 0 instead of 1.", "SELECT c.day, COUNT(*) AS orders FROM cal c LEFT JOIN orders o ON o.order_date = c.day GROUP BY c.day;", "COUNT(o.order_id)", ["Use COUNT(o.order_id)."], "SELECT c.day, COUNT(o.order_id) AS orders FROM cal c LEFT JOIN orders o ON o.order_date = c.day GROUP BY c.day;", "COUNT(o.order_id) ignores NULLs."),
    ex("m06-l4-ex3", "complete", "Coalesce refunds", "Replace NULL refunds with 0.", "SELECT i.gross - ___(r.refunds, 0) AS net", "COALESCE", ["Use COALESCE(r.refunds, 0)."], "SELECT i.gross - COALESCE(r.refunds, 0) AS net", "Orders with no returns have NULL refunds."),
    ex("m06-l4-ex4", "build", "PostgreSQL 7-day series", "Generate 7 days starting 2025-01-01 in PostgreSQL.", "SELECT generate_series(___)::date AS day;", "DATE '2025-01-01', DATE '2025-01-07', INTERVAL '1 day'", ["Pass start, end, and interval '1 day'."], "SELECT generate_series(DATE '2025-01-01', DATE '2025-01-07', INTERVAL '1 day')::date AS day;", "Generates 7 consecutive dates."),
    ex("m06-l4-ex5", "build", "Oracle 7-day series", "Generate 7 days starting 2025-01-01 in Oracle.", "SELECT DATE '2025-01-01' + LEVEL - 1 AS day FROM dual ___;", "CONNECT BY LEVEL <= 7", ["Use CONNECT BY LEVEL <= 7."], "SELECT DATE '2025-01-01' + LEVEL - 1 AS day FROM dual CONNECT BY LEVEL <= 7;", "Generates 7 consecutive dates in Oracle."),
    ex("m06-l4-ex6", "challenge", "Net revenue total", "Sum net revenue across all orders using the pre-aggregated CTEs.", "SELECT SUM(i.gross - COALESCE(r.refunds, 0)) AS net_revenue FROM items i LEFT JOIN ret r ON r.order_id = i.order_id;", "net_revenue", ["Sum i.gross - COALESCE(r.refunds, 0)."], "SELECT SUM(i.gross - COALESCE(r.refunds, 0)) AS net_revenue FROM items i LEFT JOIN ret r ON r.order_id = i.order_id;", "Exact net revenue with zero fan-out."),
  ],
  takeaways: ["Aggregate 1-to-many tables to a common grain before joining."],
  next: { id: "m06-review", label: "Module 6 review", connection: "Recap Module 6 and take the 15-question quiz." },
});
