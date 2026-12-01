import { lesson, part, p, sql, table, under, warn, h3, ex } from "./_kit.js";

export default lesson({
  id: "m07-scalar-and-in-subqueries",
  number: 21,
  module: 6,
  title: "Scalar and IN subqueries",
  subtitle: "Filtering dynamically against overall averages, max prices, and matching key lists.",
  minutes: 15,
  introduction:
    "Hard-coding an average order value like 355 in WHERE goes stale tomorrow. Subqueries inside SELECT or WHERE compute the live benchmark inside the same query so ShopNova reports never drift.",
  objectives: [
    "Benchmark individual rows against a table summary via scalar subqueries (at most 1 column, 1 row)",
    "Guard equality (=) predicates against multi-row cardinality errors when ties exist",
    "Filter membership against dynamically computed ID lists with IN subqueries",
  ],
  parts: [
    part("scalar-in", "Scalar vs IN", "1. Scalar benchmarks and IN membership lists", [
      p(
        "A scalar subquery returns at most one value (1 row, 1 column) and can appear in WHERE or SELECT. Notice ShopNova orders average 355—so WHERE order_total > (SELECT AVG(order_total) FROM orders) dynamically finds every above-average order without hard-coding 355:",
      ),
      table(
        ["Subquery return size", "Safe operators"],
        ["Scalar subquery", "0 or 1 row, 1 column", "=, <>, <, <=, >, >=, SELECT arithmetic"],
        ["Column list subquery", "0..N rows, 1 column", "IN, NOT EXISTS (avoid NOT IN if nullable!)"],
      ),
      sql(
        `SELECT order_id,
       order_total,
       ROUND(order_total - (SELECT AVG(order_total) FROM orders), 2) AS vs_aov
FROM orders
WHERE order_total > (SELECT AVG(order_total) FROM orders)
ORDER BY order_total DESC;`,
        {
          output: `order_id | order_total | vs_aov
---------+-------------+-------
    5001 |        1299 |    944
    5014 |         799 |    444
    5008 |         648 |    293
    5010 |         523 |    168
    5004 |         499 |    144
    5003 |         380 |     25
    5013 |         380 |     25`,
        },
      ),
      under("When scalar subqueries return 0 rows vs 2 rows", [
        p(
          "If a non-correlated scalar subquery matches zero rows, SQL treats the result as NULL gracefully. If it returns TWO or more rows (for instance, ORDER BY list_price DESC without LIMIT when looking up tied category prices), PostgreSQL, MySQL, and Oracle all abort the query with a cardinality violation error!",
        ),
      ]),
    ]),
  ],
  mistakes: [
    h3("Common mistakes at this stage"),
    warn(
      "Using = with a subquery that could tie",
      "If two products share the maximum or minimum list_price in a category (like LED Task Lamp and Bamboo Monitor Stand both at 75), WHERE list_price = (SELECT list_price FROM products WHERE category = 'Home' ORDER BY list_price ASC LIMIT 1) returns one arbitrary row if tied, whereas without LIMIT it crashes. Either aggregate explicitly with MIN/MAX or switch = to IN.",
    ),
    warn(
      "Forgetting to exclude NULLs from NOT IN subqueries",
      "A single NULL in the inner SELECT makes WHERE col NOT IN (subquery) return 0 rows—use NOT EXISTS (Lesson 19) for safe exclusions.",
    ),
  ],
  exercises: [
    ex(
      "m07-l1-ex1",
      "predict",
      "Scalar subquery cardinality",
      "ShopNova's average order_total is 355. How many orders exceed that average when filtering WHERE order_total > (SELECT AVG(order_total) FROM orders)?",
      "SELECT COUNT(*) AS above_avg_orders\nFROM orders\nWHERE order_total > (SELECT AVG(order_total) FROM orders);",
      `above_avg_orders
----------------
               7`,
      ["Orders 5001 (1299), 5014 (799), 5008 (648), 5010 (523), 5004 (499), 5003 (380), and 5013 (380) exceed 355."],
      "SELECT COUNT(*) AS above_avg_orders\nFROM orders\nWHERE order_total > (SELECT AVG(order_total) FROM orders);",
      "A scalar subquery returns one aggregated number (355) so 7 above-average orders pass cleanly.",
    ),
    ex(
      "m07-l1-ex2",
      "fix",
      "Fix multi-row scalar error on tied prices",
      "Two Home products tie at 75. Writing list_price = (SELECT list_price FROM products WHERE category = 'Home') fails because the subquery returns 4 rows. Fix it using MIN(list_price) cleanly.",
      "SELECT product_name, list_price\nFROM products\nWHERE category = 'Home'\n  AND list_price = (SELECT list_price FROM products WHERE category = 'Home')\nORDER BY product_id;",
      `product_name         | list_price
---------------------+-----------
LED Task Lamp        |         75
Bamboo Monitor Stand |         75`,
      ["Aggregate the subquery with MIN(list_price) so it guarantees 1 row."],
      "SELECT product_name, list_price\nFROM products\nWHERE category = 'Home'\n  AND list_price = (SELECT MIN(list_price) FROM products WHERE category = 'Home')\nORDER BY product_id;",
      "MIN(list_price) collapses multiple rows to 75, and the outer = comparison cleanly returns both tied products.",
    ),
    ex(
      "m07-l1-ex3",
      "complete",
      "Filter orders buying Office items with IN",
      "Complete the IN subquery to list distinct customer_id values who bought at least one 'Office' product.",
      "SELECT DISTINCT o.customer_id\nFROM orders o\nWHERE o.order_id ___ (\n  SELECT oi.order_id\n  FROM order_items oi\n  INNER JOIN products p ON p.product_id = oi.product_id\n  WHERE p.category = 'Office'\n)\nORDER BY o.customer_id;",
      `customer_id
-----------
        102
        105
        115
        118`,
      ["Use IN before the multi-row order_id subquery."],
      "SELECT DISTINCT o.customer_id\nFROM orders o\nWHERE o.order_id IN (\n  SELECT oi.order_id\n  FROM order_items oi\n  INNER JOIN products p ON p.product_id = oi.product_id\n  WHERE p.category = 'Office'\n)\nORDER BY o.customer_id;",
      "Notice IN subqueries ignore whether an order contained 1 or 5 Office items—they never create join fan-out!",
    ),
    ex(
      "m07-l1-ex4",
      "build",
      "Above-average priced products",
      "Return product_name and list_price for ShopNova products priced strictly above the catalogue's average list_price, sorted highest first.",
      "SELECT product_name, list_price\nFROM products\nWHERE list_price > (___)\nORDER BY list_price DESC;",
      `product_name         | list_price
---------------------+-----------
Pro Laptop 14        |       1299
4K USB-C Monitor     |        499
Ergonomic Desk Chair |        380`,
      ["Put SELECT AVG(list_price) FROM products inside the scalar subquery."],
      "SELECT product_name, list_price\nFROM products\nWHERE list_price > (SELECT AVG(list_price) FROM products)\nORDER BY list_price DESC;",
      "The average product price across all 12 items is 264.08, leaving those 3 premium products.",
    ),
    ex(
      "m07-l1-ex5",
      "build",
      "Active buyers using IN",
      "List customer_id and name from customers for buyers whose customer_id appears IN (SELECT customer_id FROM orders), sorted descending LIMIT 4.",
      "SELECT customer_id, name\nFROM customers\nWHERE ___\nORDER BY customer_id DESC\nLIMIT 4;",
      `customer_id | name       
------------+------------
        118 | Omar Patel 
        115 | Sofia Rossi
        112 | Ethan Cole 
        108 | Priya Nair `,
      ["Filter WHERE customer_id IN (SELECT customer_id FROM orders)."],
      "SELECT customer_id, name\nFROM customers\nWHERE customer_id IN (SELECT customer_id FROM orders)\nORDER BY customer_id DESC\nLIMIT 4;",
      "IN checks membership cleanly while avoiding duplicate customer rows from multiple orders.",
    ),
    ex(
      "m07-l1-ex6",
      "challenge",
      "Inline variance from table average",
      "For orders 5001–5005, return order_id, order_total, and difference from overall ShopNova AOV rounded to 2 decimal places as diff_from_avg.",
      "SELECT order_id,\n       order_total,\n       ___ AS diff_from_avg\nFROM orders\nWHERE order_id <= 5005\nORDER BY order_id;",
      `order_id | order_total | diff_from_avg
---------+-------------+--------------
    5001 |        1299 |           944
    5002 |         249 |          -106
    5003 |         380 |            25
    5004 |         499 |           144
    5005 |         149 |          -206`,
      ["Subtract (SELECT AVG(order_total) FROM orders) inside ROUND(..., 2)."],
      "SELECT order_id,\n       order_total,\n       ROUND(order_total - (SELECT AVG(order_total) FROM orders), 2) AS diff_from_avg\nFROM orders\nWHERE order_id <= 5005\nORDER BY order_id;",
      "Scalar subqueries inside SELECT let every row inspect the overall mean without GROUP BY collapsing individual order rows.",
    ),
  ],
  takeaways: [
    "Ensure scalar subqueries guarantee <= 1 row via aggregate functions (MIN/MAX/AVG) or unique filters.",
    "Membership checks with IN avoid 1-to-many join duplication automatically.",
  ],
  references: [
    {
      title: "PostgreSQL Scalar and Row Subqueries",
      author: "PostgreSQL Global Development Group",
      url: "https://www.postgresql.org/docs/16/sql-expressions.html#SQL-SYNTAX-SCALAR-SUBQUERIES",
      note: "Rules for scalar expressions and IN/ANY subqueries.",
    },
    {
      title: "MySQL 8.0 Subquery Reference",
      author: "Oracle Corporation",
      url: "https://dev.mysql.com/doc/refman/8.0/en/subqueries.html",
      note: "Single-value and IN subquery execution.",
    },
  ],
  next: {
    id: "m07-exists-and-correlated",
    connection: "Write per-row correlated comparisons and semi-joins with EXISTS.",
  },
});
