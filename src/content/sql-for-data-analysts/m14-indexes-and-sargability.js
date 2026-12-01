import { lesson, part, p, sql, table, under, warn, h3, ex } from "./_kit.js";

export default lesson({
  id: "m14-indexes-and-sargability",
  number: 46,
  module: 12,
  title: "Indexes and sargability",
  subtitle: "Writing index-friendly WHERE filters, choosing composite B-tree column order, and avoiding wildcards on the left.",
  minutes: 15,
  introduction:
    "Adding a B-tree index on order_date won't speed up a query if WHERE wraps the column in a function like YEAR(order_date) = 2025! Writing sargable (Search ARGument ABLE) predicates lets the database seek directly to the target page instead of reading millions of rows.",
  objectives: [
    "Rewrite function-wrapped or expression-wrapped filters so indexed columns stand bare on one side",
    "Understand why leading-wildcard LIKE '%gmail.com' bypasses normal B-tree indexes while prefix 'Maya%' seeks fast",
    "Apply the Equality-before-Range rule when ordering columns inside composite indexes",
  ],
  parts: [
    part("sargable-rules", "Sargable predicates & composite keys", "1. Keeping WHERE filters sargable", [
      p(
        "A B-tree stores values sorted cleanly from left to right. The moment you wrap the indexed column in `EXTRACT(YEAR FROM col)`, `TRIM(col)`, or `* 1.1`, the database cannot jump into sorted order anymore:",
      ),
      table(
        ["Pattern", "Can plain B-tree index seek?"],
        ["Non-sargable (blocks B-tree)", "WHERE EXTRACT(YEAR FROM order_date) = 2025", "No — forces full index/table scan"],
        ["Sargable replacement", "WHERE order_date >= DATE '2025-01-01' AND order_date < DATE '2026-01-01'", "Yes — fast range scan on idx(order_date)"],
        ["Function-based index", "CREATE INDEX idx_email_lower ON customers (LOWER(email))", "Yes — ONLY when query calls exact LOWER(email)"],
      ),
      sql(
        `SELECT order_id, order_date, order_total
FROM orders
WHERE order_date >= DATE '2025-01-01'
  AND order_date < DATE '2025-02-01'
ORDER BY order_id;`,
        {
          output: `order_id | order_date | order_total
---------+------------+------------
    5004 | 2025-01-04 |         499
    5005 | 2025-01-10 |         149
    5006 | 2025-01-11 |          75
    5007 | 2025-01-12 |         220
    5008 | 2025-01-15 |         648
    5009 | 2025-01-22 |         149
    5010 | 2025-01-29 |         523`,
        },
      ),
      under("Leftmost prefix & Equality-before-Range rule for composite indexes", [
        p(
          "For `WHERE customer_id = 104 AND order_date >= DATE '2025-01-01'`, index `(customer_id, order_date)` puts equality `customer_id` FIRST and range `order_date` SECOND. All orders for customer 104 sit contiguously on disk sorted by date! Flipping to `(order_date, customer_id)` scatters customer 104 across every day of January instead.",
        ),
      ]),
    ]),
  ],
  mistakes: [
    h3("Common mistakes at this stage"),
    warn(
      "Putting the range column first in a composite B-tree",
      "(order_date, customer_id) helps pure date queries, NOT equality+range queries for a single buyer's timeline. Always put exact `=` columns leftmost and range `>= / BETWEEN` columns to the right.",
    ),
    warn(
      "Adding indexes blindly to heavy-write tables",
      "Every extra index speeds SELECTs yet slows INSERT/UPDATE/DELETE maintenance and consumes storage—index high-read filter/join keys cleanly rather than indexing every column.",
    ),
  ],
  exercises: [
    ex(
      "m14-l2-ex1",
      "predict",
      "Function wrapping blocks plain B-tree index",
      "Suppose customers has a plain index `idx_cust_email ON customers(email)`. Does `WHERE LOWER(email) = 'liam.brooks@yahoo.com'` seek `idx_cust_email` in PostgreSQL/Oracle—and what kind of index fixes it?",
      "SELECT customer_id, name, email\nFROM customers\nWHERE LOWER(email) = 'liam.brooks@yahoo.com';",
      `customer_id | name        | email                
------------+-------------+----------------------
        102 | Liam Brooks | LIAM.BROOKS@YAHOO.COM`,
      ["Because LOWER(email) transforms the column first, a standard index on (email) cannot match unless you build an expression/functional index on (LOWER(email))."],
      "CREATE INDEX idx_cust_email_lower ON customers (LOWER(email));",
      "Wrapping email in LOWER(...) disables plain B-tree lookups in PostgreSQL/Oracle—either match exact expression indexes `(LOWER(email))` or citext collations.",
    ),
    ex(
      "m14-l2-ex2",
      "fix",
      "Rewrite non-sargable YEAR filter cleanly",
      "Fix `WHERE EXTRACT(YEAR FROM order_date) = 2024` into a sargable half-open range query over orders so any index on `order_date` fires cleanly.",
      "SELECT order_id, order_date, order_total\nFROM orders\nWHERE EXTRACT(YEAR FROM order_date) = 2024\nORDER BY order_id;",
      `order_id | order_date | order_total
---------+------------+------------
    5001 | 2024-12-03 |        1299
    5002 | 2024-12-11 |         249
    5003 | 2024-12-18 |         380`,
      ["Replace EXTRACT(...) with order_date >= DATE '2024-01-01' AND order_date < DATE '2025-01-01'."],
      "SELECT order_id, order_date, order_total\nFROM orders\nWHERE order_date >= DATE '2024-01-01'\n  AND order_date < DATE '2025-01-01'\nORDER BY order_id;",
      "Keeping order_date unwrapped lets B-tree range scans jump straight to 2024-01-01..2024-12-31.",
    ),
    ex(
      "m14-l2-ex3",
      "complete",
      "Create foreign-key index on orders",
      "Complete the DDL statement creating a B-tree index named `idx_orders_cust` on `orders(customer_id)` so customer joins and EXISTS checks stay fast.",
      "___ idx_orders_cust ON orders (___);",
      "Index created on orders(customer_id); speeds up customer lookups and foreign-key join plans.",
      ["Begin with CREATE INDEX and pass customer_id inside parentheses."],
      "CREATE INDEX idx_orders_cust ON orders (customer_id);",
      "PostgreSQL and Oracle do not automatically create indexes on foreign-key columns—indexing join keys eliminates sequential scans cleanly.",
    ),
    ex(
      "m14-l2-ex4",
      "build",
      "Unwrap arithmetic from indexed column",
      "Rewrite `WHERE order_total * 1.1 > 550` so `order_total` stands completely bare and sargable on the left-hand side (`order_total > 500`), sorted by order_id.",
      "SELECT order_id, order_total\nFROM orders\nWHERE ___\nORDER BY order_id;",
      `order_id | order_total
---------+------------
    5001 |        1299
    5008 |         648
    5010 |         523
    5014 |         799`,
      ["Divide the constant 550 / 1.1 = 500 onto the right side so order_total > 500."],
      "SELECT order_id, order_total\nFROM orders\nWHERE order_total > 500\nORDER BY order_id;",
      "Algebraically moving * 1.1 to the constant side leaves order_total bare and B-tree indexed!",
    ),
    ex(
      "m14-l2-ex5",
      "build",
      "Prefix LIKE vs leading-wildcard LIKE",
      "Write a sargable prefix LIKE query on customers returning names starting with `'Maya%'` (uses B-tree index cleanly, unlike `'%Lin%'`).",
      "SELECT customer_id, name\nFROM customers\nWHERE ___;",
      `customer_id | name    
------------+---------
        104 | Maya Lin`,
      ["Filter WHERE name LIKE 'Maya%'."],
      "SELECT customer_id, name\nFROM customers\nWHERE name LIKE 'Maya%';",
      "Prefix patterns (`'Maya%'`) map cleanly to sorted B-tree range bounds `'Maya' <= col < 'Mayb'`; leading `%` forces a full scan.",
    ),
    ex(
      "m14-l2-ex6",
      "challenge",
      "Design optimal composite B-tree key order",
      "For queries filtering `WHERE customer_id = 104 AND order_date >= DATE '2025-01-01'`, create composite index `idx_orders_cust_date` with the equality column FIRST and range column SECOND.",
      "CREATE INDEX idx_orders_cust_date ON orders (___);",
      "Composite index (customer_id, order_date) seeks straight to customer 104's Jan+ orders.",
      ["Put customer_id (equality =) first, then order_date (range >=) second."],
      "CREATE INDEX idx_orders_cust_date ON orders (customer_id, order_date);",
      "Equality before range lets the B-tree seek once to customer 104 and scan contiguously forward from 2025-01-01.",
    ),
  ],
  takeaways: [
    "Keep indexed columns bare in WHERE predicates (half-open date bounds, constants isolated cleanly).",
    "Order composite index columns Equality First -> Range Second.",
  ],
  references: [
    {
      title: "PostgreSQL Multicolumn & Expression Indexes",
      author: "PostgreSQL Global Development Group",
      url: "https://www.postgresql.org/docs/16/indexes-multicolumn.html",
      note: "B-tree leftmost prefix rules and expression indexes.",
    },
    {
      title: "Use The Index, Luke! (Sargability Guide)",
      author: "Markus Winand",
      url: "https://use-the-index-luke.com/sql/where-clause/functions/over-indexing",
      note: "Why wrapping columns in functions disables index seeks.",
    },
  ],
  next: {
    id: "m14-reducing-rows-early",
    connection: "Shrink memory usage and join cost dramatically by filtering rows and pre-aggregating early.",
  },
});
