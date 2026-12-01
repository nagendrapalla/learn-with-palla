import { lesson, part, p, sql, under, warn, h3, ex } from "./_kit.js";

export default lesson({
  id: "m14-reducing-rows-early",
  number: 47,
  module: 12,
  title: "Reducing rows early",
  subtitle: "Filtering, projecting slim columns, and pre-aggregating inside CTEs before heavy multi-table joins.",
  minutes: 15,
  introduction:
    "Joining 50 million order lines with 10 million orders only to discard 95% of rows inside an outer WHERE burns disk, RAM, and network I/O. Shrinking both row count AND column width cleanly upfront keeps hash tables tiny in memory.",
  objectives: [
    "Filter date windows and active statuses inside CTEs BEFORE joining wide child tables",
    "Select only required columns instead of SELECT * to trim sort/hash memory buffers",
    "Pre-aggregate child grain (SUM by order_id) BEFORE joining large dimension tables",
  ],
  parts: [
    part("reduce-early", "Shrink rows before joining", "1. Early filtering, slim projection, and early aggregation", [
      p(
        "Watch how much less memory SQL allocates when each CTE drops dead rows and unused columns BEFORE any JOIN runs:",
      ),
      sql(
        `WITH q1_orders AS (
  SELECT order_id, customer_id
  FROM orders
  WHERE status = 'shipped'
    AND order_date >= DATE '2025-01-01'
    AND order_date < DATE '2025-04-01'
),
item_sums AS (
  SELECT oi.order_id, SUM(oi.line_total) AS item_rev
  FROM order_items oi
  INNER JOIN q1_orders o ON o.order_id = oi.order_id
  GROUP BY oi.order_id
)
SELECT o.customer_id, SUM(i.item_rev) AS q1_shipped_rev
FROM q1_orders o
INNER JOIN item_sums i ON i.order_id = o.order_id
GROUP BY o.customer_id
ORDER BY q1_shipped_rev DESC;`,
        {
          output: `customer_id | q1_shipped_rev
------------+---------------
        118 |            799
        102 |            523
        104 |            518
        101 |            499
        108 |            294
        105 |            181
        115 |             48`,
        },
      ),
      under("How join planners reorder associative joins—and when CTEs lock memory", [
        p(
          "Modern cost-based planners automatically reorder associative INNER JOINs to join small filtered tables first. Yet outer joins (LEFT JOIN) and PostgreSQL `AS MATERIALIZED` CTEs constrain reordering—plus carrying wide unused TEXT/JSON columns via `SELECT *` bloats hash buckets from fitting in `work_mem` right onto temp disk spill!",
        ),
      ]),
    ]),
  ],
  mistakes: [
    h3("Common mistakes at this stage"),
    warn(
      "Putting SELECT * inside staging CTEs",
      "Dragging 40 wide audit/description columns through three joins slows sorts and hash tables unnecessarily—project ONLY keys and metrics needed downstream.",
    ),
    warn(
      "Pre-aggregating 10 years of order_items when only 1 month of orders is queried",
      "Joining `q1_orders` FIRST or pushing date/order_id ranges inside the item CTE avoids grouping 9 years of irrelevant history.",
    ),
  ],
  exercises: [
    ex(
      "m14-l3-ex1",
      "predict",
      "Inspect early row reduction ratio",
      "If Q1 2025 shipped orders represent 9 out of 18 orders, measure how early filtering inside a CTE cuts candidate order rows cleanly by 50% BEFORE joining order_items.",
      "WITH q1_shipped AS (\n  SELECT order_id FROM orders\n  WHERE status = 'shipped' AND order_date >= DATE '2025-01-01' AND order_date < DATE '2025-04-01'\n)\nSELECT (SELECT COUNT(*) FROM orders) AS raw_orders,\n       COUNT(*) AS filtered_q1_orders\nFROM q1_shipped;",
      `raw_orders | filtered_q1_orders
-----------+-------------------
        18 |                  9`,
      ["Counting rows before and after early filters reveals exact hash-table shrinkage cleanly."],
      "WITH q1_shipped AS (\n  SELECT order_id FROM orders\n  WHERE status = 'shipped' AND order_date >= DATE '2025-01-01' AND order_date < DATE '2025-04-01'\n)\nSELECT (SELECT COUNT(*) FROM orders) AS raw_orders,\n       COUNT(*) AS filtered_q1_orders\nFROM q1_shipped;",
      "Eliminating non-shipped and 2024 orders cuts candidate rows in half upfront before touching child tables.",
    ),
    ex(
      "m14-l3-ex2",
      "fix",
      "Trim wide SELECT * inside CTE",
      "Replace `SELECT *` inside `shipped_orders` with slim explicit columns (`order_id, customer_id`) and return shipped item revenue per order for orders 5001–5005.",
      "WITH shipped_orders AS (\n  SELECT * FROM orders WHERE status = 'shipped' AND order_id <= 5005\n)\nSELECT o.order_id, oi.line_total\nFROM shipped_orders o\nINNER JOIN order_items oi ON oi.order_id = o.order_id\nORDER BY o.order_id;",
      `order_id | line_total
---------+-----------
    5001 |       1299
    5002 |        249
    5004 |        499
    5005 |        149`,
      ["Project only order_id and customer_id inside shipped_orders instead of SELECT *."],
      "WITH shipped_orders AS (\n  SELECT order_id, customer_id FROM orders WHERE status = 'shipped' AND order_id <= 5005\n)\nSELECT o.order_id, oi.line_total\nFROM shipped_orders o\nINNER JOIN order_items oi ON oi.order_id = o.order_id\nORDER BY o.order_id;",
      "Slim projections slash memory consumption cleanly during hash builds.",
    ),
    ex(
      "m14-l3-ex3",
      "complete",
      "Pre-filter CA customers before joining orders",
      "Complete the early customer filter CTE keeping only CA buyers (`UPPER(TRIM(state)) = 'CA'`) before scanning orders.",
      "WITH ca_cust AS (\n  SELECT customer_id, name\n  FROM customers\n  WHERE ___\n)\nSELECT c.name, COUNT(o.order_id) AS orders_cnt, SUM(o.order_total) AS ca_rev\nFROM ca_cust c\nINNER JOIN orders o ON o.customer_id = c.customer_id\nGROUP BY c.customer_id, c.name\nORDER BY ca_rev DESC;",
      `name       | orders_cnt | ca_rev
-----------+------------+-------
Omar Patel |          3 |   1047
Maya Lin   |          5 |    973
Priya Nair |          1 |    294`,
      ["Filter UPPER(TRIM(state)) = 'CA' inside ca_cust."],
      "WITH ca_cust AS (\n  SELECT customer_id, name\n  FROM customers\n  WHERE UPPER(TRIM(state)) = 'CA'\n)\nSELECT c.name, COUNT(o.order_id) AS orders_cnt, SUM(o.order_total) AS ca_rev\nFROM ca_cust c\nINNER JOIN orders o ON o.customer_id = c.customer_id\nGROUP BY c.customer_id, c.name\nORDER BY ca_rev DESC;",
      "Shrinking customers from 10 to 3 CA rows upfront keeps join hash state minimal.",
    ),
    ex(
      "m14-l3-ex4",
      "build",
      "Pre-aggregate items before joining orders",
      "Aggregate `order_items` by `order_id` (`SUM(line_total) AS item_rev`) inside CTE `item_sums`, then join onto `orders` for orders 5008, 5010, and 5014.",
      "WITH item_sums AS (___)\nSELECT o.order_id, o.order_total, i.item_rev\nFROM orders o\nINNER JOIN item_sums i ON i.order_id = o.order_id\nWHERE o.order_id IN (5008, 5010, 5014)\nORDER BY o.order_id;",
      `order_id | order_total | item_rev
---------+-------------+---------
    5008 |         648 |      648
    5010 |         523 |      523
    5014 |         799 |      799`,
      ["Compute SELECT order_id, SUM(line_total) AS item_rev FROM order_items GROUP BY order_id."],
      "WITH item_sums AS (\n  SELECT order_id, SUM(line_total) AS item_rev FROM order_items GROUP BY order_id\n)\nSELECT o.order_id, o.order_total, i.item_rev\nFROM orders o\nINNER JOIN item_sums i ON i.order_id = o.order_id\nWHERE o.order_id IN (5008, 5010, 5014)\nORDER BY o.order_id;",
      "Aggregating items down to 1 row per order BEFORE joining prevents fan-out AND shrinks join inputs.",
    ),
    ex(
      "m14-l3-ex5",
      "build",
      "Prove early-filtered query equals baseline via EXCEPT",
      "Compare `baseline` (join then filter) against `early_filter` (CTE filter then join) for CA shipped orders using symmetric EXCEPT cleanly returning (0 rows).",
      "WITH baseline AS (\n  SELECT o.order_id, o.order_total\n  FROM customers c INNER JOIN orders o ON o.customer_id = c.customer_id\n  WHERE UPPER(TRIM(c.state)) = 'CA' AND o.status = 'shipped'\n),\nearly_filter AS (\n  SELECT o.order_id, o.order_total\n  FROM (SELECT customer_id FROM customers WHERE UPPER(TRIM(state)) = 'CA') c\n  INNER JOIN (SELECT order_id, customer_id, order_total FROM orders WHERE status = 'shipped') o\n    ON o.customer_id = c.customer_id\n)\nSELECT * FROM baseline EXCEPT ___\nUNION ALL\nSELECT * FROM early_filter EXCEPT ___;",
      "(0 rows)",
      ["Run baseline EXCEPT early_filter UNION ALL early_filter EXCEPT baseline."],
      "WITH baseline AS (\n  SELECT o.order_id, o.order_total\n  FROM customers c INNER JOIN orders o ON o.customer_id = c.customer_id\n  WHERE UPPER(TRIM(c.state)) = 'CA' AND o.status = 'shipped'\n),\nearly_filter AS (\n  SELECT o.order_id, o.order_total\n  FROM (SELECT customer_id FROM customers WHERE UPPER(TRIM(state)) = 'CA') c\n  INNER JOIN (SELECT order_id, customer_id, order_total FROM orders WHERE status = 'shipped') o\n    ON o.customer_id = c.customer_id\n)\nSELECT * FROM baseline EXCEPT SELECT * FROM early_filter\nUNION ALL\nSELECT * FROM early_filter EXCEPT SELECT * FROM baseline;",
      "Zero diff rows confirms predicate pushdown did not alter a single order or dollar.",
    ),
    ex(
      "m14-l3-ex6",
      "challenge",
      "Aggregate items ONLY for filtered CA orders",
      "Take early filtering one step further: pass filtered CA customer IDs -> orders FIRST (`target_orders`), then group `order_items` strictly matching `target_orders` (`SUM(oi.line_total)`) by category!",
      "WITH ca_orders AS (\n  SELECT o.order_id\n  FROM orders o\n  INNER JOIN customers c ON c.customer_id = o.customer_id\n  WHERE ___\n)\nSELECT p.category, SUM(oi.line_total) AS ca_item_rev\nFROM order_items oi\nINNER JOIN ca_orders o ON o.order_id = oi.order_id\nINNER JOIN products p ON p.product_id = oi.product_id\nGROUP BY p.category\nORDER BY ca_item_rev DESC;",
      `category    | ca_item_rev
------------+------------
Electronics |        1444
Home        |         720
Office      |          51`,
      ["Filter UPPER(TRIM(c.state)) = 'CA' inside ca_orders."],
      "WITH ca_orders AS (\n  SELECT o.order_id\n  FROM orders o\n  INNER JOIN customers c ON c.customer_id = o.customer_id\n  WHERE UPPER(TRIM(c.state)) = 'CA'\n)\nSELECT p.category, SUM(oi.line_total) AS ca_item_rev\nFROM order_items oi\nINNER JOIN ca_orders o ON o.order_id = oi.order_id\nINNER JOIN products p ON p.product_id = oi.product_id\nGROUP BY p.category\nORDER BY ca_item_rev DESC;",
      "Filtering down to 9 CA orders before touching line items keeps intermediate state super lean.",
    ),
  ],
  takeaways: [
    "Filter rows and project slim columns inside CTEs before joining massive tables.",
    "Always verify performance refactors match the original query row-for-row using EXCEPT / MINUS.",
  ],
  references: [
    {
      title: "PostgreSQL Query Planning & Hash Join Memory",
      author: "PostgreSQL Global Development Group",
      url: "https://www.postgresql.org/docs/16/planner-optimizer.html",
      note: "Why narrow intermediate tuples keep hash tables inside work_mem.",
    },
    {
      title: "MySQL 8.0 Block Nested-Loop & Hash Joins",
      author: "Oracle Corporation",
      url: "https://dev.mysql.com/doc/refman/8.0/en/hash-joins.html",
      note: "How slim projections boost hash join throughput.",
    },
  ],
  next: {
    id: "m14-rewriting-slow-queries",
    connection: "Rewrite O(N^2) correlated subqueries into single-pass window functions and test with EXPLAIN.",
  },
});
