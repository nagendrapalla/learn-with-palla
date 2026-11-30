import { lesson, part, p, sql, warn, ex } from "./_kit.js";

export default lesson({
  id: "m07-scalar-and-in-subqueries",
  number: 29,
  module: 7,
  title: "Scalar and IN subqueries",
  subtitle: "Filtering rows against an aggregate or a list of IDs.",
  minutes: 15,
  introduction: "A scalar subquery returns a single value (like the average order total) so you can find orders above average. An IN subquery returns a list of values.",
  objectives: ["Use a scalar subquery in WHERE", "Filter by a list of IDs with IN (SELECT ...)"],
  parts: [
    part("scalar", "Scalar & IN", "1. Orders above average", [
      p("Standard SQL across PostgreSQL, MySQL, and Oracle:"),
      sql("SELECT order_id, order_total\nFROM orders\nWHERE order_total > (SELECT AVG(order_total) FROM orders);"),
    ]),
  ],
  mistakes: [
    warn("Scalar subquery returning > 1 row", "If a scalar subquery returns multiple rows, the database throws a runtime error. Use an aggregate or LIMIT 1 / FETCH FIRST 1 ROW ONLY."),
  ],
  exercises: [
    ex("m07-l1-ex1", "predict", "Scalar subquery", "How many rows must a scalar subquery return?", "WHERE order_total > (SELECT AVG(order_total) FROM orders)", "At most 1 row and 1 column.", ["Otherwise SQL raises a cardinality error."], "SELECT order_id FROM orders WHERE order_total > (SELECT AVG(order_total) FROM orders);", "Returns 1 value."),
    ex("m07-l1-ex2", "fix", "Fix multi-row scalar", "Fix this query that fails if multiple products share the max price.", "SELECT product_name FROM products WHERE list_price = (SELECT list_price FROM products ORDER BY list_price DESC);", "SELECT MAX(list_price)", ["Use MAX(list_price) in the subquery."], "SELECT product_name FROM products WHERE list_price = (SELECT MAX(list_price) FROM products);", "MAX(list_price) always returns 1 value."),
    ex("m07-l1-ex3", "complete", "IN subquery", "Find customers who bought from 'Electronics'.", "SELECT DISTINCT o.customer_id FROM orders o WHERE o.order_id ___ (SELECT oi.order_id FROM order_items oi JOIN products p ON p.product_id = oi.product_id WHERE p.category = 'Electronics');", "IN", ["Use IN."], "SELECT DISTINCT o.customer_id FROM orders o WHERE o.order_id IN (SELECT oi.order_id FROM order_items oi JOIN products p ON p.product_id = oi.product_id WHERE p.category = 'Electronics');", "Filters orders containing Electronics."),
    ex("m07-l1-ex4", "build", "Above-average products", "List product_name and list_price for products priced above the average list_price.", "SELECT product_name, list_price FROM products WHERE list_price > (___);", "SELECT AVG(list_price) FROM products", ["Compare against (SELECT AVG(list_price) FROM products)."], "SELECT product_name, list_price FROM products WHERE list_price > (SELECT AVG(list_price) FROM products);", "Filters to above-average priced products."),
    ex("m07-l1-ex5", "build", "Customers who ordered", "List customer_id and name for customers in (SELECT customer_id FROM orders).", "SELECT customer_id, name FROM customers WHERE customer_id IN (___);", "SELECT customer_id FROM orders", ["Use IN (SELECT customer_id FROM orders)."], "SELECT customer_id, name FROM customers WHERE customer_id IN (SELECT customer_id FROM orders);", "Finds customers with at least one order."),
    ex("m07-l1-ex6", "challenge", "Difference from average", "Select order_id, order_total, and order_total - (SELECT AVG(order_total) FROM orders) AS diff_from_avg.", "SELECT order_id, order_total, ___ AS diff_from_avg FROM orders;", "order_total - (SELECT AVG(order_total) FROM orders)", ["Scalar subqueries work in SELECT too."], "SELECT order_id, order_total, ROUND(order_total - (SELECT AVG(order_total) FROM orders), 2) AS diff_from_avg FROM orders;", "Shows how far each order is from the mean."),
  ],
  takeaways: ["Scalar subqueries must return at most one row and one column."],
  next: { id: "m07-exists-and-correlated", label: "Lesson 2: Correlated subqueries and EXISTS", connection: "Reference outer-query columns inside a subquery." },
});
