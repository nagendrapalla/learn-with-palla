import { lesson, part, p, sql, warn, ex } from "./_kit.js";

export default lesson({
  id: "m04-join-fanout-intro",
  number: 16,
  module: 4,
  title: "Spotting join multiplication early",
  subtitle: "Why joining a 1-to-many table inflates sums and how to verify grain.",
  minutes: 15,
  introduction: "The #1 SQL bug in analytics is join fan-out: joining orders (1 row per order) to order_items (many rows per order) and then summing o.order_total. Every multi-item order gets counted multiple times!",
  objectives: [
    "Understand table grain (what one row represents)",
    "Spot when a join multiplies rows and inflates SUM()",
    "Sum at the right grain (oi.line_total instead of o.order_total)",
  ],
  parts: [
    part("fanout", "Grain & fan-out", "1. Never sum a parent metric after a child join", [
      p("In orders, one row = one order. In order_items, one row = one line item. If an order has 3 items, joining orders to order_items repeats o.order_total 3 times:"),
      sql(
`-- WRONG: o.order_total is multiplied by the number of items
SELECT SUM(o.order_total) AS inflated_revenue
FROM orders o
JOIN order_items oi ON oi.order_id = o.order_id;

-- RIGHT: sum at the order_items grain, or query orders alone
SELECT SUM(oi.line_total) AS item_revenue
FROM order_items oi;`,
      ),
    ]),
  ],
  mistakes: [
    warn("Missing ON condition (CROSS JOIN)", "Forgetting ON or writing a wrong join key creates a Cartesian product, multiplying every row of table A by every row of table B."),
  ],
  exercises: [
    ex("m04-l4-ex1", "predict", "Fan-out multiplier", "If order #10 has order_total = 100 and 4 rows in order_items, what does SUM(o.order_total) return after joining order_items?", "SELECT SUM(o.order_total) FROM orders o JOIN order_items oi ON oi.order_id = o.order_id WHERE o.order_id = 10;", "400 (counted 4 times).", ["100 * 4 = 400."], "SELECT order_total FROM orders WHERE order_id = 10;", "Sum order_total on orders alone, or sum oi.line_total on order_items."),
    ex("m04-l4-ex2", "fix", "Fix inflated revenue", "Fix this query so it returns true item revenue without fan-out.", "SELECT p.category, SUM(o.order_total) AS revenue FROM orders o JOIN order_items oi ON oi.order_id = o.order_id JOIN products p ON p.product_id = oi.product_id GROUP BY p.category;", "SUM(oi.line_total)", ["Sum oi.line_total instead of o.order_total."], "SELECT p.category, SUM(oi.line_total) AS revenue\nFROM order_items oi\nJOIN products p ON p.product_id = oi.product_id\nGROUP BY p.category;", "Summing oi.line_total matches the order_items grain."),
    ex("m04-l4-ex3", "complete", "Distinct order count", "Count unique orders per product category after joining order_items.", "SELECT p.category, COUNT(___ oi.order_id) AS orders FROM order_items oi JOIN products p ON p.product_id = oi.product_id GROUP BY p.category;", "DISTINCT", ["Use COUNT(DISTINCT oi.order_id)."], "SELECT p.category, COUNT(DISTINCT oi.order_id) AS orders\nFROM order_items oi\nJOIN products p ON p.product_id = oi.product_id\nGROUP BY p.category;", "COUNT(DISTINCT ...) prevents counting the same order twice in one category."),
    ex("m04-l4-ex4", "build", "Reconcile order count", "Write a baseline query on orders to check the true total order count.", "SELECT ___ FROM orders;", "COUNT(*)", ["COUNT(*) on orders gives the true order count."], "SELECT COUNT(*) AS true_orders FROM orders;", "Compare joined counts against this baseline."),
    ex("m04-l4-ex5", "build", "True order revenue", "Write a baseline query on orders for true total order_total.", "SELECT ___ FROM orders;", "SUM(order_total)", ["SUM(order_total) on orders."], "SELECT SUM(order_total) AS true_revenue FROM orders;", "Baseline for reconciling joined reports."),
    ex("m04-l4-ex6", "challenge", "Average items per order", "Compute total order_items / COUNT(DISTINCT order_id) in one query.", "SELECT ROUND(1.0 * COUNT(*) / NULLIF(COUNT(DISTINCT order_id), 0), 2) AS avg_items FROM order_items;", "avg_items", ["Divide COUNT(*) by COUNT(DISTINCT order_id)."], "SELECT ROUND(1.0 * COUNT(*) / NULLIF(COUNT(DISTINCT order_id), 0), 2) AS avg_items FROM order_items;", "Measures average basket size without fan-out."),
  ],
  takeaways: [
    "Know the grain of every table before joining.",
    "Never SUM a parent-table metric after joining a 1-to-many child table.",
  ],
  next: { id: "m04-review", label: "Module 4 review", connection: "Recap Module 4, build a 3-table report, and take the 15-question quiz." },
});
