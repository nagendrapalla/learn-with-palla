import { lesson, part, p, sql, warn, under, h3, ex } from "./_kit.js";

export default lesson({
  id: "m07-exists-and-correlated",
  number: 22,
  module: 6,
  title: "Correlated subqueries and EXISTS",
  subtitle: "Referencing outer columns per row, comparing orders against each customer's own average, and EXISTS.",
  minutes: 15,
  introduction:
    "Comparing an order against the company-wide average is an uncorrelated subquery. Comparing an order against THAT customer's own average requires a correlated subquery—or spotting per-customer existence cleanly with EXISTS.",
  objectives: [
    "Distinguish standalone uncorrelated subqueries from row-dependent correlated subqueries",
    "Filter rows cleanly against per-entity aggregates (such as above-customer-average spend)",
    "Prefer EXISTS semi-joins over IN + DISTINCT on large 1-to-many tables",
  ],
  parts: [
    part("correlated", "Per-row correlation", "1. How correlated subqueries reference outer rows", [
      p(
        "A correlated subquery references an alias from the outer query (such as o2.customer_id = o.customer_id). Conceptually SQL evaluates the subquery once per outer candidate row—though modern optimisers rewrite many EXISTS and aggregate correlations into single-pass hash joins:",
      ),
      sql(
        `SELECT o.order_id,
       o.customer_id,
       o.order_date,
       o.order_total
FROM orders o
WHERE o.order_total > (
  SELECT AVG(o2.order_total)
  FROM orders o2
  WHERE o2.customer_id = o.customer_id
)
ORDER BY o.order_id;`,
        {
          output: `order_id | customer_id | order_date | order_total
---------+-------------+------------+------------
    5001 |         101 | 2024-12-03 |        1299
    5003 |         104 | 2024-12-18 |         380
    5007 |         104 | 2025-01-12 |         220
    5008 |         105 | 2025-01-15 |         648
    5010 |         102 | 2025-01-29 |         523
    5014 |         118 | 2025-02-20 |         799`,
        },
      ),
      under("Latest-row ties in correlated MAX(order_date)", [
        p(
          "Careful when writing WHERE o.order_date = (SELECT MAX(o2.order_date) FROM orders o2 WHERE o2.customer_id = o.customer_id): if a buyer places two orders on the same peak day, BOTH rows match! When you strictly want one latest order per buyer, upgrade to ROW_NUMBER() (Module 8).",
        ),
      ]),
    ]),
  ],
  mistakes: [
    h3("Common mistakes at this stage"),
    warn(
      "Reusing the exact same table alias inside and outside",
      "Writing FROM orders WHERE order_date = (SELECT MAX(order_date) FROM orders WHERE customer_id = customer_id) silently evaluates customer_id = customer_id (always TRUE!) and compares against the global max date instead of each buyer's max! Always give inner tables distinct aliases like o2.",
    ),
    warn(
      "Running scalar correlations over huge tables without an index",
      "In older MySQL or complex non-decorrelated filters, row-by-row correlated subqueries degrade to O(N^2)—later in Module 12 you will refactor slow correlations into window functions or pre-grouped CTEs.",
    ),
  ],
  exercises: [
    ex(
      "m07-l2-ex1",
      "predict",
      "EXISTS short-circuiting",
      "Ava Chen (101) has 3 orders and Maya Lin (104) has 5 orders. When evaluating EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.customer_id), how many rows from customers return, and does customer 104 appear 5 times?",
      "SELECT c.customer_id, c.name\nFROM customers c\nWHERE EXISTS (\n  SELECT 1 FROM orders o WHERE o.customer_id = c.customer_id\n)\nORDER BY c.customer_id;",
      `customer_id | name       
------------+------------
        101 | Ava Chen   
        102 | Liam Brooks
        104 | Maya Lin   
        105 | Noah Diaz  
        108 | Priya Nair 
        112 | Ethan Cole 
        115 | Sofia Rossi
        118 | Omar Patel `,
      ["EXISTS is a semi-join filter: each customer row passes at most once once its first order matches."],
      "SELECT c.customer_id, c.name\nFROM customers c\nWHERE EXISTS (\n  SELECT 1 FROM orders o WHERE o.customer_id = c.customer_id\n)\nORDER BY c.customer_id;",
      "EXISTS stops on the very first match per outer customer row—returning the 8 buyers exactly once with zero join multiplication.",
    ),
    ex(
      "m07-l2-ex2",
      "fix",
      "Add correlation inside EXISTS",
      "Because the subquery lacks o.customer_id = c.customer_id, all 10 customers return (including non-buyers 120 and 121!). Fix the correlation predicate.",
      "SELECT c.customer_id, c.name\nFROM customers c\nWHERE EXISTS (SELECT 1 FROM orders o)\nORDER BY c.customer_id;",
      `customer_id | name       
------------+------------
        101 | Ava Chen   
        102 | Liam Brooks
        104 | Maya Lin   
        105 | Noah Diaz  
        108 | Priya Nair 
        112 | Ethan Cole 
        115 | Sofia Rossi
        118 | Omar Patel `,
      ["Add WHERE o.customer_id = c.customer_id inside the EXISTS subquery."],
      "SELECT c.customer_id, c.name\nFROM customers c\nWHERE EXISTS (\n  SELECT 1 FROM orders o WHERE o.customer_id = c.customer_id\n)\nORDER BY c.customer_id;",
      "Linking o.customer_id = c.customer_id scopes the check individually per customer row.",
    ),
    ex(
      "m07-l2-ex3",
      "complete",
      "Latest order per customer by date",
      "Complete the correlated scalar subquery to pull each buyer's order occurring on their latest order_date.",
      "SELECT o.customer_id, o.order_id, o.order_date\nFROM orders o\nWHERE o.order_date = (\n  SELECT MAX(o2.order_date)\n  FROM orders o2\n  WHERE ___\n)\nORDER BY o.customer_id;",
      `customer_id | order_id | order_date
------------+----------+-----------
        101 |     5013 | 2025-02-14
        102 |     5010 | 2025-01-29
        104 |     5017 | 2025-03-15
        105 |     5016 | 2025-03-08
        108 |     5011 | 2025-02-03
        112 |     5015 | 2025-03-02
        115 |     5012 | 2025-02-10
        118 |     5018 | 2025-03-29`,
      ["Correlate o2.customer_id = o.customer_id inside WHERE."],
      "SELECT o.customer_id, o.order_id, o.order_date\nFROM orders o\nWHERE o.order_date = (\n  SELECT MAX(o2.order_date)\n  FROM orders o2\n  WHERE o2.customer_id = o.customer_id\n)\nORDER BY o.customer_id;",
      "All 8 active buyers had distinct dates per order, returning 1 latest order each cleanly.",
    ),
    ex(
      "m07-l2-ex4",
      "build",
      "Products ordered at least once via EXISTS",
      "Return product_id and product_name (for Office products only) that appear in order_items, using EXISTS.",
      "SELECT p.product_id, p.product_name\nFROM products p\nWHERE p.category = 'Office'\n  AND EXISTS (___)\nORDER BY p.product_id;",
      `product_id | product_name          
-----------+-----------------------
        10 | Hardcover Notebook Set
        11 | Desk Mat XL           `,
      ["Write SELECT 1 FROM order_items oi WHERE oi.product_id = p.product_id inside EXISTS."],
      "SELECT p.product_id, p.product_name\nFROM products p\nWHERE p.category = 'Office'\n  AND EXISTS (\n    SELECT 1 FROM order_items oi WHERE oi.product_id = p.product_id\n  )\nORDER BY p.product_id;",
      "Product 12 (Archival Pen Pack) has never been ordered and is skipped without duplicating items 10 or 11.",
    ),
    ex(
      "m07-l2-ex5",
      "build",
      "Orders exceeding buyer's personal AOV",
      "Return order_id, customer_id, and order_total for shipped orders whose order_total exceeds that customer's OWN overall average order_total.",
      "SELECT o.order_id, o.customer_id, o.order_total\nFROM orders o\nWHERE o.status = 'shipped'\n  AND o.order_total > (___)\nORDER BY o.order_id;",
      `order_id | customer_id | order_total
---------+-------------+------------
    5001 |         101 |        1299
    5007 |         104 |         220
    5010 |         102 |         523
    5014 |         118 |         799`,
      ["Correlate AVG(o2.order_total) WHERE o2.customer_id = o.customer_id."],
      "SELECT o.order_id, o.customer_id, o.order_total\nFROM orders o\nWHERE o.status = 'shipped'\n  AND o.order_total > (\n    SELECT AVG(o2.order_total)\n    FROM orders o2\n    WHERE o2.customer_id = o.customer_id\n  )\nORDER BY o.order_id;",
      "Correlating by customer_id compares each basket against that buyer's own average ticket rather than global AOV.",
    ),
    ex(
      "m07-l2-ex6",
      "challenge",
      "Customers with multiple same-month orders via EXISTS",
      "Find customer_id and name of customers who placed another DIFFERENT order (o2.order_id <> o1.order_id) in January 2025.",
      "SELECT DISTINCT o1.customer_id\nFROM orders o1\nWHERE o1.order_date >= DATE '2025-01-01'\n  AND o1.order_date < DATE '2025-02-01'\n  AND EXISTS (___)\nORDER BY o1.customer_id;",
      `customer_id
-----------
        104`,
      ["Check o2.customer_id = o1.customer_id, o2.order_id <> o1.order_id, and January 2025 date bounds on o2."],
      "SELECT DISTINCT o1.customer_id\nFROM orders o1\nWHERE o1.order_date >= DATE '2025-01-01'\n  AND o1.order_date < DATE '2025-02-01'\n  AND EXISTS (\n    SELECT 1\n    FROM orders o2\n    WHERE o2.customer_id = o1.customer_id\n      AND o2.order_id <> o1.order_id\n      AND o2.order_date >= DATE '2025-01-01'\n      AND o2.order_date < DATE '2025-02-01'\n  )\nORDER BY o1.customer_id;",
      "Correlating orders to itself with o2.order_id <> o1.order_id finds Maya Lin (104) placed orders 5005, 5006, and 5007 in January 2025.",
    ),
  ],
  takeaways: [
    "Always give the correlated inner table a distinct alias (o2) so predicates never self-reference o1.",
    "Use EXISTS to test per-row existence without altering result cardinality.",
  ],
  references: [
    {
      title: "PostgreSQL Correlated Subqueries & Subplans",
      author: "PostgreSQL Global Development Group",
      url: "https://www.postgresql.org/docs/16/functions-subquery.html",
      note: "EXISTS semi-join execution and correlation variables.",
    },
    {
      title: "Oracle Correlated Subqueries Reference",
      author: "Oracle Corporation",
      url: "https://docs.oracle.com/en/database/oracle/oracle-database/23/sqlrf/Using-Subqueries.html",
      note: "Parent-child referencing rules inside correlated subqueries.",
    },
  ],
  next: {
    id: "m07-derived-tables",
    connection: "Compute two-stage aggregations ('average spend per customer', histograms) with derived tables in FROM.",
  },
});
