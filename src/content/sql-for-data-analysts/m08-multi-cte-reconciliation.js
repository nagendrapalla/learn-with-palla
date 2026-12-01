import { lesson, part, p, sql, under, warn, h3, ex } from "./_kit.js";

export default lesson({
  id: "m08-multi-cte-reconciliation",
  number: 26,
  module: 7,
  title: "Chaining CTEs for LTV and net revenue",
  subtitle: "Reconciling gross sales, item refunds, and lifetime value safely at matching grain.",
  minutes: 15,
  introduction:
    "Finance reports rarely come from one table: gross line revenue sits in order_items, refunds sit in returns, and buyer channels sit in customers. Chaining pre-aggregated CTEs guarantees net revenue per category and LTV per channel never double-count.",
  objectives: [
    "Pre-aggregate order_items and returns independently before joining to orders",
    "Compute category-level net revenue matching item-level refunds exactly",
    "Audit every intermediate CTE sum so net revenue = gross - refunds reconciles cleanly",
  ],
  parts: [
    part("net-rev", "Net revenue pipeline", "1. Chaining gross item revenue and refunds cleanly", [
      p(
        "Notice ShopNova returns contains return 801 (product 4, 149), 802 (product 2, 249), and 803 (product 2, 249)—all in Electronics (total refunds = 647)! Aggregating item gross and item refunds separately by product_id prevents 1-to-many multiplication:",
      ),
      sql(
        `WITH item_gross AS (
  SELECT oi.product_id, SUM(oi.line_total) AS gross_rev
  FROM order_items oi
  INNER JOIN orders o ON o.order_id = oi.order_id
  GROUP BY oi.product_id
),
item_refunds AS (
  SELECT product_id, SUM(refund_amount) AS refund_rev
  FROM returns
  GROUP BY product_id
)
SELECT p.category,
       SUM(COALESCE(g.gross_rev, 0)) AS gross_rev,
       SUM(COALESCE(r.refund_rev, 0)) AS refund_rev,
       SUM(COALESCE(g.gross_rev, 0) - COALESCE(r.refund_rev, 0)) AS net_rev
FROM products p
LEFT JOIN item_gross g ON g.product_id = p.product_id
LEFT JOIN item_refunds r ON r.product_id = p.product_id
GROUP BY p.category
ORDER BY net_rev DESC;`,
        {
          output: `category    | gross_rev | refund_rev | net_rev
------------+-----------+------------+--------
Electronics |      5036 |        647 |    4389
Home        |      1100 |          0 |    1100
Office      |       155 |          0 |     155`,
        },
      ),
      under("Notice how item-grain pre-aggregation reconciles to the penny", [
        p(
          "Sum net_rev across categories: 4,389 + 1,100 + 155 = 5,644! That matches our order-level net revenue (6,291 valid line-item gross minus 647 refunds = 5,644) while orphan item 9025 (75, missing parent order 9999) stayed safely isolated by INNER JOIN orders.",
        ),
      ]),
    ]),
  ],
  mistakes: [
    h3("Common mistakes at this stage"),
    warn(
      "Joining returns directly onto order_items when an item appears twice",
      "Wait—if a customer bought the SAME product twice or if multiple order_items map to one order_id, joining on order_id alone fans out refunds! Matching at pre-aggregated grain guarantees exact sums.",
    ),
    warn(
      "Forgetting COALESCE before subtracting NULL refunds",
      "Any category without returns (Home, Office) has NULL refund_rev, turning gross_rev - NULL into NULL without COALESCE(refund_rev, 0).",
    ),
  ],
  exercises: [
    ex(
      "m08-l2-ex1",
      "predict",
      "Check net revenue reconciliation",
      "ShopNova returns total 647 (801: 149, 802: 249, 803: 249). Across valid ShopNova order_items joined to orders, what total valid gross, total refunds, and net revenue reconcile?",
      "WITH valid_gross AS (\n  SELECT SUM(oi.line_total) AS gross\n  FROM order_items oi\n  INNER JOIN orders o ON o.order_id = oi.order_id\n),\ntotal_ret AS (\n  SELECT SUM(refund_amount) AS refunds FROM returns\n)\nSELECT g.gross, r.refunds, g.gross - r.refunds AS net\nFROM valid_gross g CROSS JOIN total_ret r;",
      `gross | refunds | net 
------+---------+-----
 6291 |     647 | 5644`,
      ["Two independent 1-row CTEs combine cleanly via CROSS JOIN without altering grain."],
      "WITH valid_gross AS (\n  SELECT SUM(oi.line_total) AS gross\n  FROM order_items oi\n  INNER JOIN orders o ON o.order_id = oi.order_id\n),\ntotal_ret AS (\n  SELECT SUM(refund_amount) AS refunds FROM returns\n)\nSELECT g.gross, r.refunds, g.gross - r.refunds AS net\nFROM valid_gross g CROSS JOIN total_ret r;",
      "6,291 valid line-item gross minus 647 total refunds reconciles cleanly to 5,644 net.",
    ),
    ex(
      "m08-l2-ex2",
      "fix",
      "Fix raw fan-out in net customer LTV",
      "Joining orders directly to order_items and returns multiplies gross totals on multi-item orders! Rewrite using independent customer_gross and customer_refunds CTEs sorted descending.",
      "SELECT o.customer_id,\n       SUM(o.order_total) - COALESCE(SUM(r.refund_amount), 0) AS buggy_net_ltv\nFROM orders o\nLEFT JOIN order_items oi ON oi.order_id = o.order_id\nLEFT JOIN returns r ON r.order_id = o.order_id\nGROUP BY o.customer_id\nORDER BY buggy_net_ltv DESC;",
      `customer_id | net_ltv
------------+--------
        101 |    2178
        104 |     973
        105 |     829
        102 |     772
        118 |     649
        108 |     294
        115 |      48
        112 |       0`,
      ["Compute gross per customer from orders in cust_gross CTE.", "Compute refunds per customer by joining orders -> returns in cust_ref CTE."],
      "WITH cust_gross AS (\n  SELECT customer_id, SUM(order_total) AS gross FROM orders GROUP BY customer_id\n),\ncust_ref AS (\n  SELECT o.customer_id, SUM(r.refund_amount) AS refunds\n  FROM orders o\n  INNER JOIN returns r ON r.order_id = o.order_id\n  GROUP BY o.customer_id\n)\nSELECT g.customer_id, g.gross - COALESCE(r.refunds, 0) AS net_ltv\nFROM cust_gross g\nLEFT JOIN cust_ref r ON r.customer_id = g.customer_id\nORDER BY net_ltv DESC;",
      "Omar Patel (118) drops from 1047 gross to 649 net (two returns: 149 + 249 = 398), and Ethan Cole (112) hits 0 net!",
    ),
    ex(
      "m08-l2-ex3",
      "complete",
      "Product net revenue with COALESCE",
      "Complete the SELECT expression computing gross - COALESCE(refunds, 0) per category in Electronics and Home.",
      "WITH g AS (\n  SELECT p.category, SUM(oi.line_total) AS gross\n  FROM order_items oi INNER JOIN products p ON p.product_id = oi.product_id\n  GROUP BY p.category\n),\nr AS (\n  SELECT p.category, SUM(ret.refund_amount) AS refunds\n  FROM returns ret INNER JOIN products p ON p.product_id = ret.product_id\n  GROUP BY p.category\n)\nSELECT g.category, g.gross, COALESCE(r.refunds, 0) AS refunds,\n       ___ AS net_rev\nFROM g\nLEFT JOIN r ON r.category = g.category\nORDER BY net_rev DESC;",
      `category    | gross | refunds | net_rev
------------+-------+---------+--------
Electronics |  5036 |     647 |    4389
Home        |  1175 |       0 |    1175
Office      |   155 |       0 |     155`,
      ["Write g.gross - COALESCE(r.refunds, 0)."],
      "WITH g AS (\n  SELECT p.category, SUM(oi.line_total) AS gross\n  FROM order_items oi INNER JOIN products p ON p.product_id = oi.product_id\n  GROUP BY p.category\n),\nr AS (\n  SELECT p.category, SUM(ret.refund_amount) AS refunds\n  FROM returns ret INNER JOIN products p ON p.product_id = ret.product_id\n  GROUP BY p.category\n)\nSELECT g.category, g.gross, COALESCE(r.refunds, 0) AS refunds,\n       g.gross - COALESCE(r.refunds, 0) AS net_rev\nFROM g\nLEFT JOIN r ON r.category = g.category\nORDER BY net_rev DESC;",
      "Home shows 1175 (including orphan item 9025 for 75 since g did not join orders), while COALESCE prevents NULL refunds from turning Home and Office into NULL.",
    ),
    ex(
      "m08-l2-ex4",
      "build",
      "Customer LTV joined back to acquisition channel",
      "Build a two-CTE pipeline combining orders gross, returns refunds, and customers channel to compute net revenue by acquisition channel (replacing NULL channels with 'direct').",
      "WITH cust_net AS (___),\n     chan_clean AS (SELECT customer_id, COALESCE(channel, 'direct') AS channel FROM customers)\nSELECT ch.channel, ROUND(AVG(COALESCE(cn.net_ltv, 0)), 2) AS avg_ltv\nFROM chan_clean ch\nLEFT JOIN cust_net cn ON cn.customer_id = ch.customer_id\nGROUP BY ch.channel\nORDER BY avg_ltv DESC;",
      `channel     | avg_ltv
------------+--------
organic     |  861.25
referral    |     739
paid_search |     410
direct      |       0`,
      ["Wait: remember 120 Hana Sato (organic, 0 spend) and 121 Lucas Meyer (direct, 0 spend) + 112 Ethan (direct, 0 net)!"],
      "WITH cust_gross AS (\n  SELECT customer_id, SUM(order_total) AS gross FROM orders GROUP BY customer_id\n),\ncust_ref AS (\n  SELECT o.customer_id, SUM(r.refund_amount) AS refunds\n  FROM orders o INNER JOIN returns r ON r.order_id = o.order_id\n  GROUP BY o.customer_id\n),\ncust_net AS (\n  SELECT g.customer_id, g.gross - COALESCE(r.refunds, 0) AS net_ltv\n  FROM cust_gross g LEFT JOIN cust_ref r ON r.customer_id = g.customer_id\n),\nchan_clean AS (\n  SELECT customer_id, COALESCE(channel, 'direct') AS channel FROM customers\n)\nSELECT ch.channel, ROUND(AVG(COALESCE(cn.net_ltv, 0)), 2) AS avg_ltv\nFROM chan_clean ch\nLEFT JOIN cust_net cn ON cn.customer_id = ch.customer_id\nGROUP BY ch.channel\nORDER BY avg_ltv DESC;",
      "Joining customer LTV back onto all 10 customers via LEFT JOIN reflects zero-revenue buyers fairly per channel.",
    ),
    ex(
      "m08-l2-ex5",
      "build",
      "Return rate percentage per product",
      "Chain item sales count and return count by product_id to show product_name, sold_units, returned_units, and return_pct for products with returns > 0.",
      "WITH sold AS (SELECT product_id, SUM(quantity) AS sold_units FROM order_items GROUP BY product_id),\n     ret AS (SELECT product_id, COUNT(*) AS ret_units FROM returns GROUP BY product_id)\nSELECT p.product_name, s.sold_units, r.ret_units,\n       ROUND(___, 1) AS return_pct\nFROM products p\nINNER JOIN sold s ON s.product_id = p.product_id\nINNER JOIN ret r ON r.product_id = p.product_id\nORDER BY return_pct DESC;",
      `product_name            | sold_units | ret_units | return_pct
------------------------+------------+-----------+-----------
Noise-Cancel Headphones |          4 |         2 |         50
Mechanical Keyboard     |          2 |         1 |         50`,
      ["Compute 100.0 * r.ret_units / NULLIF(s.sold_units, 0)."],
      "WITH sold AS (SELECT product_id, SUM(quantity) AS sold_units FROM order_items GROUP BY product_id),\n     ret AS (SELECT product_id, COUNT(*) AS ret_units FROM returns GROUP BY product_id)\nSELECT p.product_name, s.sold_units, r.ret_units,\n       ROUND(100.0 * r.ret_units / NULLIF(s.sold_units, 0), 1) AS return_pct\nFROM products p\nINNER JOIN sold s ON s.product_id = p.product_id\nINNER JOIN ret r ON r.product_id = p.product_id\nORDER BY return_pct DESC;",
      "Chaining pre-aggregated sold and returned counts avoids multiplying order lines cleanly.",
    ),
    ex(
      "m08-l2-ex6",
      "challenge",
      "Order-level gross vs net reconciliation",
      "List every ShopNova order that had a refund (join orders -> pre-aggregated item sum -> pre-aggregated return sum), sorted by order_id.",
      "WITH item_tot AS (SELECT order_id, SUM(line_total) AS items_gross FROM order_items GROUP BY order_id),\n     ret_tot AS (SELECT order_id, SUM(refund_amount) AS refunds FROM returns GROUP BY order_id)\nSELECT o.order_id, o.status, i.items_gross, r.refunds,\n       ___ AS net_order_total\nFROM orders o\nINNER JOIN ret_tot r ON r.order_id = o.order_id\nLEFT JOIN item_tot i ON i.order_id = o.order_id\nORDER BY o.order_id;",
      `order_id | status    | items_gross | refunds | net_order_total
---------+-----------+-------------+---------+----------------
    5009 | cancelled |         149 |     149 |               0
    5014 | shipped   |         799 |     249 |             550
    5015 | refunded  |         249 |     249 |               0`,
      ["Subtract r.refunds from COALESCE(i.items_gross, 0)."],
      "WITH item_tot AS (SELECT order_id, SUM(line_total) AS items_gross FROM order_items GROUP BY order_id),\n     ret_tot AS (SELECT order_id, SUM(refund_amount) AS refunds FROM returns GROUP BY order_id)\nSELECT o.order_id, o.status, i.items_gross, r.refunds,\n       COALESCE(i.items_gross, 0) - r.refunds AS net_order_total\nFROM orders o\nINNER JOIN ret_tot r ON r.order_id = o.order_id\nLEFT JOIN item_tot i ON i.order_id = o.order_id\nORDER BY o.order_id;",
      "Notice order 5014 retains 550 net revenue because only one of its three items (Headphones, 249) was returned!",
    ),
  ],
  takeaways: [
    "Pre-aggregate each child fact table in its own CTE at the matching parent grain before joining.",
    "Always coalesce NULL right-hand CTE aggregates before performing subtraction.",
  ],
  references: [
    {
      title: "dbt Best Practices: Staging & Intermediate CTE Modularity",
      author: "dbt Labs Documentation",
      url: "https://docs.getdbt.com/best-practices/how-we-style/2-how-we-style-our-sql",
      note: "Chaining single-purpose CTEs cleanly.",
    },
    {
      title: "PostgreSQL WITH Query Optimization",
      author: "PostgreSQL Global Development Group",
      url: "https://www.postgresql.org/docs/16/queries-with.html",
      note: "Chained CTE pipelines and planner behaviour.",
    },
  ],
  next: {
    id: "m08-refactoring-nested",
    connection: "Refactor tangled nested subqueries into flat CTE pipelines and prove equivalence with EXCEPT.",
  },
});
