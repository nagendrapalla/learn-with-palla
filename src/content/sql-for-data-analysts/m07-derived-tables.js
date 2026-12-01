import { lesson, part, p, sql, warn, under, h3, ex } from "./_kit.js";

export default lesson({
  id: "m07-derived-tables",
  number: 23,
  module: 6,
  title: "Derived tables in FROM",
  subtitle: "Wrapping subqueries inside FROM to compute aggregates of aggregates and frequency distributions.",
  minutes: 15,
  introduction:
    "SQL forbids nested aggregates like AVG(SUM(order_total)) in a single SELECT. To compute 'average lifetime spend per customer' or bucket buyers into 1, 2, or 3+ order cohorts, wrap the inner GROUP BY inside a derived table in FROM.",
  objectives: [
    "Perform two-stage aggregations cleanly via FROM (SELECT ... GROUP BY ...) t",
    "Reconcile distribution totals back to distinct entity counts",
    "Name derived table aliases cleanly without AS for Oracle compatibility",
  ],
  parts: [
    part("derived-from", "Two-stage aggregations", "1. Aggregating aggregates with derived tables", [
      p(
        "The inner query collapses orders down to one row per customer_id. The outer query treats that temporary output as an ordinary table named t, letting you compute AVG, MAX, or a histogram over customer counts:",
      ),
      sql(
        `SELECT CASE
         WHEN orders_placed = 1 THEN '1 order'
         WHEN orders_placed = 2 THEN '2 orders'
         ELSE '3+ orders'
       END AS frequency_bucket,
       COUNT(*) AS buyers,
       SUM(orders_placed) AS total_orders
FROM (
  SELECT customer_id, COUNT(*) AS orders_placed
  FROM orders
  GROUP BY customer_id
) t
GROUP BY CASE
           WHEN orders_placed = 1 THEN '1 order'
           WHEN orders_placed = 2 THEN '2 orders'
           ELSE '3+ orders'
         END
ORDER BY frequency_bucket;`,
        {
          output: `frequency_bucket | buyers | total_orders
-----------------+--------+-------------
1 order          |      3 |            3
2 orders         |      2 |            4
3+ orders        |      3 |           11`,
        },
      ),
      under("Notice the reconciliation proof right in the output", [
        p(
          "Sum buyers across the buckets: 3 + 2 + 3 = 8 active buyers! Sum total_orders across buckets: 3 + 4 + 11 = 18 total orders! Two-stage checks verify zero rows were dropped or invented.",
        ),
      ]),
    ]),
  ],
  mistakes: [
    h3("Common mistakes at this stage"),
    warn(
      "Putting AS before a derived table alias",
      "PostgreSQL and MySQL allow FROM (...) AS t (and REQUIRE an alias on every derived table), whereas Oracle rejects AS before table aliases and throws ORA-00933! Write ) t without AS everywhere.",
    ),
    warn(
      "Omitting an alias in PostgreSQL / MySQL",
      "Unlike Oracle and SQLite, PostgreSQL and MySQL throw a syntax error if FROM (SELECT ...) lacks a trailing alias letter like t.",
    ),
  ],
  exercises: [
    ex(
      "m07-l3-ex1",
      "predict",
      "Reconciling histogram buckets",
      "If 3 buyers ordered once, 2 buyers ordered twice, and 3 buyers ordered 3+ times, what must SUM(buyers) across all frequency buckets equal on ShopNova?",
      "SELECT SUM(buyers) AS total_active_buyers\nFROM (\n  SELECT COUNT(*) AS buyers\n  FROM (\n    SELECT customer_id, COUNT(*) AS orders_placed\n    FROM orders\n    GROUP BY customer_id\n  ) c\n  GROUP BY orders_placed\n) h;",
      `total_active_buyers
-------------------
                  8`,
      ["Count distinct customer_id values present in orders (101, 102, 104, 105, 108, 112, 115, 118)."],
      "SELECT SUM(buyers) AS total_active_buyers\nFROM (\n  SELECT COUNT(*) AS buyers\n  FROM (\n    SELECT customer_id, COUNT(*) AS orders_placed\n    FROM orders\n    GROUP BY customer_id\n  ) c\n  GROUP BY orders_placed\n) h;",
      "The histogram covers every buyer who placed at least one order: 3 + 2 + 3 = 8 active buyers.",
    ),
    ex(
      "m07-l3-ex2",
      "fix",
      "Add mandatory derived table alias",
      "PostgreSQL and MySQL reject derived tables without an alias. Fix this query cleanly in all dialects (remembering no AS before t for Oracle).",
      "SELECT ROUND(AVG(orders_placed), 2) AS avg_orders_per_buyer\nFROM (\n  SELECT customer_id, COUNT(*) AS orders_placed\n  FROM orders\n  GROUP BY customer_id\n);",
      `avg_orders_per_buyer
--------------------
                2.25`,
      ["Add a trailing table alias like t right after the closing parenthesis."],
      "SELECT ROUND(AVG(orders_placed), 2) AS avg_orders_per_buyer\nFROM (\n  SELECT customer_id, COUNT(*) AS orders_placed\n  FROM orders\n  GROUP BY customer_id\n) t;",
      "Adding ) t satisfies PostgreSQL and MySQL while remaining valid in Oracle (which forbids ) AS t).",
    ),
    ex(
      "m07-l3-ex3",
      "complete",
      "Average customer lifetime spend",
      "Complete the outer query over the customer spend derived table to compute average spend per active customer rounded to 2 decimal places.",
      "SELECT ___(AVG(total_spent), 2) AS avg_ltv\nFROM (\n  SELECT customer_id, SUM(order_total) AS total_spent\n  FROM orders\n  GROUP BY customer_id\n) t;",
      `avg_ltv
-------
 798.75`,
      ["Wrap AVG(total_spent) in ROUND(..., 2)."],
      "SELECT ROUND(AVG(total_spent), 2) AS avg_ltv\nFROM (\n  SELECT customer_id, SUM(order_total) AS total_spent\n  FROM orders\n  GROUP BY customer_id\n) t;",
      "Total gross revenue (6,390) across 8 active buyers averages 798.75 per customer.",
    ),
    ex(
      "m07-l3-ex4",
      "build",
      "Peak daily orders in daily_orders",
      "Compute peak_date count MAX(daily_cnt) across ShopNova order_dates using a derived table in FROM.",
      "SELECT MAX(daily_cnt) AS peak_daily_orders\nFROM (___) t;",
      `peak_daily_orders
-----------------
                1`,
      ["Inner query groups orders by order_date and counts COUNT(*) AS daily_cnt."],
      "SELECT MAX(daily_cnt) AS peak_daily_orders\nFROM (\n  SELECT order_date, COUNT(*) AS daily_cnt\n  FROM orders\n  GROUP BY order_date\n) t;",
      "Every ShopNova order in our sample landed on a distinct date, giving max 1 order/day (now check daily_orders for larger warehouse totals).",
    ),
    ex(
      "m07-l3-ex5",
      "build",
      "Bucket customers into 1, 2, and 3+ orders",
      "Build a derived-table query grouping buyers into '1', '2', and '3+' order buckets sorted by bucket.",
      "SELECT CASE\n         WHEN orders_placed = 1 THEN '1'\n         WHEN orders_placed = 2 THEN '2'\n         ELSE '3+'\n       END AS bucket,\n       COUNT(*) AS customers\nFROM (___) t\nGROUP BY ___\nORDER BY bucket;",
      `bucket | customers
-------+----------
1      |         3
2      |         2
3+     |         3`,
      ["Inner query calculates SELECT customer_id, COUNT(*) AS orders_placed FROM orders GROUP BY customer_id.", "Repeat the CASE expression inside GROUP BY."],
      "SELECT CASE\n         WHEN orders_placed = 1 THEN '1'\n         WHEN orders_placed = 2 THEN '2'\n         ELSE '3+'\n       END AS bucket,\n       COUNT(*) AS customers\nFROM (\n  SELECT customer_id, COUNT(*) AS orders_placed\n  FROM orders\n  GROUP BY customer_id\n) t\nGROUP BY CASE\n           WHEN orders_placed = 1 THEN '1'\n           WHEN orders_placed = 2 THEN '2'\n           ELSE '3+'\n         END\nORDER BY bucket;",
      "Three buyers ordered once (108, 112, 115), two ordered twice (102, 105), and three ordered 3+ times (101, 104, 118).",
    ),
    ex(
      "m07-l3-ex6",
      "challenge",
      "Fix Oracle derived-table AS error",
      "This query runs in PostgreSQL and MySQL but fails with ORA-00933 in Oracle because of AS before t. Fix it and return the top 2 big-spender states.",
      "SELECT state_clean, SUM(cust_spend) AS total_spend\nFROM (\n  SELECT UPPER(TRIM(c.state)) AS state_clean,\n         SUM(o.order_total) AS cust_spend\n  FROM customers c\n  INNER JOIN orders o ON o.customer_id = c.customer_id\n  GROUP BY UPPER(TRIM(c.state)), c.customer_id\n) AS t\nGROUP BY state_clean\nORDER BY total_spend DESC\nFETCH FIRST 2 ROWS ONLY;",
      `state_clean | total_spend
------------+------------
CA          |        2314
TX          |        2178`,
      ["Sort descending so CA (2314) sits above TX (2178).", "Delete AS before t so ) t works in all three dialects."],
      "SELECT state_clean, SUM(cust_spend) AS total_spend\nFROM (\n  SELECT UPPER(TRIM(c.state)) AS state_clean,\n         SUM(o.order_total) AS cust_spend\n  FROM customers c\n  INNER JOIN orders o ON o.customer_id = c.customer_id\n  GROUP BY UPPER(TRIM(c.state)), c.customer_id\n) t\nGROUP BY state_clean\nORDER BY total_spend DESC\nFETCH FIRST 2 ROWS ONLY;",
      "Dropping AS before t makes derived tables cleanly portable across PostgreSQL, MySQL, and Oracle.",
    ),
  ],
  takeaways: [
    "Wrap inner GROUP BY queries in FROM (...) t whenever you need an aggregate of an aggregate.",
    "Always omit AS on derived table aliases () t) so Oracle never fails.",
  ],
  references: [
    {
      title: "PostgreSQL Subqueries in FROM",
      author: "PostgreSQL Global Development Group",
      url: "https://www.postgresql.org/docs/16/queries-table-expressions.html#QUERIES-SUBQUERIES",
      note: "Derived tables and mandatory alias rules.",
    },
    {
      title: "MySQL 8.0 Derived Tables Optimization",
      author: "Oracle Corporation",
      url: "https://dev.mysql.com/doc/refman/8.0/en/derived-tables.html",
      note: "Materialisation vs derived table merging.",
    },
  ],
  next: {
    id: "m07-set-operations",
    connection: "Stack, intersect, and diff complete result sets using UNION ALL, INTERSECT, and EXCEPT/MINUS.",
  },
});
