import { lesson, part, p, sql, under, warn, h3, ex } from "./_kit.js";

export default lesson({
  id: "m14-rewriting-slow-queries",
  number: 48,
  module: 12,
  title: "Rewriting slow correlated subqueries",
  subtitle: "Eliminating repeated per-row scans using single-pass window functions, semi-joins, and equivalence verification.",
  minutes: 15,
  introduction:
    "Comparing each order against its customer's own average or finding each buyer's latest order with a correlated subquery can degrade into O(N^2) work. Window functions compute both answers cleanly in a SINGLE sorted or hashed scan—provided you preserve tie rules carefully.",
  objectives: [
    "Replace slow correlated scalar subqueries (AVG, MAX) with single-pass OVER (PARTITION BY ...) windows",
    "Match original tie semantics faithfully by picking RANK() vs ROW_NUMBER()",
    "Prove rewritten queries match baseline output via symmetric EXCEPT / MINUS checks",
  ],
  parts: [
    part("rewrite-correlated", "O(N^2) -> O(N log N)", "1. Single-pass window rewrites", [
      p(
        "Watch how cleanly `AVG(order_total) OVER (PARTITION BY customer_id)` replaces a correlated scalar subquery over `orders` in one scan instead of re-reading every buyer's history repeatedly:",
      ),
      sql(
        `WITH enriched AS (
  SELECT order_id, customer_id, order_date, order_total,
         ROUND(AVG(order_total) OVER (PARTITION BY customer_id), 2) AS cust_avg
  FROM orders
)
SELECT order_id, customer_id, order_total, cust_avg
FROM enriched
WHERE order_total > cust_avg
ORDER BY order_id;`,
        {
          output: `order_id | customer_id | order_total | cust_avg
---------+-------------+-------------+---------
    5001 |         101 |        1299 |      726
    5003 |         104 |         380 |    194.6
    5007 |         104 |         220 |    194.6
    5008 |         105 |         648 |    414.5
    5010 |         102 |         523 |      386
    5014 |         118 |         799 |      349`,
        },
      ),
      under("When correlated NOT EXISTS CAN still beat window rewrites", [
        p(
          "Window functions shine when comparing every outer row against its partition metrics. Yet for point checks against a tiny filtered subset paired with a crisp foreign-key index (such as `customers WHERE EXISTS (SELECT 1 FROM orders WHERE orders.customer_id = customers.customer_id)`), planners turn `EXISTS` into an early-stopping semi-join that halts on match #1 without reading all orders!",
        ),
      ]),
    ]),
  ],
  mistakes: [
    h3("Common mistakes at this stage"),
    warn(
      "Replacing correlated MAX(order_date) with ROW_NUMBER() blindly when ties exist",
      "A correlated `WHERE o.order_date = (SELECT MAX(o2.order_date)...)` returns ALL tied orders from that latest date! Using ROW_NUMBER() = 1 silently drops ties; use RANK() = 1 whenever exact tie parity is required.",
    ),
    warn(
      "Using NOT IN for negative lookups just because it looks short",
      "Besides the NULL bug (returns 0 rows on any NULL), NOT IN prevents clean hash anti-joins on nullable keys. Stick to NOT EXISTS.",
    ),
  ],
  exercises: [
    ex(
      "m14-l4-ex1",
      "predict",
      "Table scan count comparison",
      "Look at ShopNova's above-customer-average query written via `WITH t AS (SELECT *, AVG(order_total) OVER (PARTITION BY customer_id) AS cust_avg FROM orders)`: how many times does SQL scan `orders` (compared with un-decorrelated correlated subqueries)?",
      "WITH t AS (\n  SELECT order_id, customer_id, order_total,\n         AVG(order_total) OVER (PARTITION BY customer_id) AS cust_avg\n  FROM orders\n)\nSELECT COUNT(*) AS above_avg_orders\nFROM t\nWHERE order_total > cust_avg;",
      `above_avg_orders
----------------
               6`,
      ["Window computation completes both cust_avg and row columns in a single pass of orders (1 scan)."],
      "WITH t AS (\n  SELECT order_id, customer_id, order_total,\n         AVG(order_total) OVER (PARTITION BY customer_id) AS cust_avg\n  FROM orders\n)\nSELECT COUNT(*) AS above_avg_orders\nFROM t\nWHERE order_total > cust_avg;",
      "1 scan computes every partition's average simultaneously instead of touching customer partitions repeatedly.",
    ),
    ex(
      "m14-l4-ex2",
      "fix",
      "Preserve exact tie behaviour when rewriting MAX(list_price)",
      "A correlated `WHERE p.list_price = (SELECT MAX(p2.list_price) ...)` returns ties cleanly, whereas `ROW_NUMBER() = 1` below drops Bamboo Monitor Stand (or tied items if MIN!). Fix `ROW_NUMBER()` to `RANK()` so tied Home products at `75` BOTH appear when selecting cheapest Home items!",
      "WITH ranked AS (\n  SELECT product_id, product_name, list_price,\n         ROW_NUMBER() OVER (PARTITION BY category ORDER BY list_price ASC) AS r\n  FROM products\n  WHERE category = 'Home'\n)\nSELECT product_id, product_name, list_price\nFROM ranked\nWHERE r = 1\nORDER BY product_id;",
      `product_id | product_name         | list_price
-----------+----------------------+-----------
         8 | LED Task Lamp        |         75
         9 | Bamboo Monitor Stand |         75`,
      ["Replace ROW_NUMBER() with RANK() (or DENSE_RANK()) so tied #1 rows both get 1."],
      "WITH ranked AS (\n  SELECT product_id, product_name, list_price,\n         RANK() OVER (PARTITION BY category ORDER BY list_price ASC) AS r\n  FROM products\n  WHERE category = 'Home'\n)\nSELECT product_id, product_name, list_price\nFROM ranked\nWHERE r = 1\nORDER BY product_id;",
      "Using RANK() = 1 reproduces MIN/MAX correlated equality matches bit-for-bit even on ties.",
    ),
    ex(
      "m14-l4-ex3",
      "complete",
      "Rewrite slow correlated AVG into single window pass",
      "Complete the single-scan window CTE replacing `WHERE o.order_total > (SELECT AVG(o2.order_total) FROM orders o2 WHERE o2.customer_id = o.customer_id)`.",
      "WITH t AS (\n  SELECT order_id, customer_id, order_total,\n         ___ OVER (PARTITION BY customer_id) AS cust_avg\n  FROM orders\n)\nSELECT order_id, customer_id, order_total\nFROM t\nWHERE order_total > cust_avg\nORDER BY order_id;",
      `order_id | customer_id | order_total
---------+-------------+------------
    5001 |         101 |        1299
    5003 |         104 |         380
    5007 |         104 |         220
    5008 |         105 |         648
    5010 |         102 |         523
    5014 |         118 |         799`,
      ["Compute AVG(order_total) OVER (PARTITION BY customer_id)."],
      "WITH t AS (\n  SELECT order_id, customer_id, order_total,\n         AVG(order_total) OVER (PARTITION BY customer_id) AS cust_avg\n  FROM orders\n)\nSELECT order_id, customer_id, order_total\nFROM t\nWHERE order_total > cust_avg\nORDER BY order_id;",
      "Identical 6 matching orders computed in 1 linear pass over orders.",
    ),
    ex(
      "m14-l4-ex4",
      "build",
      "Prove window rewrite equals slow correlated query",
      "Verify using symmetric EXCEPT that the single-scan `RANK() = 1` rewrite for each customer's latest order matches the classic correlated `MAX(order_date)` query across ShopNova (returning 0 rows differing).",
      "WITH slow_q AS (\n  SELECT o.customer_id, o.order_id, o.order_date\n  FROM orders o\n  WHERE o.order_date = (SELECT MAX(o2.order_date) FROM orders o2 WHERE o2.customer_id = o.customer_id)\n),\nfast_q AS (\n  SELECT customer_id, order_id, order_date\n  FROM (\n    SELECT customer_id, order_id, order_date,\n           RANK() OVER (PARTITION BY customer_id ORDER BY order_date DESC) AS rnk\n    FROM orders\n  ) w\n  WHERE rnk = 1\n)\nSELECT * FROM slow_q EXCEPT ___\nUNION ALL\nSELECT * FROM fast_q EXCEPT ___;",
      "(0 rows)",
      ["Run slow_q EXCEPT fast_q UNION ALL fast_q EXCEPT slow_q."],
      "WITH slow_q AS (\n  SELECT o.customer_id, o.order_id, o.order_date\n  FROM orders o\n  WHERE o.order_date = (SELECT MAX(o2.order_date) FROM orders o2 WHERE o2.customer_id = o.customer_id)\n),\nfast_q AS (\n  SELECT customer_id, order_id, order_date\n  FROM (\n    SELECT customer_id, order_id, order_date,\n           RANK() OVER (PARTITION BY customer_id ORDER BY order_date DESC) AS rnk\n    FROM orders\n  ) w\n  WHERE rnk = 1\n)\nSELECT * FROM slow_q EXCEPT SELECT * FROM fast_q\nUNION ALL\nSELECT * FROM fast_q EXCEPT SELECT * FROM slow_q;",
      "Zero discrepancy rows proves our window rewrite matches exact tied latest-order semantics!",
    ),
    ex(
      "m14-l4-ex5",
      "build",
      "Rewrite slow NOT IN to NULL-safe NOT EXISTS anti-join",
      "Find ShopNova customers with zero orders using `WHERE NOT EXISTS (...)` cleanly so planners use a fast hash anti-join (and remain immune to NULLs).",
      "SELECT c.customer_id, c.name\nFROM customers c\nWHERE ___ (\n  SELECT 1 FROM orders o WHERE ___\n)\nORDER BY c.customer_id;",
      `customer_id | name       
------------+------------
        120 | Hana Sato  
        121 | Lucas Meyer`,
      ["Use NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.customer_id)."],
      "SELECT c.customer_id, c.name\nFROM customers c\nWHERE NOT EXISTS (\n  SELECT 1 FROM orders o WHERE o.customer_id = c.customer_id\n)\nORDER BY c.customer_id;",
      "Optimisers compile NOT EXISTS into a clean anti-join and sidestep NULL traps completely.",
    ),
    ex(
      "m14-l4-ex6",
      "challenge",
      "Verify EXPLAIN timing on single-pass ranked query",
      "Write an EXPLAIN ANALYZE check benchmarking the single-pass `RANK() = 1` latest-order-per-customer query cleanly.",
      "___\nWITH latest AS (\n  SELECT customer_id, order_id, order_date,\n         RANK() OVER (PARTITION BY customer_id ORDER BY order_date DESC) AS rnk\n  FROM orders\n)\nSELECT customer_id, order_id, order_date FROM latest WHERE rnk = 1;",
      "Outputs actual runtime timing confirming 1 scan of orders feeds WindowAgg and Filter directly.",
      ["Prepend EXPLAIN ANALYZE cleanly above WITH."],
      "EXPLAIN ANALYZE\nWITH latest AS (\n  SELECT customer_id, order_id, order_date,\n         RANK() OVER (PARTITION BY customer_id ORDER BY order_date DESC) AS rnk\n  FROM orders\n)\nSELECT customer_id, order_id, order_date FROM latest WHERE rnk = 1;",
      "One sequential or index scan + single WindowAgg confirms O(N log N) scaling instead of repeated table lookups.",
    ),
  ],
  takeaways: [
    "Rewrite correlated AVG/MAX subqueries into single-pass window CTEs—matching ties with RANK().",
    "Always pair performance refactors with EXPLAIN ANALYZE + symmetric EXCEPT verification.",
  ],
  references: [
    {
      title: "PostgreSQL Window Functions vs Correlated Subplans",
      author: "PostgreSQL Global Development Group",
      url: "https://www.postgresql.org/docs/16/functions-window.html",
      note: "Single-scan partitioning replacing repeated subquery evaluations.",
    },
    {
      title: "Oracle Analytic Functions Optimization Guide",
      author: "Oracle Corporation",
      url: "https://docs.oracle.com/en/database/oracle/oracle-database/23/tgsql/",
      note: "Transforming self-joins and correlations into analytic windows.",
    },
  ],
  next: {
    id: "m14-review",
    connection: "Review Module 12 with an index-tuning mini project, real latency case study, and 15-question quiz.",
  },
});
