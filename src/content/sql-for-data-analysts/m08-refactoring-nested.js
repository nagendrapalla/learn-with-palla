import { lesson, part, p, sql, warn, ex } from "./_kit.js";

export default lesson({
  id: "m08-refactoring-nested",
  number: 35,
  module: 8,
  title: "Refactoring nested subqueries",
  subtitle: "Replacing inside-out subqueries with top-to-bottom CTEs and verifying equivalence.",
  minutes: 15,
  introduction: "Deeply nested subqueries force readers to read from the inside out. Refactoring them into named CTEs makes logic obvious—and you can prove equivalence with EXCEPT / MINUS.",
  objectives: ["Unnest subqueries into sequential CTEs", "Verify refactored queries return identical rows"],
  parts: [
    part("refactor", "Refactoring", "1. Inside-out to top-to-bottom", [
      p("Give each logical step a clear CTE name:"),
      sql("WITH customer_totals AS (\n  SELECT customer_id, SUM(order_total) AS spend\n  FROM orders\n  GROUP BY customer_id\n),\navg_spend AS (\n  SELECT AVG(spend) AS avg_ltv FROM customer_totals\n)\nSELECT ct.customer_id, ct.spend\nFROM customer_totals ct\nCROSS JOIN avg_spend a\nWHERE ct.spend > a.avg_ltv;"),
    ]),
  ],
  mistakes: [warn("Changing grain during refactor", "Always run a symmetric EXCEPT / MINUS check after refactoring to prove 0 rows differ.")],
  exercises: [
    ex("m08-l3-ex1", "predict", "CROSS JOIN with 1-row CTE", "How many rows does CROSS JOIN avg_spend add when avg_spend has 1 row?", "FROM customer_totals ct CROSS JOIN avg_spend a", "Zero extra rows — it attaches the scalar average to every row.", ["N * 1 = N."], "FROM customer_totals ct CROSS JOIN avg_spend a", "Safe 1-row cross join."),
    ex("m08-l3-ex2", "fix", "Name the CTE clearly", "Rename cte1 to something meaningful.", "WITH cte1 AS (SELECT customer_id, COUNT(*) AS n FROM orders GROUP BY customer_id) SELECT * FROM cte1;", "customer_order_counts", ["Use descriptive names like customer_order_counts."], "WITH customer_order_counts AS (SELECT customer_id, COUNT(*) AS n FROM orders GROUP BY customer_id) SELECT * FROM customer_order_counts;", "Descriptive names make SQL self-documenting."),
    ex("m08-l3-ex3", "complete", "Unnest FROM subquery", "Convert FROM (SELECT customer_id, SUM(order_total) AS s FROM orders GROUP BY customer_id) t into a CTE.", "___ t AS (SELECT customer_id, SUM(order_total) AS s FROM orders GROUP BY customer_id) SELECT AVG(s) FROM t;", "WITH", ["Move the subquery to WITH."], "WITH t AS (SELECT customer_id, SUM(order_total) AS s FROM orders GROUP BY customer_id) SELECT AVG(s) FROM t;", "Clean CTE."),
    ex("m08-l3-ex4", "build", "Verify equivalence", "Write the PostgreSQL/MySQL check that proves new_q equals old_q.", "(SELECT * FROM old_q EXCEPT SELECT * FROM new_q) UNION ALL (___);", "SELECT * FROM new_q EXCEPT SELECT * FROM old_q", ["Check both directions."], "(SELECT * FROM old_q EXCEPT SELECT * FROM new_q) UNION ALL (SELECT * FROM new_q EXCEPT SELECT * FROM old_q);", "0 rows = identical."),
    ex("m08-l3-ex5", "build", "Refactor IN subquery", "Move IN (SELECT customer_id FROM orders WHERE order_total > 500) into a CTE big_buyers.", "WITH big_buyers AS (___) SELECT c.* FROM customers c JOIN big_buyers b ON b.customer_id = c.customer_id;", "SELECT DISTINCT customer_id FROM orders WHERE order_total > 500", ["Use DISTINCT in big_buyers so the JOIN doesn't duplicate customers."], "WITH big_buyers AS (SELECT DISTINCT customer_id FROM orders WHERE order_total > 500) SELECT c.* FROM customers c JOIN big_buyers b ON b.customer_id = c.customer_id;", "DISTINCT prevents fan-out."),
    ex("m08-l3-ex6", "challenge", "Why DISTINCT in big_buyers?", "What happens if you omit DISTINCT in big_buyers and a customer has 3 orders > 500?", "JOIN big_buyers b ON b.customer_id = c.customer_id", "The customer appears 3 times instead of once.", ["DISTINCT preserves 1 row per customer."], "SELECT DISTINCT customer_id FROM orders WHERE order_total > 500", "Always deduplicate before joining."),
  ],
  takeaways: ["Refactor nested subqueries into named CTEs and verify with EXCEPT / MINUS."],
  next: { id: "m08-recursive-ctes", label: "Lesson 4: Recursive CTEs and loop protection", connection: "Walk org charts safely." },
});
