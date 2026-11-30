import { lesson, part, p, sql, sqlTabs, warn, ex } from "./_kit.js";

export default lesson({
  id: "m04-multi-table-joins",
  number: 15,
  module: 4,
  title: "Multi-table joins",
  subtitle: "Joining orders, order_items, products, and customers in one query.",
  minutes: 15,
  introduction: "Category managers want monthly revenue by product category. That requires chaining orders (for order_date) to order_items (for line_total) to products (for category).",
  objectives: [
    "Chain 3+ tables with sequential JOIN clauses",
    "Verify that multi-table totals reconcile to single-table totals",
  ],
  parts: [
    part("multi-join", "3-table join", "1. Monthly revenue by category", [
      p("Chain each JOIN clearly on its own line:"),
      sqlTabs(
        sql("SELECT DATE_TRUNC('month', o.order_date)::date AS month,\n       p.category,\n       SUM(oi.line_total) AS revenue\nFROM orders o\nINNER JOIN order_items oi ON oi.order_id = o.order_id\nINNER JOIN products p ON p.product_id = oi.product_id\nGROUP BY 1, 2\nORDER BY 1, 2;"),
        sql("SELECT DATE_FORMAT(o.order_date, '%Y-%m-01') AS month,\n       p.category,\n       SUM(oi.line_total) AS revenue\nFROM orders o\nINNER JOIN order_items oi ON oi.order_id = o.order_id\nINNER JOIN products p ON p.product_id = oi.product_id\nGROUP BY 1, 2\nORDER BY 1, 2;"),
        sql("SELECT TRUNC(o.order_date, 'MM') AS month,\n       p.category,\n       SUM(oi.line_total) AS revenue\nFROM orders o\nINNER JOIN order_items oi ON oi.order_id = o.order_id\nINNER JOIN products p ON p.product_id = oi.product_id\nGROUP BY TRUNC(o.order_date, 'MM'), p.category\nORDER BY 1, 2;"),
      ),
    ]),
  ],
  mistakes: [
    warn("Mixing LEFT JOIN then INNER JOIN", "If you LEFT JOIN table B and then INNER JOIN table C on B.id = C.b_id, the INNER JOIN drops all rows where B was NULL! Keep using LEFT JOIN down the chain if you want to preserve unmatched rows."),
  ],
  exercises: [
    ex("m04-l3-ex1", "predict", "Reconciliation check", "Should SUM(oi.line_total) across all categories equal SUM(line_total) from order_items?", "SELECT SUM(oi.line_total) FROM orders o JOIN order_items oi ON oi.order_id = o.order_id JOIN products p ON p.product_id = oi.product_id;", "Yes, assuming every order_item has a valid order and product.", ["Always reconcile multi-table totals against the base table."], "SELECT SUM(line_total) FROM order_items;", "Reconciling catches dropped or duplicated rows."),
    ex("m04-l3-ex2", "fix", "Preserve LEFT JOIN chain", "Fix the second join so customers without orders are still kept.", "SELECT c.customer_id, p.product_name FROM customers c LEFT JOIN orders o ON o.customer_id = c.customer_id INNER JOIN order_items oi ON oi.order_id = o.order_id INNER JOIN products p ON p.product_id = oi.product_id;", "Use LEFT JOIN for oi and p", ["Change INNER JOIN to LEFT JOIN."], "SELECT c.customer_id, p.product_name\nFROM customers c\nLEFT JOIN orders o ON o.customer_id = c.customer_id\nLEFT JOIN order_items oi ON oi.order_id = o.order_id\nLEFT JOIN products p ON p.product_id = oi.product_id;", "Subsequent LEFT JOINs preserve the NULL rows."),
    ex("m04-l3-ex3", "complete", "Join customers to products", "Complete the 4-table join to list customer state and product category.", "FROM customers c\nJOIN orders o ON o.customer_id = c.customer_id\nJOIN order_items oi ON oi.order_id = o.order_id\nJOIN products p ON ___", "p.product_id = oi.product_id", ["Match p.product_id to oi.product_id."], "FROM customers c\nJOIN orders o ON o.customer_id = c.customer_id\nJOIN order_items oi ON oi.order_id = o.order_id\nJOIN products p ON p.product_id = oi.product_id", "Connects customers all the way to products."),
    ex("m04-l3-ex4", "build", "Revenue by state and category", "Return c.state, p.category, and SUM(oi.line_total) AS revenue.", "SELECT c.state, p.category, SUM(oi.line_total) AS revenue\nFROM customers c\nJOIN orders o ON ___\nJOIN order_items oi ON ___\nJOIN products p ON ___\nGROUP BY c.state, p.category;", "3-join query", ["Chain c -> o -> oi -> p."], "SELECT c.state, p.category, SUM(oi.line_total) AS revenue\nFROM customers c\nJOIN orders o ON o.customer_id = c.customer_id\nJOIN order_items oi ON oi.order_id = o.order_id\nJOIN products p ON p.product_id = oi.product_id\nGROUP BY c.state, p.category;", "Aggregates item revenue by customer state and product category."),
    ex("m04-l3-ex5", "build", "Filter shipped orders", "Add a filter so only shipped orders are included in category revenue.", "SELECT p.category, SUM(oi.line_total) AS revenue FROM orders o JOIN order_items oi ON oi.order_id = o.order_id JOIN products p ON p.product_id = oi.product_id WHERE ___ GROUP BY p.category;", "o.status = 'shipped'", ["Filter o.status = 'shipped' in WHERE."], "SELECT p.category, SUM(oi.line_total) AS revenue\nFROM orders o\nJOIN order_items oi ON oi.order_id = o.order_id\nJOIN products p ON p.product_id = oi.product_id\nWHERE o.status = 'shipped'\nGROUP BY p.category;", "Filters to shipped orders before grouping."),
    ex("m04-l3-ex6", "challenge", "Top category", "Return the single highest-revenue category in your dialect.", "SELECT p.category, SUM(oi.line_total) AS revenue FROM order_items oi JOIN products p ON p.product_id = oi.product_id GROUP BY p.category ORDER BY revenue DESC ___;", "LIMIT 1 / FETCH FIRST 1 ROW ONLY", ["Sort by revenue DESC and limit to 1."], "SELECT p.category, SUM(oi.line_total) AS revenue\nFROM order_items oi\nJOIN products p ON p.product_id = oi.product_id\nGROUP BY p.category\nORDER BY revenue DESC\nFETCH FIRST 1 ROW ONLY;", "Returns the top-earning category."),
  ],
  takeaways: [
    "Chain JOINs cleanly and keep LEFT JOINs consistent down the chain.",
    "Always reconcile multi-table sums against the base fact table.",
  ],
  next: { id: "m04-join-fanout-intro", label: "Lesson 4: Spotting join multiplication early", connection: "Learn why joining 1-to-many tables inflates sums." },
});
