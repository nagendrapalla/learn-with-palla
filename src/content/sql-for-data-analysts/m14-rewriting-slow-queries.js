import { lesson, part, p, sql, warn, ex } from "./_kit.js";

export default lesson({
  id: "m14-rewriting-slow-queries",
  number: 64,
  module: 14,
  title: "Rewriting slow correlated subqueries",
  subtitle: "Replacing repeated table scans with single-pass window functions.",
  minutes: 15,
  introduction: "A correlated subquery like WHERE o.order_date = (SELECT MAX(o2.order_date) FROM orders o2 WHERE o2.customer_id = o.customer_id) can scan orders repeatedly. Rewriting it with ROW_NUMBER() scans orders once!",
  objectives: ["Rewrite correlated MAX/AVG subqueries to window functions", "Compare scans in EXPLAIN"],
  parts: [
    part("rewrite", "Rewrite", "1. Correlated subquery to window function", [
      p("One scan with ROW_NUMBER() replaces repeated correlated lookups:"),
      sql(
`-- SLOW (correlated subquery):
SELECT o.customer_id, o.order_id, o.order_date
FROM orders o
WHERE o.order_date = (
  SELECT MAX(o2.order_date)
  FROM orders o2
  WHERE o2.customer_id = o.customer_id
);

-- FAST (single-pass window function):
WITH ranked AS (
  SELECT customer_id, order_id, order_date,
         ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY order_date DESC, order_id DESC) AS rn
  FROM orders
)
SELECT customer_id, order_id, order_date
FROM ranked
WHERE rn = 1;`,
      ),
    ]),
  ],
  mistakes: [warn("Ignoring ties when rewriting", "If the correlated subquery returned ties on MAX(order_date), use RANK() = 1 instead of ROW_NUMBER() = 1 if you want exact equivalence.")],
  exercises: [
    ex("m14-l4-ex1", "predict", "Scan count", "How many times does the window-function rewrite scan orders?", "WITH ranked AS (SELECT ..., ROW_NUMBER() OVER (...) FROM orders)", "Once (single pass).", ["Window functions scan the table once."], "1 scan", "Much faster on large tables."),
    ex("m14-l4-ex2", "fix", "Match tie behaviour", "If the original correlated MAX(order_date) returned ties, which window function preserves them?", "ROW_NUMBER() = 1", "RANK() = 1 (or DENSE_RANK() = 1)", ["RANK() = 1 keeps all tied max-date rows."], "RANK() OVER (PARTITION BY customer_id ORDER BY order_date DESC) = 1", "Exact equivalence."),
    ex("m14-l4-ex3", "complete", "Rewrite correlated AVG", "Rewrite WHERE o.order_total > (SELECT AVG(o2.order_total) FROM orders o2 WHERE o2.customer_id = o.customer_id).", "WITH t AS (SELECT *, ___(order_total) OVER (PARTITION BY customer_id) AS cust_avg FROM orders) SELECT * FROM t WHERE order_total > cust_avg;", "AVG", ["Use AVG(order_total) OVER (PARTITION BY customer_id)."], "WITH t AS (SELECT *, AVG(order_total) OVER (PARTITION BY customer_id) AS cust_avg FROM orders) SELECT * FROM t WHERE order_total > cust_avg;", "Single-pass rewrite."),
    ex("m14-l4-ex4", "build", "Verify with EXPLAIN", "Run EXPLAIN ANALYZE on both versions to compare cost and timing.", "EXPLAIN ANALYZE ...", "Fewer scans and lower cost", ["Compare actual time (ms)."], "EXPLAIN ANALYZE WITH ranked AS (...) SELECT * FROM ranked WHERE rn = 1;", "Confirms speedup."),
    ex("m14-l4-ex5", "build", "Rewrite NOT IN to NOT EXISTS", "Why is NOT EXISTS often faster than NOT IN?", "WHERE NOT EXISTS (...)", "NOT EXISTS can use an anti-join and stops at the first match, plus it's NULL-safe.", ["Anti-join optimization."], "WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.customer_id)", "Faster and safer."),
    ex("m14-l4-ex6", "challenge", "When correlated is fine", "When is a correlated EXISTS fast?", "WHERE EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.customer_id)", "When there is an index on orders(customer_id) and the planner turns it into a hash/nested-loop semi-join.", ["Modern planners optimize EXISTS well."], "CREATE INDEX idx_orders_cust ON orders(customer_id);", "Index makes EXISTS fast."),
  ],
  takeaways: ["Replace slow correlated subqueries with single-pass window functions."],
  next: { id: "m14-review", label: "Module 14 review", connection: "Recap Module 14 and take the 15-question quiz." },
});
