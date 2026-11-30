import { lesson, part, p, sql, warn, ex } from "./_kit.js";

export default lesson({
  id: "m04-left-join-unmatched",
  number: 14,
  module: 4,
  title: "LEFT JOIN and finding unmatched rows",
  subtitle: "Keeping all rows from the left table and spotting missing matches.",
  minutes: 15,
  introduction: "Marketing wants a win-back list of customers who have never placed an order. LEFT JOIN keeps every customer, and checking WHERE o.order_id IS NULL isolates the ones with zero orders.",
  objectives: [
    "Use LEFT JOIN to preserve all rows from the left table",
    "Find unmatched rows with WHERE right_table.pk IS NULL",
    "Avoid turning a LEFT JOIN into an INNER JOIN via WHERE",
  ],
  parts: [
    part("left-join", "LEFT JOIN", "1. Finding customers who never ordered", [
      p("When a customer has no matching row in orders, all columns from orders are NULL:"),
      sql(
`SELECT c.customer_id, c.name, c.email
FROM customers c
LEFT JOIN orders o
  ON o.customer_id = c.customer_id
WHERE o.order_id IS NULL;`,
      ),
    ]),
  ],
  mistakes: [
    warn("The LEFT JOIN + WHERE trap", "If you write LEFT JOIN orders o ... WHERE o.status = 'shipped', the WHERE clause drops all NULL-padded rows and silently turns your LEFT JOIN into an INNER JOIN! Put right-table filters in the ON clause instead."),
  ],
  exercises: [
    ex("m04-l2-ex1", "predict", "LEFT JOIN + WHERE trap", "What happens if you filter a right-table column in WHERE after a LEFT JOIN?", "SELECT c.customer_id FROM customers c LEFT JOIN orders o ON o.customer_id = c.customer_id WHERE o.status = 'shipped';", "Customers with no orders have o.status = NULL, so WHERE drops them.", ["Put o.status = 'shipped' in the ON clause."], "SELECT c.customer_id, o.order_id FROM customers c LEFT JOIN orders o ON o.customer_id = c.customer_id AND o.status = 'shipped';", "Filtering in ON preserves customers with 0 shipped orders."),
    ex("m04-l2-ex2", "fix", "Keep all customers", "Fix this query so it still returns customers with 0 shipped orders.", "SELECT c.customer_id, COUNT(o.order_id) AS shipped_orders FROM customers c LEFT JOIN orders o ON o.customer_id = c.customer_id WHERE o.status = 'shipped' GROUP BY c.customer_id;", "AND o.status = 'shipped' in ON", ["Move o.status = 'shipped' from WHERE to ON."], "SELECT c.customer_id, COUNT(o.order_id) AS shipped_orders\nFROM customers c\nLEFT JOIN orders o ON o.customer_id = c.customer_id AND o.status = 'shipped'\nGROUP BY c.customer_id;", "Moving the filter to ON keeps all customers."),
    ex("m04-l2-ex3", "complete", "Dead stock products", "Find products that have never been ordered.", "SELECT p.product_id, p.product_name\nFROM products p\nLEFT JOIN order_items oi ON oi.product_id = p.product_id\nWHERE oi.product_id ___;", "IS NULL", ["Check oi.product_id IS NULL."], "SELECT p.product_id, p.product_name\nFROM products p\nLEFT JOIN order_items oi ON oi.product_id = p.product_id\nWHERE oi.product_id IS NULL;", "IS NULL isolates products with no matching order_items."),
    ex("m04-l2-ex4", "build", "Win-back customer list", "Return customer_id and name for customers with zero orders.", "SELECT c.customer_id, c.name FROM customers c LEFT JOIN orders o ON ___ WHERE ___;", "o.customer_id = c.customer_id ... o.order_id IS NULL", ["Join on customer_id and filter o.order_id IS NULL."], "SELECT c.customer_id, c.name\nFROM customers c\nLEFT JOIN orders o ON o.customer_id = c.customer_id\nWHERE o.order_id IS NULL;", "Returns only customers who never ordered."),
    ex("m04-l2-ex5", "build", "Orders per customer including 0", "Count orders for every customer, showing 0 for customers who never ordered.", "SELECT c.customer_id, COUNT(___) AS orders FROM customers c LEFT JOIN orders o ON o.customer_id = c.customer_id GROUP BY c.customer_id;", "o.order_id", ["Use COUNT(o.order_id), not COUNT(*)."], "SELECT c.customer_id, COUNT(o.order_id) AS orders\nFROM customers c\nLEFT JOIN orders o ON o.customer_id = c.customer_id\nGROUP BY c.customer_id;", "COUNT(o.order_id) skips NULLs and returns 0 for unmatched customers."),
    ex("m04-l2-ex6", "challenge", "COUNT(*) vs COUNT(o.order_id)", "Why does COUNT(*) return 1 instead of 0 for an unmatched customer in a LEFT JOIN?", "SELECT c.customer_id, COUNT(*) FROM customers c LEFT JOIN orders o ON o.customer_id = c.customer_id GROUP BY c.customer_id;", "LEFT JOIN produces 1 NULL-padded row for an unmatched customer, and COUNT(*) counts that row.", ["Use COUNT(o.order_id)."], "SELECT c.customer_id, COUNT(o.order_id) AS orders FROM customers c LEFT JOIN orders o ON o.customer_id = c.customer_id GROUP BY c.customer_id;", "COUNT(o.order_id) ignores the NULL order_id and returns 0."),
  ],
  takeaways: [
    "Put right-table filters in ON, not WHERE, to preserve unmatched left rows.",
    "Use COUNT(right_table.pk), not COUNT(*), after a LEFT JOIN.",
  ],
  next: { id: "m04-multi-table-joins", label: "Lesson 3: Multi-table joins", connection: "Chain three or more tables together cleanly." },
});
