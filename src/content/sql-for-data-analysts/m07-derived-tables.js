import { lesson, part, p, sql, warn, ex } from "./_kit.js";

export default lesson({
  id: "m07-derived-tables",
  number: 31,
  module: 7,
  title: "Derived tables in FROM",
  subtitle: "Two-step aggregations such as orders-per-customer distributions.",
  minutes: 15,
  introduction: "How many customers placed 1 order, 2 orders, or 3+ orders? You first count orders per customer, then group by that count. A derived table in FROM lets you do this in one query.",
  objectives: ["Write a subquery in FROM with a table alias", "Compute distributions of aggregates"],
  parts: [
    part("derived", "Derived tables", "1. Orders-per-customer distribution", [
      p("Always give a derived table an alias (without AS in Oracle):"),
      sql("SELECT orders_placed, COUNT(*) AS customers\nFROM (\n  SELECT customer_id, COUNT(*) AS orders_placed\n  FROM orders\n  GROUP BY customer_id\n) t\nGROUP BY orders_placed\nORDER BY orders_placed;"),
    ]),
  ],
  mistakes: [warn("Missing alias on derived table", "PostgreSQL and MySQL require an alias on every subquery in FROM (e.g. ) t).")],
  exercises: [
    ex("m07-l3-ex1", "predict", "Reconciling distribution", "What should SUM(customers) across the distribution equal?", "SELECT SUM(customers) FROM (...)", "Total distinct customers who placed at least one order.", ["Each customer appears once in the inner GROUP BY."], "SELECT COUNT(DISTINCT customer_id) FROM orders;", "Matches COUNT(DISTINCT customer_id)."),
    ex("m07-l3-ex2", "fix", "Add alias", "Fix this derived table query for PostgreSQL and MySQL.", "SELECT AVG(orders_placed) FROM (SELECT customer_id, COUNT(*) AS orders_placed FROM orders GROUP BY customer_id);", ") t;", ["Add an alias like t after the closing parenthesis."], "SELECT AVG(orders_placed) FROM (SELECT customer_id, COUNT(*) AS orders_placed FROM orders GROUP BY customer_id) t;", "Derived tables must be aliased."),
    ex("m07-l3-ex3", "complete", "Average customer spend", "Compute the average total spend per customer.", "SELECT ROUND(AVG(total_spent), 2) AS avg_ltv FROM (SELECT customer_id, ___(order_total) AS total_spent FROM orders GROUP BY customer_id) t;", "SUM", ["Sum order_total per customer first."], "SELECT ROUND(AVG(total_spent), 2) AS avg_ltv FROM (SELECT customer_id, SUM(order_total) AS total_spent FROM orders GROUP BY customer_id) t;", "Two-step aggregation for customer LTV."),
    ex("m07-l3-ex4", "build", "Max daily orders", "Find the highest single-day order count.", "SELECT MAX(daily_orders) FROM (___) t;", "SELECT order_date, COUNT(*) AS daily_orders FROM orders GROUP BY order_date", ["Count orders per day inside FROM."], "SELECT MAX(daily_orders) AS peak_orders FROM (SELECT order_date, COUNT(*) AS daily_orders FROM orders GROUP BY order_date) t;", "Finds peak daily volume."),
    ex("m07-l3-ex5", "build", "Bucket 1, 2, 3+ orders", "Group orders_placed into '1', '2', and '3+'.", "SELECT CASE WHEN orders_placed >= 3 THEN '3+' ELSE CAST(orders_placed AS VARCHAR(10)) END AS bucket, COUNT(*) AS customers FROM (SELECT customer_id, COUNT(*) AS orders_placed FROM orders GROUP BY customer_id) t GROUP BY 1;", "Bucketed distribution", ["Use CASE on orders_placed."], "SELECT CASE WHEN orders_placed = 1 THEN '1' WHEN orders_placed = 2 THEN '2' ELSE '3+' END AS bucket, COUNT(*) AS customers FROM (SELECT customer_id, COUNT(*) AS orders_placed FROM orders GROUP BY customer_id) t GROUP BY CASE WHEN orders_placed = 1 THEN '1' WHEN orders_placed = 2 THEN '2' ELSE '3+' END;", "Clean 3-bucket distribution."),
    ex("m07-l3-ex6", "challenge", "No AS on alias", "Why do we write ) t instead of ) AS t?", ") t", "Oracle does not allow AS before table/subquery aliases.", ["Omit AS for cross-dialect portability."], ") t", "Works in PostgreSQL, MySQL, and Oracle."),
  ],
  takeaways: ["Always alias derived tables in FROM without AS."],
  next: { id: "m07-set-operations", label: "Lesson 4: UNION, INTERSECT, and EXCEPT (MINUS)", connection: "Combine and compare query results." },
});
