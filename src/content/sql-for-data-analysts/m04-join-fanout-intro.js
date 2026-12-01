import { lesson, part, p, sql, table, under, warn, h3, ex } from "./_kit.js";

export default lesson({
  id: "m04-join-fanout-intro",
  number: 16,
  module: 4,
  title: "Spotting join multiplication early",
  subtitle: "Why joining 1-to-many tables inflates parent columns, and how to reconcile grain.",
  minutes: 15,
  introduction:
    "The single deadliest analytics SQL bug is summing an order-level column after joining order_items. When order 5014 has three items, summing order_total after the join counts 799 three times—quietly reporting 2,397!",
  objectives: [
    "Identify when a 1-to-many join changes table grain from 1-row-per-order to 1-row-per-item",
    "Catch inflated totals by comparing joined queries against baseline SELECT SUM(...) checks",
    "Choose the right column (line_total at item grain vs pre-aggregated order_total at order grain)",
  ],
  parts: [
    part("fanout-bug", "Spotting grain inflation", "1. How 1-to-many joins multiply order totals", [
      p(
        "Every table has a grain—what one row represents. ShopNova's orders table is one row per order (total = 6,390). Order 5014 has order_total = 799 and 3 items in order_items. Watch what happens if you accidentally sum o.order_total after joining order_items:",
      ),
      sql(
        `SELECT o.order_id,
       MAX(o.order_total) AS true_order_total,
       COUNT(*) AS item_rows,
       SUM(o.order_total) AS inflated_fanout_sum,
       SUM(oi.line_total) AS true_item_sum
FROM orders o
INNER JOIN order_items oi ON oi.order_id = o.order_id
WHERE o.order_id IN (5008, 5010, 5014)
GROUP BY o.order_id
ORDER BY o.order_id;`,
        {
          output: `order_id | true_order_total | item_rows | inflated_fanout_sum | true_item_sum
---------+------------------+-----------+---------------------+--------------
    5008 |              648 |         2 |                1296 |           648
    5010 |              523 |         2 |                1046 |           523
    5014 |              799 |         3 |                2397 |           799`,
        },
      ),
      under("Reconciliation habit before shipping any JOIN query", [
        table(
          ["Safe SQL expression"],
          ["Item revenue by category", "SUM(oi.line_total) on order_items + products grain"],
          ["Order count per category", "COUNT(DISTINCT oi.order_id) instead of COUNT(*)"],
          ["Order-level total alongside items", "Aggregate items in a CTE/derived table first (Module 5/7)"],
        ),
      ]),
    ]),
  ],
  mistakes: [
    h3("Common mistakes at this stage"),
    warn(
      "Summing parent metrics (o.order_total) after joining a child table",
      "Because SQL repeats parent columns onto every matching child row, summing a parent metric always multiplies it by the number of child rows.",
    ),
    warn(
      "Using COUNT(*) to count orders after joining order_items",
      "COUNT(*) counts line items, not unique orders! Use COUNT(DISTINCT oi.order_id).",
    ),
  ],
  exercises: [
    ex(
      "m04-l4-ex1",
      "predict",
      "Fan-out multiplier on order 5014",
      "Order 5014 has order_total = 799 and 3 line items (9017, 9018, 9019). What do inflated_sum vs true_total return below?",
      "SELECT SUM(o.order_total) AS inflated_sum,\n       MAX(o.order_total) AS true_total\nFROM orders o\nINNER JOIN order_items oi ON oi.order_id = o.order_id\nWHERE o.order_id = 5014;",
      `inflated_sum | true_total
-------------+-----------
        2397 |        799`,
      ["3 item rows repeat 799 three times (3 * 799 = 2397)."],
      "SELECT SUM(o.order_total) AS inflated_sum,\n       MAX(o.order_total) AS true_total\nFROM orders o\nINNER JOIN order_items oi ON oi.order_id = o.order_id\nWHERE o.order_id = 5014;",
      "Summing a parent column (o.order_total) after joining child rows triples 799 to 2,397!",
    ),
    ex(
      "m04-l4-ex2",
      "fix",
      "Fix inflated category revenue",
      "This query sums o.order_total across joined items and massively inflates Electronics revenue. Fix it by summing oi.line_total instead.",
      "SELECT p.category, SUM(o.order_total) AS wrong_revenue\nFROM orders o\nINNER JOIN order_items oi ON oi.order_id = o.order_id\nINNER JOIN products p ON p.product_id = oi.product_id\nGROUP BY p.category\nORDER BY wrong_revenue DESC;",
      `category    | revenue
------------+--------
Electronics |    5036
Home        |    1100
Office      |     155`,
      ["Sum the item-grain column SUM(oi.line_total) rather than order-grain SUM(o.order_total)."],
      "SELECT p.category, SUM(oi.line_total) AS revenue\nFROM orders o\nINNER JOIN order_items oi ON oi.order_id = o.order_id\nINNER JOIN products p ON p.product_id = oi.product_id\nGROUP BY p.category\nORDER BY revenue DESC;",
      "Summing oi.line_total matches item grain (5036 + 1100 + 155 = 6291 across matched orders).",
    ),
    ex(
      "m04-l4-ex3",
      "complete",
      "Distinct orders per category",
      "Complete the query to count distinct orders (not item lines!) containing products in each category.",
      "SELECT p.category,\n       COUNT(___ oi.order_id) AS unique_orders\nFROM order_items oi\nINNER JOIN products p ON p.product_id = oi.product_id\nGROUP BY p.category\nORDER BY unique_orders DESC;",
      `category    | unique_orders
------------+--------------
Electronics |            12
Home        |             6
Office      |             4`,
      ["Place DISTINCT inside COUNT(DISTINCT oi.order_id)."],
      "SELECT p.category,\n       COUNT(DISTINCT oi.order_id) AS unique_orders\nFROM order_items oi\nINNER JOIN products p ON p.product_id = oi.product_id\nGROUP BY p.category\nORDER BY unique_orders DESC;",
      "COUNT(DISTINCT oi.order_id) prevents multi-item Electronics orders (like 5008/5014) from being counted twice.",
    ),
    ex(
      "m04-l4-ex4",
      "build",
      "Baseline order count check",
      "Write the standalone baseline check on orders returning true_orders so you can catch row multiplication before joining children.",
      "SELECT ___\nFROM orders;",
      `true_orders
-----------
         18`,
      ["Return COUNT(*) AS true_orders."],
      "SELECT COUNT(*) AS true_orders\nFROM orders;",
      "Always record your 18-order baseline before adding child tables.",
    ),
    ex(
      "m04-l4-ex5",
      "build",
      "Baseline total order revenue",
      "Write the standalone baseline query on orders returning SUM(order_total) AS true_revenue.",
      "SELECT ___\nFROM orders;",
      `true_revenue
------------
        6390`,
      ["Return SUM(order_total) AS true_revenue."],
      "SELECT SUM(order_total) AS true_revenue\nFROM orders;",
      "Reconciling against 6,390 immediately alerts you if an ungrouped join inflates totals.",
    ),
    ex(
      "m04-l4-ex6",
      "challenge",
      "Average items per order",
      "Compute the average number of line items per unique order in order_items, multiplied by 1.0 first and rounded to 2 decimal places.",
      "SELECT ROUND(___, 2) AS avg_items_per_order\nFROM order_items;",
      `avg_items_per_order
-------------------
               1.33`,
      ["Divide 1.0 * COUNT(*) by NULLIF(COUNT(DISTINCT order_id), 0).", "Wrap with ROUND(..., 2)."],
      "SELECT ROUND(1.0 * COUNT(*) / NULLIF(COUNT(DISTINCT order_id), 0), 2) AS avg_items_per_order\nFROM order_items;",
      "24 total items / 18 unique order_ids (17 valid orders + orphan 9999) = 1.33 line items per order.",
    ),
  ],
  takeaways: [
    "Know every table's grain before adding a JOIN.",
    "Never SUM a parent-table metric after a 1-to-many join; reconcile against standalone baseline sums.",
  ],
  references: [
    {
      title: "PostgreSQL Aggregate Expressions & DISTINCT",
      author: "PostgreSQL Global Development Group",
      url: "https://www.postgresql.org/docs/16/sql-expressions.html",
      note: "Counting unique parent keys after 1-to-many joins.",
    },
    {
      title: "Looker / dbt Fanout Prevention Guide",
      author: "dbt Labs Documentation",
      url: "https://docs.getdbt.com/terms/fanout",
      note: "Pre-aggregating before joins to protect metric grain.",
    },
  ],
  next: {
    id: "m04-review",
    connection: "Review all of Beginner SQL Module 4 with a mini project, real-world debugging story, and 15-question quiz.",
  },
});
