import { lesson, part, p, sql, warn, ex } from "./_kit.js";

export default lesson({
  id: "m08-multi-cte-reconciliation",
  number: 26,
  module: 8,
  title: "Chaining CTEs for LTV and net revenue",
  subtitle: "Building multi-step pipelines with comma-separated CTEs.",
  minutes: 15,
  introduction: "You can chain as many CTEs as you need under a single WITH keyword, separating them with commas. Each CTE can reference any CTE defined above it.",
  objectives: ["Chain multiple CTEs under one WITH", "Build a customer lifetime value (LTV) summary"],
  parts: [
    part("chain", "Chained CTEs", "1. Customer LTV pipeline", [
      p("Only the first CTE uses WITH; subsequent CTEs are separated by commas:"),
      sql("WITH customer_orders AS (\n  SELECT customer_id,\n         COUNT(*) AS orders,\n         SUM(order_total) AS revenue,\n         MIN(order_date) AS first_order,\n         MAX(order_date) AS last_order\n  FROM orders\n  GROUP BY customer_id\n),\nloyal AS (\n  SELECT * FROM customer_orders WHERE orders >= 2\n)\nSELECT COUNT(*) AS loyal_customers, SUM(revenue) AS loyal_revenue\nFROM loyal;"),
    ]),
  ],
  mistakes: [warn("Repeating WITH", "Never write WITH before the second CTE—just a comma and the next CTE name.")],
  exercises: [
    ex("m08-l2-ex1", "predict", "CTE order", "Can CTE 1 reference CTE 2 defined below it?", "WITH a AS (SELECT * FROM b), b AS (SELECT 1) SELECT * FROM a;", "No, CTEs must be defined before they are referenced.", ["Top-to-bottom order."], "WITH b AS (SELECT 1), a AS (SELECT * FROM b) SELECT * FROM a;", "Define b before a."),
    ex("m08-l2-ex2", "fix", "Remove second WITH", "Fix this multi-CTE query.", "WITH a AS (SELECT 1 AS x), WITH b AS (SELECT x FROM a) SELECT * FROM b;", "Remove second WITH", ["Only use WITH once."], "WITH a AS (SELECT 1 AS x), b AS (SELECT x FROM a) SELECT * FROM b;", "Separate CTEs with a comma only."),
    ex("m08-l2-ex3", "complete", "Chain CTEs", "Complete the second CTE.", "WITH base AS (SELECT * FROM orders WHERE status = 'shipped') ___ big AS (SELECT * FROM base WHERE order_total > 100) SELECT COUNT(*) FROM big;", ",", ["Separate with a comma."], "WITH base AS (SELECT * FROM orders WHERE status = 'shipped'), big AS (SELECT * FROM base WHERE order_total > 100) SELECT COUNT(*) FROM big;", "Comma chains CTEs."),
    ex("m08-l2-ex4", "build", "Customer LTV", "Build a CTE with customer_id, orders, revenue, first_order, last_order.", "WITH ltv AS (___) SELECT * FROM ltv;", "SELECT customer_id, COUNT(*) AS orders, SUM(order_total) AS revenue, MIN(order_date) AS first_order, MAX(order_date) AS last_order FROM orders GROUP BY customer_id", ["Group orders by customer_id."], "WITH ltv AS (SELECT customer_id, COUNT(*) AS orders, SUM(order_total) AS revenue, MIN(order_date) AS first_order, MAX(order_date) AS last_order FROM orders GROUP BY customer_id) SELECT * FROM ltv;", "Complete LTV summary."),
    ex("m08-l2-ex5", "build", "Reconcile LTV revenue", "Verify SUM(revenue) from ltv equals SUM(order_total) from orders.", "WITH ltv AS (SELECT customer_id, SUM(order_total) AS revenue FROM orders GROUP BY customer_id) SELECT SUM(revenue) FROM ltv;", "Matches total revenue", ["Sum revenue in the final SELECT."], "WITH ltv AS (SELECT customer_id, SUM(order_total) AS revenue FROM orders GROUP BY customer_id) SELECT SUM(revenue) AS total_ltv_rev FROM ltv;", "Reconciles to orders."),
    ex("m08-l2-ex6", "challenge", "Join two CTEs", "Join gross_by_cat and refunds_by_cat CTEs on category.", "WITH g AS (...), r AS (...) SELECT g.category, g.gross - COALESCE(r.refunds, 0) AS net FROM g LEFT JOIN r ON ___;", "r.category = g.category", ["Join on category."], "WITH g AS (SELECT p.category, SUM(oi.line_total) AS gross FROM order_items oi JOIN products p ON p.product_id = oi.product_id GROUP BY p.category), r AS (SELECT p.category, SUM(ret.refund_amount) AS refunds FROM returns ret JOIN order_items oi ON oi.order_id = ret.order_id JOIN products p ON p.product_id = oi.product_id GROUP BY p.category) SELECT g.category, g.gross - COALESCE(r.refunds, 0) AS net FROM g LEFT JOIN r ON r.category = g.category;", "Clean net revenue by category."),
  ],
  takeaways: ["Use one WITH keyword and separate CTEs with commas."],
  next: { id: "m08-refactoring-nested", label: "Lesson 3: Refactoring nested subqueries", connection: "Turn deeply nested SQL into clean CTEs." },
});
