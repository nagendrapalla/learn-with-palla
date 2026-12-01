import { lesson, part, p, sql, warn, under, h3, ex } from "./_kit.js";

export default lesson({
  id: "m04-left-join-unmatched",
  number: 14,
  module: 4,
  title: "LEFT JOIN and finding unmatched rows",
  subtitle: "Preserving non-matching entities, placing right-table filters in ON vs WHERE, and LEFT JOIN ... IS NULL.",
  minutes: 15,
  introduction:
    "Product managers frequently ask two opposite questions: 'Show order counts for ALL customers including those with 0 orders', and 'Find products nobody has ever bought.' LEFT JOIN answers both—provided you do not accidentally turn it back into an INNER JOIN with WHERE.",
  objectives: [
    "Preserve every left-side row cleanly using LEFT JOIN",
    "Count matched right-side records accurately with COUNT(right.id) rather than COUNT(*)",
    "Keep right-table filter predicates inside ON so zero-match rows are NOT discarded",
    "Find missing relationships ('zero orders' or 'never ordered') using LEFT JOIN ... WHERE right.key IS NULL",
  ],
  parts: [
    part("left-join", "Keeping unmatched rows", "1. LEFT JOIN and the WHERE filter trap", [
      p(
        "A LEFT JOIN preserves every row from the left table and fills columns from the right table with NULL when no match exists. Look at ShopNova customers 120 (Hana Sato) and 121 (Lucas Meyer): neither placed an order yet, so COUNT(o.order_id) correctly shows 0!",
      ),
      sql(
        `SELECT c.customer_id,
       c.name,
       COUNT(o.order_id) AS shipped_orders
FROM customers c
LEFT JOIN orders o
  ON o.customer_id = c.customer_id
 AND o.status = 'shipped'
GROUP BY c.customer_id, c.name
ORDER BY shipped_orders ASC, c.customer_id ASC;`,
        {
          output: `customer_id | name        | shipped_orders
------------+-------------+---------------
        112 | Ethan Cole  |              0
        120 | Hana Sato   |              0
        121 | Lucas Meyer |              0
        105 | Noah Diaz   |              1
        108 | Priya Nair  |              1
        115 | Sofia Rossi |              1
        118 | Omar Patel  |              1
        101 | Ava Chen    |              2
        102 | Liam Brooks |              2
        104 | Maya Lin    |              3`,
        },
      ),
      under("Why WHERE o.status = 'shipped' kills the LEFT JOIN", [
        p(
          "After LEFT JOIN runs, unmatched customers (112, 120, 121) have o.status = NULL. Filtering WHERE o.status = 'shipped' sees NULL = 'shipped' -> UNKNOWN and silently deletes those customers! Moving AND o.status = 'shipped' into the ON clause filters orders BEFORE keeping unmatched customers with 0 shipped orders.",
        ),
      ]),
    ]),
  ],
  mistakes: [
    h3("Common mistakes at this stage"),
    warn(
      "Putting COUNT(*) instead of COUNT(o.order_id)",
      "An unmatched customer still produces 1 padded left row (with NULL right columns), so COUNT(*) reports 1 order instead of 0! Always pass a non-nullable key from the RIGHT table like COUNT(o.order_id).",
    ),
    warn(
      "Filtering right-table attributes in WHERE after LEFT JOIN",
      "Only put WHERE right.key IS NULL in WHERE when you specifically want the unmatched subset (an anti-join).",
    ),
  ],
  exercises: [
    ex(
      "m04-l2-ex1",
      "predict",
      "LEFT JOIN + WHERE trap",
      "The broken form with WHERE o.status = 'shipped' collapses a LEFT JOIN to 7 customers. After moving the filter into ON, how many distinct customers does COUNT return?",
      "SELECT COUNT(DISTINCT c.customer_id) AS kept_customers\nFROM customers c\nLEFT JOIN orders o ON o.customer_id = c.customer_id AND o.status = 'shipped';",
      `kept_customers
--------------
            10`,
      ["With o.status = 'shipped' in WHERE, customers without shipped orders vanish. Moving AND o.status = 'shipped' into ON keeps every customer."],
      "SELECT COUNT(DISTINCT c.customer_id) AS kept_customers\nFROM customers c\nLEFT JOIN orders o ON o.customer_id = c.customer_id AND o.status = 'shipped';",
      "WHERE o.status = 'shipped' collapses LEFT JOIN to an INNER JOIN (7 customers); moving the filter into ON keeps all 10 customers.",
    ),
    ex(
      "m04-l2-ex2",
      "fix",
      "Preserve zero-shipped customers",
      "Fix this query so customers Ethan Cole (112), Hana Sato (120), and Lucas Meyer (121) still appear with shipped_orders = 0.",
      "SELECT c.customer_id, c.name, COUNT(o.order_id) AS shipped_orders\nFROM customers c\nLEFT JOIN orders o ON o.customer_id = c.customer_id\nWHERE o.status = 'shipped'\nGROUP BY c.customer_id, c.name\nORDER BY shipped_orders ASC, c.customer_id ASC\nLIMIT 5;",
      `customer_id | name        | shipped_orders
------------+-------------+---------------
        112 | Ethan Cole  |              0
        120 | Hana Sato   |              0
        121 | Lucas Meyer |              0
        105 | Noah Diaz   |              1
        108 | Priya Nair  |              1`,
      ["Move o.status = 'shipped' from WHERE into the LEFT JOIN ... ON clause."],
      "SELECT c.customer_id, c.name, COUNT(o.order_id) AS shipped_orders\nFROM customers c\nLEFT JOIN orders o ON o.customer_id = c.customer_id AND o.status = 'shipped'\nGROUP BY c.customer_id, c.name\nORDER BY shipped_orders ASC, c.customer_id ASC\nLIMIT 5;",
      "Putting right-table filter conditions inside ON lets SQL keep every customer even when no shipped orders match.",
    ),
    ex(
      "m04-l2-ex3",
      "complete",
      "Find never-ordered dead stock",
      "Complete the LEFT JOIN ... IS NULL query to find products in ShopNova that have zero rows in order_items.",
      "SELECT p.product_id, p.product_name\nFROM products p\nLEFT JOIN order_items oi ON oi.product_id = p.product_id\nWHERE oi.product_id ___",
      `product_id | product_name     
-----------+------------------
        12 | Archival Pen Pack`,
      ["Test oi.product_id IS NULL in WHERE."],
      "SELECT p.product_id, p.product_name\nFROM products p\nLEFT JOIN order_items oi ON oi.product_id = p.product_id\nWHERE oi.product_id IS NULL;",
      "Only product 12 (Archival Pen Pack) has never appeared in order_items.",
    ),
    ex(
      "m04-l2-ex4",
      "build",
      "Win-back zero-order customers",
      "Return customer_id and name for all ShopNova customers who have placed zero orders at all, sorted by customer_id.",
      "SELECT c.customer_id, c.name\nFROM customers c\nLEFT JOIN orders o ON ___\nWHERE ___\nORDER BY c.customer_id;",
      `customer_id | name       
------------+------------
        120 | Hana Sato  
        121 | Lucas Meyer`,
      ["Join ON o.customer_id = c.customer_id and check WHERE o.order_id IS NULL."],
      "SELECT c.customer_id, c.name\nFROM customers c\nLEFT JOIN orders o ON o.customer_id = c.customer_id\nWHERE o.order_id IS NULL\nORDER BY c.customer_id;",
      "Hana Sato (120) and Lucas Meyer (121) signed up without placing any order.",
    ),
    ex(
      "m04-l2-ex5",
      "build",
      "Total orders per customer including 0",
      "Count total orders for every ShopNova customer, displaying 0 cleanly for non-buyers, sorted lowest orders first.",
      "SELECT c.customer_id, c.name, COUNT(___) AS total_orders\nFROM customers c\nLEFT JOIN orders o ON o.customer_id = c.customer_id\nGROUP BY c.customer_id, c.name\nORDER BY total_orders ASC, c.customer_id ASC\nLIMIT 5;",
      `customer_id | name        | total_orders
------------+-------------+-------------
        120 | Hana Sato   |            0
        121 | Lucas Meyer |            0
        108 | Priya Nair  |            1
        112 | Ethan Cole  |            1
        115 | Sofia Rossi |            1`,
      ["Count o.order_id (NOT *) inside COUNT(...)."],
      "SELECT c.customer_id, c.name, COUNT(o.order_id) AS total_orders\nFROM customers c\nLEFT JOIN orders o ON o.customer_id = c.customer_id\nGROUP BY c.customer_id, c.name\nORDER BY total_orders ASC, c.customer_id ASC\nLIMIT 5;",
      "COUNT(o.order_id) ignores NULLs from unmatched joins and cleanly outputs 0 for customers 120 and 121.",
    ),
    ex(
      "m04-l2-ex6",
      "challenge",
      "Fix COUNT(*) = 1 bug on LEFT JOIN",
      "Why does Hana Sato show total_orders = 1 below when she actually has 0 orders? Fix the bug and verify customers 120 and 121 return 0.",
      "SELECT c.customer_id, COUNT(*) AS buggy_orders\nFROM customers c\nLEFT JOIN orders o ON o.customer_id = c.customer_id\nWHERE c.customer_id >= 118\nGROUP BY c.customer_id\nORDER BY c.customer_id;",
      `customer_id | true_orders
------------+------------
        118 |           3
        120 |           0
        121 |           0`,
      ["COUNT(*) counts padded NULL rows produced by LEFT JOIN; change to COUNT(o.order_id)."],
      "SELECT c.customer_id, COUNT(o.order_id) AS true_orders\nFROM customers c\nLEFT JOIN orders o ON o.customer_id = c.customer_id\nWHERE c.customer_id >= 118\nGROUP BY c.customer_id\nORDER BY c.customer_id;",
      "Replacing COUNT(*) with COUNT(o.order_id) avoids counting NULL-padded join rows as real orders.",
    ),
  ],
  takeaways: [
    "Put right-table filters in ON—not WHERE—when preserving non-matching left rows.",
    "Always use COUNT(right_table.id) after a LEFT JOIN so unmatched entities report 0 instead of 1.",
  ],
  references: [
    {
      title: "PostgreSQL OUTER JOIN Clauses",
      author: "PostgreSQL Global Development Group",
      url: "https://www.postgresql.org/docs/16/queries-table-expressions.html#QUERIES-JOIN",
      note: "Execution difference between predicates in ON vs WHERE.",
    },
    {
      title: "MySQL 8.0 Outer Join Optimization",
      author: "Oracle Corporation",
      url: "https://dev.mysql.com/doc/refman/8.0/en/outer-join-simplification.html",
      note: "How WHERE predicates convert OUTER JOIN into INNER JOIN.",
    },
  ],
  next: {
    id: "m04-multi-table-joins",
    connection: "Chain three or four tables together cleanly without breaking LEFT JOIN guarantees.",
  },
});
