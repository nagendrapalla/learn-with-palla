import { lesson, part, p, sql, warn, ex } from "./_kit.js";

export default lesson({
  id: "m14-reducing-rows-early",
  number: 47,
  module: 14,
  title: "Reducing rows early",
  subtitle: "Filtering and aggregating before joining large fact tables.",
  minutes: 15,
  introduction: "Joining 10 million order_items to 3 million orders and THEN filtering to one month wastes memory and I/O. Filter or aggregate the smaller set first in a CTE.",
  objectives: ["Filter fact tables in a CTE before joining", "Verify reduced row counts in EXPLAIN"],
  parts: [
    part("reduce", "Filter early", "1. Filter orders before joining order_items", [
      p("Pre-filtering orders shrinks the hash/merge join input:"),
      sql("WITH q1_orders AS (\n  SELECT order_id, order_date\n  FROM orders\n  WHERE order_date >= DATE '2025-01-01'\n    AND order_date < DATE '2025-04-01'\n    AND status = 'shipped'\n)\nSELECT p.category, SUM(oi.line_total) AS revenue\nFROM q1_orders o\nJOIN order_items oi ON oi.order_id = o.order_id\nJOIN products p ON p.product_id = oi.product_id\nGROUP BY p.category;"),
    ]),
  ],
  mistakes: [warn("SELECT * in intermediate CTEs", "Only select the columns you actually need downstream (e.g. order_id, order_date) to reduce memory usage.")],
  exercises: [
    ex("m14-l3-ex1", "predict", "Why filter early?", "Why does filtering orders before joining order_items speed up the query?", "WITH q1_orders AS (...)", "Fewer rows enter the join, reducing memory and I/O.", ["Smaller join input = faster join."], "WITH q1_orders AS (...)", "Reduces join work."),
    ex("m14-l3-ex2", "fix", "Drop unused columns", "Trim SELECT * in this CTE to only needed columns.", "WITH o AS (SELECT * FROM orders WHERE status = 'shipped') SELECT o.order_id, oi.line_total FROM o JOIN order_items oi ON oi.order_id = o.order_id;", "SELECT order_id", ["Only select order_id."], "WITH o AS (SELECT order_id FROM orders WHERE status = 'shipped') SELECT o.order_id, oi.line_total FROM o JOIN order_items oi ON oi.order_id = o.order_id;", "Saves memory."),
    ex("m14-l3-ex3", "complete", "Pre-filter CTE", "Filter orders to CA customers before joining.", "WITH ca_cust AS (SELECT customer_id FROM customers WHERE ___) SELECT o.order_id FROM orders o JOIN ca_cust c ON c.customer_id = o.customer_id;", "state = 'CA'", ["Filter state = 'CA'."], "WITH ca_cust AS (SELECT customer_id FROM customers WHERE state = 'CA') SELECT o.order_id FROM orders o JOIN ca_cust c ON c.customer_id = o.customer_id;", "Shrinks customer side."),
    ex("m14-l3-ex4", "build", "Aggregate before joining", "Aggregate order_items by order_id before joining orders.", "WITH item_sums AS (SELECT order_id, SUM(line_total) AS item_rev FROM order_items GROUP BY order_id) SELECT o.order_id, i.item_rev FROM orders o JOIN item_sums i ON i.order_id = o.order_id;", "Pre-aggregated join", ["Group order_items first."], "WITH item_sums AS (SELECT order_id, SUM(line_total) AS item_rev FROM order_items GROUP BY order_id) SELECT o.order_id, i.item_rev FROM orders o JOIN item_sums i ON i.order_id = o.order_id;", "Smaller join."),
    ex("m14-l3-ex5", "build", "Verify equivalence", "How do you prove the pre-filtered query matches the original?", "Symmetric EXCEPT / MINUS", "0 rows in both directions.", ["Check with EXCEPT / MINUS."], "EXCEPT / MINUS", "Proves identical results."),
    ex("m14-l3-ex6", "challenge", "Join order", "Does the SQL optimizer always execute joins in the order you write them?", "FROM a JOIN b JOIN c", "No, cost-based optimizers reorder inner joins, but CTEs/explicit filters help clarity and stats.", ["Cost-based optimizer chooses join order."], "EXPLAIN ANALYZE", "Check EXPLAIN to see actual join order."),
  ],
  takeaways: ["Filter early and select only needed columns."],
  next: { id: "m14-rewriting-slow-queries", label: "Lesson 4: Rewriting slow correlated subqueries", connection: "Replace O(N^2) correlated subqueries with single-pass window functions." },
});
