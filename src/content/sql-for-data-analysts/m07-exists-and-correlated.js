import { lesson, part, p, sql, warn, ex } from "./_kit.js";

export default lesson({
  id: "m07-exists-and-correlated",
  number: 22,
  module: 7,
  title: "Correlated subqueries and EXISTS",
  subtitle: "Checking per-row existence and finding the latest record per group.",
  minutes: 15,
  introduction: "A correlated subquery references a column from the outer query. Combined with EXISTS, it lets you check whether a customer has any returns or find each customer's most recent order.",
  objectives: ["Write EXISTS (SELECT 1 ...)", "Find the latest order per customer with a correlated subquery"],
  parts: [
    part("exists", "EXISTS", "1. Customers with a return", [
      p("EXISTS returns TRUE as soon as one matching row is found:"),
      sql("SELECT c.customer_id, c.name\nFROM customers c\nWHERE EXISTS (\n  SELECT 1\n  FROM orders o\n  JOIN returns r ON r.order_id = o.order_id\n  WHERE o.customer_id = c.customer_id\n);"),
    ]),
  ],
  mistakes: [warn("Slow correlated subqueries", "On huge tables, a correlated subquery in SELECT or WHERE can run once per outer row; in Module 9 we will replace it with a single-pass window function.")],
  exercises: [
    ex("m07-l2-ex1", "predict", "EXISTS short-circuit", "Does EXISTS scan all matching rows or stop at the first match?", "WHERE EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.customer_id)", "Stops at the first match.", ["EXISTS only needs a boolean TRUE/FALSE."], "WHERE EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.customer_id)", "Short-circuits on the first match."),
    ex("m07-l2-ex2", "fix", "Add correlation", "Fix this EXISTS so it checks per customer.", "SELECT c.customer_id FROM customers c WHERE EXISTS (SELECT 1 FROM orders o);", "WHERE o.customer_id = c.customer_id", ["Add WHERE o.customer_id = c.customer_id."], "SELECT c.customer_id FROM customers c WHERE EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.customer_id);", "Correlates inner and outer tables."),
    ex("m07-l2-ex3", "complete", "Latest order date", "Find each customer's latest order using a correlated MAX(order_date).", "SELECT o.customer_id, o.order_id, o.order_date FROM orders o WHERE o.order_date = (SELECT MAX(o2.order_date) FROM orders o2 WHERE ___);", "o2.customer_id = o.customer_id", ["Correlate o2.customer_id = o.customer_id."], "SELECT o.customer_id, o.order_id, o.order_date FROM orders o WHERE o.order_date = (SELECT MAX(o2.order_date) FROM orders o2 WHERE o2.customer_id = o.customer_id);", "Returns the latest order per customer."),
    ex("m07-l2-ex4", "build", "Products with orders", "List product_id and product_name for products that appear in order_items using EXISTS.", "SELECT p.product_id, p.product_name FROM products p WHERE EXISTS (___);", "SELECT 1 FROM order_items oi WHERE oi.product_id = p.product_id", ["Check order_items for oi.product_id = p.product_id."], "SELECT p.product_id, p.product_name FROM products p WHERE EXISTS (SELECT 1 FROM order_items oi WHERE oi.product_id = p.product_id);", "Returns ordered products."),
    ex("m07-l2-ex5", "build", "Orders above customer average", "Find orders where o.order_total > (SELECT AVG(o2.order_total) FROM orders o2 WHERE o2.customer_id = o.customer_id).", "SELECT o.order_id, o.customer_id, o.order_total FROM orders o WHERE o.order_total > (___);", "SELECT AVG(o2.order_total) FROM orders o2 WHERE o2.customer_id = o.customer_id", ["Correlate on customer_id."], "SELECT o.order_id, o.customer_id, o.order_total FROM orders o WHERE o.order_total > (SELECT AVG(o2.order_total) FROM orders o2 WHERE o2.customer_id = o.customer_id);", "Compares each order to that customer's own average."),
    ex("m07-l2-ex6", "challenge", "Tie on MAX(order_date)", "What happens if a customer placed two orders on their latest order_date?", "WHERE o.order_date = (SELECT MAX(o2.order_date) ...)", "Both orders are returned.", ["Use ROW_NUMBER() in Module 9 to pick exactly one."], "ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY order_date DESC, order_id DESC)", "Window functions break ties cleanly."),
  ],
  takeaways: ["EXISTS is fast and NULL-safe for existence checks."],
  next: { id: "m07-derived-tables", label: "Lesson 3: Derived tables in FROM", connection: "Aggregate an already-aggregated result." },
});
