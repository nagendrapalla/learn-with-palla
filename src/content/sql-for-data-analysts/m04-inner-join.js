import { lesson, part, p, sql, warn, ex } from "./_kit.js";

export default lesson({
  id: "m04-inner-join",
  number: 13,
  module: 4,
  title: "INNER JOIN and table aliases",
  subtitle: "Combining matching rows across tables using primary and foreign keys.",
  minutes: 15,
  introduction: "Support wants an order list with customer names, and product managers want revenue by product name. INNER JOIN keeps only rows that match in both tables.",
  objectives: [
    "Join two tables on a primary/foreign key with INNER JOIN ... ON",
    "Use short, readable table aliases (o, c, p, oi)",
    "Qualify ambiguous column names",
  ],
  parts: [
    part("inner-join", "INNER JOIN", "1. Joining orders to customers", [
      p("ANSI INNER JOIN syntax is identical in PostgreSQL, MySQL, and Oracle. Always qualify columns that exist in both tables (like customer_id):"),
      sql(
`SELECT o.order_id,
       c.name AS customer_name,
       o.order_date,
       o.order_total
FROM orders o
INNER JOIN customers c
  ON c.customer_id = o.customer_id
ORDER BY o.order_date DESC;`,
      ),
    ]),
  ],
  mistakes: [
    warn("Ambiguous column names", "If both tables have customer_id, SELECT customer_id without an alias throws an ambiguous-column error in all three dialects. Always prefix with o. or c.."),
  ],
  exercises: [
    ex("m04-l1-ex1", "predict", "INNER JOIN row count", "If orders has 100 rows and every order has a valid customer_id, how many rows does orders INNER JOIN customers return?", "SELECT o.order_id FROM orders o INNER JOIN customers c ON c.customer_id = o.customer_id;", "100 rows.", ["Each order matches exactly 1 customer."], "SELECT o.order_id FROM orders o INNER JOIN customers c ON c.customer_id = o.customer_id;", "1-to-1 / many-to-1 FK join preserves the 100 order rows."),
    ex("m04-l1-ex2", "fix", "Qualify ambiguous column", "Fix the ambiguous column error in this query.", "SELECT customer_id, o.order_id FROM orders o INNER JOIN customers c ON c.customer_id = o.customer_id;", "o.customer_id", ["Prefix customer_id with o. or c.."], "SELECT o.customer_id, o.order_id FROM orders o INNER JOIN customers c ON c.customer_id = o.customer_id;", "Qualifying with o. resolves the ambiguity."),
    ex("m04-l1-ex3", "complete", "Join products", "Complete the join between order_items and products.", "SELECT oi.order_id, p.product_name, oi.line_total\nFROM order_items oi\n___ JOIN products p ON p.product_id = oi.product_id;", "INNER", ["Use INNER JOIN."], "SELECT oi.order_id, p.product_name, oi.line_total\nFROM order_items oi\nINNER JOIN products p ON p.product_id = oi.product_id;", "Matches each order item to its product."),
    ex("m04-l1-ex4", "build", "Revenue by product", "Join order_items and products to return product_name and SUM(oi.line_total) AS revenue.", "SELECT p.product_name, SUM(oi.line_total) AS revenue FROM order_items oi INNER JOIN products p ON ___ GROUP BY p.product_name;", "p.product_id = oi.product_id", ["Join on product_id."], "SELECT p.product_name, SUM(oi.line_total) AS revenue\nFROM order_items oi\nINNER JOIN products p ON p.product_id = oi.product_id\nGROUP BY p.product_name\nORDER BY revenue DESC;", "Aggregates item revenue per product."),
    ex("m04-l1-ex5", "build", "Orders with customer state", "Return order_id, c.state, and order_total for shipped orders.", "SELECT o.order_id, c.state, o.order_total FROM orders o INNER JOIN customers c ON ___ WHERE ___;", "c.customer_id = o.customer_id ... o.status = 'shipped'", ["Join on customer_id and filter o.status = 'shipped'."], "SELECT o.order_id, c.state, o.order_total\nFROM orders o\nINNER JOIN customers c ON c.customer_id = o.customer_id\nWHERE o.status = 'shipped';", "Combines INNER JOIN with a WHERE filter."),
    ex("m04-l1-ex6", "challenge", "Oracle alias rule", "In Oracle, why does FROM orders AS o fail?", "SELECT o.order_id FROM orders AS o;", "Oracle allows AS for column aliases, but not for table aliases.", ["Omit AS before table aliases: FROM orders o."], "SELECT o.order_id FROM orders o;", "Omitting AS on table aliases works in PostgreSQL, MySQL, and Oracle."),
  ],
  takeaways: [
    "Always qualify shared column names with table aliases.",
    "Omit AS on table aliases so queries run in PostgreSQL, MySQL, and Oracle.",
  ],
  next: { id: "m04-left-join-unmatched", label: "Lesson 2: LEFT JOIN and finding unmatched rows", connection: "Find customers who never ordered and avoid the WHERE filter trap." },
});
