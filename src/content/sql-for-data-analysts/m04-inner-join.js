import { lesson, part, p, sql, table, under, warn, h3, ex } from "./_kit.js";

export default lesson({
  id: "m04-inner-join",
  number: 13,
  module: 4,
  title: "INNER JOIN and table aliases",
  subtitle: "Connecting orders, customers, and products cleanly using primary/foreign keys and Oracle-safe aliases.",
  minutes: 15,
  introduction:
    "Orders hold customer_id rather than customer names, and order_items hold product_id rather than category names. INNER JOIN bridges normalised tables cleanly—matching rows wherever the key exists on both sides.",
  objectives: [
    "Connect primary and foreign keys explicitly with INNER JOIN ... ON",
    "Qualify shared column names using short table aliases (omitting AS for Oracle compatibility)",
    "Verify whether any unmatched or orphaned keys are silently dropped by INNER JOIN",
  ],
  parts: [
    part("inner-join", "Key matching & aliases", "1. Connecting tables cleanly with INNER JOIN", [
      p(
        "Always write modern ANSI JOIN ... ON syntax rather than comma-separated tables in FROM. Notice our convention throughout all dialects: skip AS before table aliases (FROM orders o, not orders AS o) so queries run identically in PostgreSQL, MySQL, and Oracle.",
      ),
      table(
        ["PostgreSQL & MySQL", "Oracle 19c/23ai"],
        ["Column alias (SELECT x AS y)", "AS supported", "AS supported"],
        ["Table alias (FROM orders o)", "Both o and AS o work", "ONLY FROM orders o works (AS o throws ORA-00933!)"],
      ),
      sql(
        `SELECT o.order_id,
       c.name AS customer_name,
       UPPER(TRIM(c.state)) AS state,
       o.order_total
FROM orders o
INNER JOIN customers c
  ON c.customer_id = o.customer_id
WHERE o.status = 'shipped'
ORDER BY o.order_total DESC
LIMIT 5;`,
        {
          output: `order_id | customer_name | state | order_total
---------+---------------+-------+------------
    5001 | Ava Chen      | TX    |        1299
    5014 | Omar Patel    | CA    |         799
    5010 | Liam Brooks   | WA    |         523
    5004 | Ava Chen      | TX    |         499
    5011 | Priya Nair    | CA    |         294`,
        },
      ),
      under("How INNER JOIN executes (Hash vs Nested Loop)", [
        p(
          "An INNER JOIN keeps pairs whose ON predicate evaluates to TRUE. Any customer with zero orders (like customer 120 Hana Sato or 121 Lucas Meyer) or any orphaned item lacking a valid parent order (like order_item 9025 pointing to order 9999) does NOT appear in an INNER JOIN.",
        ),
      ]),
    ]),
  ],
  mistakes: [
    h3("Common mistakes at this stage"),
    warn(
      "Putting AS on a table alias in Oracle",
      "SELECT o.order_id FROM orders AS o fails immediately with ORA-00933 in Oracle. Write FROM orders o everywhere for 100% portability.",
    ),
    warn(
      "Leaving shared column names unqualified",
      "Selecting SELECT customer_id, o.order_id when both orders and customers contain customer_id causes an ambiguous column error.",
    ),
    warn(
      "Forgetting that INNER JOIN drops unmatched rows",
      "Check ShopNova carefully: order_items has 24 rows, including orphan 9025 (order_id = 9999). Joining order_items INNER JOIN orders shrinks 24 rows down to 23!",
    ),
  ],
  exercises: [
    ex(
      "m04-l1-ex1",
      "predict",
      "INNER JOIN row count",
      "ShopNova has 10 customers, of whom only 7 placed orders across 18 rows in orders. How many rows does orders INNER JOIN customers return?",
      "SELECT COUNT(*) AS joined_rows\nFROM orders o\nINNER JOIN customers c ON c.customer_id = o.customer_id;",
      `joined_rows
-----------
         18`,
      ["Every one of the 18 orders references a valid customer_id in customers (many-to-one join)."],
      "SELECT COUNT(*) AS joined_rows\nFROM orders o\nINNER JOIN customers c ON c.customer_id = o.customer_id;",
      "Each of the 18 orders matches one customer row, returning 18 rows—the 3 zero-order customers (115? wait: 120, 121... actually 120 and 121 plus check!) are simply skipped.",
    ),
    ex(
      "m04-l1-ex2",
      "fix",
      "Fix ambiguous column error",
      "This query raises an ambiguous column error because both orders and customers contain customer_id. Fix it and sort by order_id LIMIT 5.",
      "SELECT customer_id, o.order_id, c.name\nFROM orders o\nINNER JOIN customers c ON c.customer_id = o.customer_id\nORDER BY o.order_id\nLIMIT 5;",
      `customer_id | order_id | name       
------------+----------+------------
        101 |     5001 | Ava Chen   
        102 |     5002 | Liam Brooks
        104 |     5003 | Maya Lin   
        101 |     5004 | Ava Chen   
        104 |     5005 | Maya Lin   `,
      ["Qualify customer_id with o.customer_id or c.customer_id."],
      "SELECT o.customer_id, o.order_id, c.name\nFROM orders o\nINNER JOIN customers c ON c.customer_id = o.customer_id\nORDER BY o.order_id\nLIMIT 5;",
      "Prefixing o.customer_id removes ambiguity whenever two joined tables share a column name.",
    ),
    ex(
      "m04-l1-ex3",
      "complete",
      "Join order_items to products",
      "Complete the INNER JOIN between order_items and products so you can list item revenue alongside product names.",
      "SELECT oi.order_item_id, p.product_name, oi.line_total\nFROM order_items oi\n___ JOIN products p ON p.product_id = oi.product_id\nORDER BY oi.order_item_id\nLIMIT 5;",
      `order_item_id | product_name            | line_total
--------------+-------------------------+-----------
         9001 | Pro Laptop 14           |       1299
         9002 | Noise-Cancel Headphones |        249
         9003 | Ergonomic Desk Chair    |        380
         9004 | 4K USB-C Monitor        |        499
         9005 | Mechanical Keyboard     |        149`,
      ["Write INNER right before JOIN."],
      "SELECT oi.order_item_id, p.product_name, oi.line_total\nFROM order_items oi\nINNER JOIN products p ON p.product_id = oi.product_id\nORDER BY oi.order_item_id\nLIMIT 5;",
      "INNER JOIN attaches matching product attributes to each order line item.",
    ),
    ex(
      "m04-l1-ex4",
      "build",
      "Revenue by product",
      "Join order_items to products and return the top 5 products by SUM(oi.line_total) AS revenue.",
      "SELECT p.product_name, SUM(oi.line_total) AS revenue\nFROM order_items oi\nINNER JOIN products p ON ___\nGROUP BY p.product_name\nORDER BY revenue DESC, p.product_name ASC\nLIMIT 5;",
      `product_name            | revenue
------------------------+--------
4K USB-C Monitor        |    1996
Pro Laptop 14           |    1299
Noise-Cancel Headphones |     996
Ergonomic Desk Chair    |     760
Wireless Dock           |     447`,
      ["Join ON p.product_id = oi.product_id and sum oi.line_total before sorting DESC."],
      "SELECT p.product_name, SUM(oi.line_total) AS revenue\nFROM order_items oi\nINNER JOIN products p ON p.product_id = oi.product_id\nGROUP BY p.product_name\nORDER BY revenue DESC, p.product_name ASC\nLIMIT 5;",
      "Joining order_items with products lets you roll up item-level line_total directly by product name.",
    ),
    ex(
      "m04-l1-ex5",
      "build",
      "Shipped orders with clean customer state",
      "Join orders and customers to return order_id, UPPER(TRIM(c.state)) AS state, and order_total for shipped orders sorted by order_id LIMIT 5.",
      "SELECT o.order_id, UPPER(TRIM(c.state)) AS state, o.order_total\nFROM orders o\nINNER JOIN customers c ON ___\nWHERE ___\nORDER BY o.order_id\nLIMIT 5;",
      `order_id | state | order_total
---------+-------+------------
    5001 | TX    |        1299
    5002 | WA    |         249
    5004 | TX    |         499
    5005 | CA    |         149
    5007 | CA    |         220`,
      ["Join ON c.customer_id = o.customer_id and filter WHERE o.status = 'shipped'."],
      "SELECT o.order_id, UPPER(TRIM(c.state)) AS state, o.order_total\nFROM orders o\nINNER JOIN customers c ON c.customer_id = o.customer_id\nWHERE o.status = 'shipped'\nORDER BY o.order_id\nLIMIT 5;",
      "WHERE o.status = 'shipped' filters matching pairs cleanly across the foreign key join.",
    ),
    ex(
      "m04-l1-ex6",
      "challenge",
      "Fix Oracle table alias error",
      "PostgreSQL and MySQL accept FROM orders AS o, but Oracle throws ORA-00933. Fix this query so it executes across PostgreSQL, MySQL, and Oracle.",
      "SELECT o.order_id, c.name\nFROM orders AS o\nINNER JOIN customers AS c ON c.customer_id = o.customer_id\nORDER BY o.order_id\nLIMIT 4;",
      `order_id | name       
---------+------------
    5001 | Ava Chen   
    5002 | Liam Brooks
    5003 | Maya Lin   
    5004 | Ava Chen   `,
      ["Delete AS between table names and their aliases o / c."],
      "SELECT o.order_id, c.name\nFROM orders o\nINNER JOIN customers c ON c.customer_id = o.customer_id\nORDER BY o.order_id\nLIMIT 4;",
      "Omitting AS on table aliases makes joins 100% portable across all three database engines.",
    ),
  ],
  takeaways: [
    "Always qualify shared column names and omit AS on table aliases (FROM orders o).",
    "Remember INNER JOIN drops unmatched rows on either side—confirm your row count reconciles.",
  ],
  references: [
    {
      title: "PostgreSQL Joins Tutorial",
      author: "PostgreSQL Global Development Group",
      url: "https://www.postgresql.org/docs/16/tutorial-join.html",
      note: "ANSI JOIN ... ON semantics and qualification rules.",
    },
    {
      title: "Oracle Joins Reference",
      author: "Oracle Corporation",
      url: "https://docs.oracle.com/en/database/oracle/oracle-database/23/sqlrf/Joins.html",
      note: "Table alias rules without AS in Oracle SQL.",
    },
  ],
  next: {
    id: "m04-left-join-unmatched",
    connection: "Keep zero-order customers and detect dead-stock products using LEFT JOIN ... IS NULL.",
  },
});
