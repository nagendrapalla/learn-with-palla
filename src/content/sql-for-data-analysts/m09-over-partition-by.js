import { lesson, part, p, sql, table, under, warn, h3, ex } from "./_kit.js";

export default lesson({
  id: "m09-over-partition-by",
  number: 29,
  module: 8,
  title: "OVER (PARTITION BY ...) and share of total",
  subtitle: "Computing slice shares and benchmarks alongside individual rows without collapsing detail.",
  minutes: 15,
  introduction:
    "Stakeholders love seeing an item's dollar price AND its percentage contribution to category value side by side. OVER () turns any aggregate function (SUM, AVG, COUNT) into a window function so every detail row survives intact.",
  objectives: [
    "Attach whole-table totals (OVER ()) and partitioned subtotals (OVER (PARTITION BY ...)) onto row detail",
    "Avoid putting window expressions inside WHERE or GROUP BY directly",
    "Verify that partition shares across each slice reconcile strictly to 100%",
  ],
  parts: [
    part("over-partition", "Partitioned windows", "1. Grouping rows without collapsing them", [
      p(
        "Compare GROUP BY vs OVER (PARTITION BY category): GROUP BY shrinks 12 products into 3 rows, whereas SUM(list_price) OVER (PARTITION BY category) keeps all 12 rows while repeating each category total onto matching items:",
      ),
      table(
        ["Row count output", "Behaviour", "Where allowed"],
        ["OVER ()", "Same rows as FROM/WHERE", "Evaluates over the entire filtered result set", "SELECT and ORDER BY only"],
        ["OVER (PARTITION BY cat)", "Same rows as FROM/WHERE", "Restarts computation independently per partition value", "SELECT and ORDER BY only"],
      ),
      sql(
        `SELECT product_name,
       category,
       list_price,
       SUM(list_price) OVER (PARTITION BY category) AS cat_price_sum,
       ROUND(100.0 * list_price / SUM(list_price) OVER (PARTITION BY category), 1) AS cat_pct
FROM products
WHERE category IN ('Home', 'Office')
ORDER BY category, list_price DESC;`,
        {
          output: `product_name            | category | list_price | cat_price_sum | cat_pct
------------------------+----------+------------+---------------+--------
Ergonomic Desk Chair    | Home     |        380 |           750 |    50.7
Standing Desk Converter | Home     |        220 |           750 |    29.3
LED Task Lamp           | Home     |         75 |           750 |      10
Bamboo Monitor Stand    | Home     |         75 |           750 |      10
Desk Mat XL             | Office   |         32 |            74 |    43.2
Hardcover Notebook Set  | Office   |         24 |            74 |    32.4
Archival Pen Pack       | Office   |         18 |            74 |    24.3`,
        },
      ),
      under("Where window functions sit in SQL execution order", [
        p(
          "SQL evaluates WHERE -> GROUP BY -> HAVING -> WINDOW functions (OVER ...) -> SELECT -> ORDER BY! That explains TWO vital rules: (1) you CAN put GROUP BY aggregates inside OVER (such as SUM(SUM(line_total)) OVER ()), and (2) you CANNOT filter a window result in WHERE without first computing it inside a CTE!",
        ),
      ]),
    ]),
  ],
  mistakes: [
    h3("Common mistakes at this stage"),
    warn(
      "Putting a window function inside WHERE",
      "PostgreSQL, MySQL, and Oracle reject WHERE SUM(order_total) OVER (...) > 1000 cleanly at parse time—always move window computation into a WITH CTE first.",
    ),
    warn(
      "Forgetting 100.0 * before dividing list_price / SUM(...)",
      "On integer prices in PostgreSQL, list_price / SUM(list_price) truncates every fraction < 1 to 0 unless promoted with 1.0 * or 100.0 * first!",
    ),
  ],
  exercises: [
    ex(
      "m09-l1-ex1",
      "predict",
      "Empty OVER() window",
      "What does SUM(order_total) OVER () return on every row of ShopNova's orders table (even for tiny order 5012 for 48)?",
      "SELECT order_id, order_total, SUM(order_total) OVER () AS grand_total\nFROM orders\nORDER BY order_id\nLIMIT 4;",
      `order_id | order_total | grand_total
---------+-------------+------------
    5001 |        1299 |        6390
    5002 |         249 |        6390
    5003 |         380 |        6390
    5004 |         499 |        6390`,
      ["An empty OVER () places the entire filtered query result into one partition (6,390)."],
      "SELECT order_id, order_total, SUM(order_total) OVER () AS grand_total\nFROM orders\nORDER BY order_id\nLIMIT 4;",
      "OVER () makes the whole table one window, attaching the grand total 6,390 beside every single order.",
    ),
    ex(
      "m09-l1-ex2",
      "fix",
      "Wrap window filter inside a CTE",
      "Filtering SUM(order_total) OVER (PARTITION BY customer_id) > 1000 directly inside WHERE fails. Move the window calculation into a CTE and filter in the outer query.",
      "SELECT order_id, customer_id, order_total\nFROM orders\nWHERE SUM(order_total) OVER (PARTITION BY customer_id) > 1000;",
      `customer_id | total_orders | cust_total
------------+--------------+-----------
        101 |            3 |       2178
        118 |            3 |       1047`,
      ["Compute cust_total via OVER (PARTITION BY customer_id) inside WITH w AS (...) first.", "Wait—to return distinct high-spend buyers or orders cleanly, return distinct customer_id summary or orders sorted!"],
      "WITH w AS (\n  SELECT customer_id,\n         COUNT(*) OVER (PARTITION BY customer_id) AS total_orders,\n         SUM(order_total) OVER (PARTITION BY customer_id) AS cust_total\n  FROM orders\n)\nSELECT DISTINCT customer_id, total_orders, cust_total\nFROM w\nWHERE cust_total > 1000\nORDER BY cust_total DESC;",
      "Putting the window function inside a WITH CTE lets the outer query filter WHERE cust_total > 1000 cleanly.",
    ),
    ex(
      "m09-l1-ex3",
      "complete",
      "Share of category value",
      "Complete the partitioned window denominator so each Home product shows its percentage share of Home list_price, rounded to 1 decimal.",
      "SELECT product_name, list_price,\n       ROUND(100.0 * list_price / SUM(list_price) OVER (___), 1) AS pct_of_home\nFROM products\nWHERE category = 'Home'\nORDER BY list_price DESC, product_id ASC;",
      `product_name            | list_price | pct_of_home
------------------------+------------+------------
Ergonomic Desk Chair    |        380 |        50.7
Standing Desk Converter |        220 |        29.3
LED Task Lamp           |         75 |          10
Bamboo Monitor Stand    |         75 |          10`,
      ["Partition by category inside OVER (PARTITION BY category)."],
      "SELECT product_name, list_price,\n       ROUND(100.0 * list_price / SUM(list_price) OVER (PARTITION BY category), 1) AS pct_of_home\nFROM products\nWHERE category = 'Home'\nORDER BY list_price DESC, product_id ASC;",
      "50.7 + 29.3 + 10.0 + 10.0 = 100.0% cleanly across Home products.",
    ),
    ex(
      "m09-l1-ex4",
      "build",
      "Attach customer order count to every order",
      "Return order_id, customer_id, order_total, and total_orders for orders 5001–5006 using COUNT(*) OVER (PARTITION BY customer_id)—careful: apply window over ALL orders (filter order_id in an outer CTE or query!).",
      "WITH win AS (\n  SELECT order_id, customer_id, order_total,\n         ___ AS total_orders\n  FROM orders\n)\nSELECT order_id, customer_id, order_total, total_orders\nFROM win\nWHERE order_id <= 5006\nORDER BY order_id;",
      `order_id | customer_id | order_total | total_orders
---------+-------------+-------------+-------------
    5001 |         101 |        1299 |            3
    5002 |         102 |         249 |            2
    5003 |         104 |         380 |            5
    5004 |         101 |         499 |            3
    5005 |         104 |         149 |            5
    5006 |         104 |          75 |            5`,
      ["Use COUNT(*) OVER (PARTITION BY customer_id) inside win so order_id <= 5006 does NOT truncate Maya Lin's full 5-order total!"],
      "WITH win AS (\n  SELECT order_id, customer_id, order_total,\n         COUNT(*) OVER (PARTITION BY customer_id) AS total_orders\n  FROM orders\n)\nSELECT order_id, customer_id, order_total, total_orders\nFROM win\nWHERE order_id <= 5006\nORDER BY order_id;",
      "Notice placing WHERE order_id <= 5006 AFTER the window CTE preserves customer 104's true count of 5 orders.",
    ),
    ex(
      "m09-l1-ex5",
      "build",
      "Price difference from category average",
      "Show product_name, category, list_price, and diff_from_cat_avg (`list_price - AVG(list_price) OVER (PARTITION BY category)` rounded to 2 decimals) for Office products.",
      "SELECT product_name, category, list_price,\n       ___ AS diff_from_cat_avg\nFROM products\nWHERE category = 'Office'\nORDER BY list_price DESC;",
      `product_name           | category | list_price | diff_from_cat_avg
-----------------------+----------+------------+------------------
Desk Mat XL            | Office   |         32 |              7.33
Hardcover Notebook Set | Office   |         24 |             -0.67
Archival Pen Pack      | Office   |         18 |             -6.67`,
      ["Compute ROUND(list_price - AVG(list_price) OVER (PARTITION BY category), 2)."],
      "SELECT product_name, category, list_price,\n       ROUND(list_price - AVG(list_price) OVER (PARTITION BY category), 2) AS diff_from_cat_avg\nFROM products\nWHERE category = 'Office'\nORDER BY list_price DESC;",
      "Residuals around the category mean (24.67) cleanly sum to 0 (+7.33 - 0.67 - 6.67 = 0).",
    ),
    ex(
      "m09-l1-ex6",
      "challenge",
      "Verify customer order shares sum to 100%",
      "Compute each order's share of its customer's spend (`100.0 * order_total / SUM(order_total) OVER (PARTITION BY customer_id)`), then check that summing shares per buyer equals 100% for every active customer!",
      "WITH shares AS (\n  SELECT customer_id,\n         ___ AS cust_share\n  FROM orders\n)\nSELECT customer_id, ROUND(SUM(cust_share), 2) AS sum_check\nFROM shares\nGROUP BY customer_id\nORDER BY customer_id;",
      `customer_id | sum_check
------------+----------
        101 |       100
        102 |       100
        104 |       100
        105 |       100
        108 |       100
        112 |       100
        115 |       100
        118 |       100`,
      ["Define 100.0 * order_total / NULLIF(SUM(order_total) OVER (PARTITION BY customer_id), 0) inside shares."],
      "WITH shares AS (\n  SELECT customer_id,\n         100.0 * order_total / NULLIF(SUM(order_total) OVER (PARTITION BY customer_id), 0) AS cust_share\n  FROM orders\n)\nSELECT customer_id, ROUND(SUM(cust_share), 2) AS sum_check\nFROM shares\nGROUP BY customer_id\nORDER BY customer_id;",
      "Aggregating window shares back to customer grain confirms 100.00% reconciliation across all 8 buyers.",
    ),
  ],
  takeaways: [
    "OVER () covers the whole result set; OVER (PARTITION BY col) slices the window per group without reducing row count.",
    "Always wrap window calculations inside a WITH CTE if you need WHERE filtering on the result.",
  ],
  references: [
    {
      title: "PostgreSQL Window Functions Tutorial",
      author: "PostgreSQL Global Development Group",
      url: "https://www.postgresql.org/docs/16/tutorial-window.html",
      note: "Partitioning, OVER clauses, and execution semantics.",
    },
    {
      title: "MySQL 8.0 Window Function Concepts and Syntax",
      author: "Oracle Corporation",
      url: "https://dev.mysql.com/doc/refman/8.0/en/window-functions-usage.html",
      note: "PARTITION BY and ORDER BY inside OVER.",
    },
  ],
  next: {
    id: "m09-row-number-dedupe",
    connection: "Deduplicate dirty event logs and pull each customer's exact latest order using ROW_NUMBER().",
  },
});
