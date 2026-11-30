import { lesson, part, p, sql, warn, ex } from "./_kit.js";

export default lesson({
  id: "m08-cte-pipelines",
  number: 25,
  module: 8,
  title: "Readable CTE pipelines",
  subtitle: "Using WITH to name intermediate steps cleanly.",
  minutes: 15,
  introduction: "A Common Table Expression (CTE) defines a named temporary result set at the top of your query. It works identically in PostgreSQL, MySQL 8.0+, and Oracle.",
  objectives: ["Define a CTE with WITH name AS (...)", "Reference the CTE in the final SELECT"],
  parts: [
    part("cte", "WITH CTE", "1. Monthly revenue CTE", [
      p("Standard SQL across all three dialects:"),
      sql("WITH monthly AS (\n  SELECT DATE_TRUNC('month', order_date) AS month,\n         SUM(order_total) AS revenue\n  FROM orders\n  GROUP BY 1\n)\nSELECT month, revenue\nFROM monthly\nORDER BY month;"),
    ]),
  ],
  mistakes: [warn("Semicolon or trailing comma", "Never put a comma after the last CTE before the final SELECT.")],
  exercises: [
    ex("m08-l1-ex1", "predict", "CTE lifetime", "Does a CTE persist in the database after the query finishes?", "WITH x AS (SELECT 1) SELECT * FROM x;", "No, a CTE only exists for that single query.", ["Unlike CREATE TABLE or CREATE VIEW."], "WITH x AS (SELECT 1) SELECT * FROM x;", "CTEs are scoped to one statement."),
    ex("m08-l1-ex2", "fix", "Remove trailing comma", "Fix the syntax error.", "WITH a AS (SELECT * FROM orders), SELECT * FROM a;", "Remove comma before SELECT", ["No comma after the last CTE."], "WITH a AS (SELECT * FROM orders) SELECT * FROM a;", "Only separate multiple CTEs with commas."),
    ex("m08-l1-ex3", "complete", "Define CTE", "Complete the CTE.", "___ shipped AS (SELECT * FROM orders WHERE status = 'shipped')\nSELECT COUNT(*) FROM shipped;", "WITH", ["Start with WITH."], "WITH shipped AS (SELECT * FROM orders WHERE status = 'shipped')\nSELECT COUNT(*) FROM shipped;", "WITH introduces the CTE."),
    ex("m08-l1-ex4", "build", "High-value customers CTE", "Create a CTE of customers with total spend > 1000 and count them.", "WITH hv AS (___) SELECT COUNT(*) FROM hv;", "SELECT customer_id, SUM(order_total) AS spend FROM orders GROUP BY customer_id HAVING SUM(order_total) > 1000", ["Aggregate per customer in hv."], "WITH hv AS (SELECT customer_id, SUM(order_total) AS spend FROM orders GROUP BY customer_id HAVING SUM(order_total) > 1000) SELECT COUNT(*) FROM hv;", "Counts high-value customers."),
    ex("m08-l1-ex5", "build", "Average order count", "Use a CTE to compute average orders per customer.", "WITH c_orders AS (SELECT customer_id, COUNT(*) AS n FROM orders GROUP BY customer_id) SELECT ROUND(AVG(n), 2) FROM c_orders;", "avg_orders", ["Select AVG(n) from c_orders."], "WITH c_orders AS (SELECT customer_id, COUNT(*) AS n FROM orders GROUP BY customer_id) SELECT ROUND(AVG(n), 2) AS avg_orders FROM c_orders;", "Clean two-step calculation."),
    ex("m08-l1-ex6", "challenge", "CTE vs Temp Table", "When would you use a CTE instead of a temporary table?", "WITH step1 AS (...) SELECT ...", "For single-query readability; use a temp table if multiple queries need the intermediate result or need indexes.", ["CTEs are great for single-statement pipelines."], "WITH step1 AS (...) SELECT ...", "CTEs keep logic in one query."),
  ],
  takeaways: ["CTEs make multi-step SQL readable from top to bottom."],
  next: { id: "m08-multi-cte-reconciliation", label: "Lesson 2: Chaining CTEs for LTV and net revenue", connection: "Chain multiple CTEs separated by commas." },
});
