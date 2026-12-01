import { lesson, part, p, sql, table, under, warn, h3, ex } from "./_kit.js";

export default lesson({
  id: "m03-count-sum-avg",
  number: 9,
  module: 3,
  title: "COUNT, SUM, AVG, and NULLs",
  subtitle: "How aggregate functions treat NULLs, counting unique entities, and avoiding misleading averages.",
  minutes: 15,
  introduction:
    "Analysts write headline KPIs every morning—total orders, active buyers, net revenue, and average order value. A single misunderstanding of COUNT(*) versus COUNT(col) or AVG over NULLs quietly skews every executive slide.",
  objectives: [
    "Distinguish COUNT(*), COUNT(column), and COUNT(DISTINCT column)",
    "Verify how SUM, AVG, MIN, and MAX silently ignore NULL values",
    "Choose consciously between skipping NULL/invalid rows vs filling zeros in AVG",
  ],
  parts: [
    part("count-variants", "COUNT variants & NULLs", "1. COUNT(*), COUNT(col), and COUNT(DISTINCT col)", [
      p(
        "Every aggregate function except COUNT(*) ignores NULLs before computing its result. Compare all three COUNT forms on ShopNova's orders table (18 total rows, 8 distinct customers, only 7 orders with a non-NULL discount_code string):",
      ),
      table(
        ["What it counts", "Ignores NULLs?"],
        ["COUNT(*)", "Total matching rows in the table/group", "No (counts all rows)"],
        ["COUNT(discount_code)", "Rows where discount_code IS NOT NULL", "Yes"],
        ["COUNT(DISTINCT customer_id)", "Unique non-NULL buyer IDs", "Yes"],
      ),
      sql(
        `SELECT COUNT(*) AS total_orders,
       COUNT(discount_code) AS non_null_codes,
       COUNT(DISTINCT customer_id) AS unique_buyers,
       SUM(order_total) AS gross_revenue,
       ROUND(AVG(order_total), 2) AS avg_order_value
FROM orders;`,
        {
          output: `total_orders | non_null_codes | unique_buyers | gross_revenue | avg_order_value
-------------+----------------+---------------+---------------+----------------
          18 |              7 |             8 |          6390 |             355`,
        },
      ),
      under("Why SUM(a) / COUNT(*) can differ from AVG(a)", [
        p(
          "If a column has NULLs in 4 out of 10 rows, AVG(col) divides SUM(col) by 6 (the non-NULL rows), whereas SUM(col) / COUNT(*) divides by all 10 rows! Neither is universally right—if NULL means 'zero discount applied', wrap inside COALESCE(col, 0) or CASE before calling AVG.",
        ),
      ]),
    ]),
  ],
  mistakes: [
    h3("Common mistakes at this stage"),
    warn(
      "Using COUNT(customer_id) to count unique buyers",
      "Without DISTINCT, COUNT(customer_id) simply counts non-NULL order rows (18), not distinct customers (7)!",
    ),
    warn(
      "Comparing AVG across sparse columns without checking denominator",
      "If 90% of rows are NULL and only 10% received a 5-dollar credit, AVG(credit) reports 5.00—not the 0.50 fleet-wide average!",
    ),
    warn(
      "COUNT(*) returning 0 on empty sets while SUM/AVG return NULL",
      "If a WHERE filter matches zero rows, COUNT(*) returns 0, whereas SUM(order_total), AVG(order_total), MIN, and MAX return NULL.",
    ),
  ],
  exercises: [
    ex(
      "m03-l1-ex1",
      "predict",
      "COUNT(*) vs COUNT(col)",
      "In ShopNova customers (10 total rows), Ethan Cole (112) and Lucas Meyer (121) have NULL channel. What do COUNT(*) and COUNT(channel) return?",
      "SELECT COUNT(*) AS total_rows, COUNT(channel) AS known_channel_rows\nFROM customers;",
      `total_rows | known_channel_rows
-----------+-------------------
        10 |                  8`,
      ["COUNT(*) counts every row including NULLs.", "COUNT(channel) skips rows 112 and 121."],
      "SELECT COUNT(*) AS total_rows, COUNT(channel) AS known_channel_rows\nFROM customers;",
      "COUNT(*) returns 10 while COUNT(channel) skips the two NULL channel rows and returns 8.",
    ),
    ex(
      "m03-l1-ex2",
      "fix",
      "Count unique customers in orders",
      "This query claims to report unique_customers but returns 18 (one per order). Fix it to return distinct buyers.",
      "SELECT COUNT(customer_id) AS unique_customers\nFROM orders;",
      `unique_customers
----------------
               8`,
      ["Add DISTINCT inside COUNT(...)."],
      "SELECT COUNT(DISTINCT customer_id) AS unique_customers\nFROM orders;",
      "COUNT(DISTINCT customer_id) deduplicates repeating customer IDs, revealing 8 buyers across 18 orders.",
    ),
    ex(
      "m03-l1-ex3",
      "complete",
      "Total orders and revenue",
      "Complete the headline summary to return total order count and total revenue across orders.",
      "SELECT COUNT(*) AS orders, ___(order_total) AS revenue\nFROM orders;",
      `orders | revenue
-------+--------
    18 |    6390`,
      ["Use SUM(order_total)."],
      "SELECT COUNT(*) AS orders, SUM(order_total) AS revenue\nFROM orders;",
      "Across all 18 rows in orders, total gross order_total equals 6,390.",
    ),
    ex(
      "m03-l1-ex4",
      "build",
      "Min and max list price",
      "Write a query returning min_price and max_price across the products catalogue.",
      "SELECT ___\nFROM products;",
      `min_price | max_price
----------+----------
       18 |      1299`,
      ["Use MIN(list_price) and MAX(list_price)."],
      "SELECT MIN(list_price) AS min_price, MAX(list_price) AS max_price\nFROM products;",
      "Products span from Archival Pen Pack (18) up to Pro Laptop 14 (1299).",
    ),
    ex(
      "m03-l1-ex5",
      "build",
      "Average treating cancelled and refunded as zero",
      "Compute realized_aov on orders, treating orders whose status is 'cancelled' or 'refunded' as 0 inside AVG and rounding to 2 decimal places.",
      "SELECT ROUND(AVG(___), 2) AS realized_aov\nFROM orders;",
      `realized_aov
------------
      332.89`,
      ["Use CASE WHEN status IN ('cancelled', 'refunded') THEN 0 ELSE order_total END inside AVG(...)."],
      "SELECT ROUND(AVG(CASE WHEN status IN ('cancelled', 'refunded') THEN 0 ELSE order_total END), 2) AS realized_aov\nFROM orders;",
      "Replacing cancelled/refunded totals with 0 before averaging keeps the full 18-order denominator (5992 / 18 = 332.89).",
    ),
    ex(
      "m03-l1-ex6",
      "challenge",
      "Reconcile AOV manually",
      "Compute AOV directly via SUM(order_total) / NULLIF(COUNT(*), 0), multiplied by 1.0 first so PostgreSQL preserves decimals, rounded to 2 decimal places.",
      "SELECT ___\nFROM orders;",
      `aov
---
355`,
      ["Put 1.0 * SUM(order_total) before / NULLIF(COUNT(*), 0).", "Wrap in ROUND(..., 2) AS aov."],
      "SELECT ROUND(1.0 * SUM(order_total) / NULLIF(COUNT(*), 0), 2) AS aov\nFROM orders;",
      "Reconciling SUM / COUNT(*) = 6390 / 18 = 355 matches AVG(order_total) when order_total has no NULLs.",
    ),
  ],
  takeaways: [
    "COUNT(*) counts rows; COUNT(col) skips NULLs; COUNT(DISTINCT col) counts unique values.",
    "Always verify whether an average should ignore missing entries or treat them as zero via CASE/COALESCE.",
  ],
  references: [
    {
      title: "PostgreSQL Aggregate Functions",
      author: "PostgreSQL Global Development Group",
      url: "https://www.postgresql.org/docs/16/functions-aggregate.html",
      note: "Behaviour of COUNT, SUM, AVG, MIN, and MAX with NULL inputs.",
    },
    {
      title: "MySQL 8.0 Aggregate Function Descriptions",
      author: "Oracle Corporation",
      url: "https://dev.mysql.com/doc/refman/8.0/en/aggregate-functions.html",
      note: "COUNT(DISTINCT) and empty-set return rules.",
    },
  ],
  next: {
    id: "m03-group-by-having",
    connection: "Break headline metrics down by customer, state, or category using GROUP BY and filter buckets with HAVING.",
  },
});
