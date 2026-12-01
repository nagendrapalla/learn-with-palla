import { lesson, part, p, sql, sqlTabs, table, under, warn, h3, ex } from "./_kit.js";

export default lesson({
  id: "m01-limit-fetch-ties",
  number: 3,
  module: 1,
  title: "Limiting rows and breaking ties",
  subtitle: "LIMIT vs FETCH FIRST, pagination with OFFSET, and deterministic tie-breaking.",
  minutes: 15,
  introduction:
    "Top-N leaderboards are among the most common requests in product and sales analytics. Row limiting is also one of the sharpest SQL syntax splits across PostgreSQL, MySQL, and Oracle—and omitting a tie-breaker makes results drift between runs.",
  objectives: [
    "Write Top-N and paginated queries in PostgreSQL, MySQL, and Oracle",
    "Add unique tie-breaker columns so LIMIT / FETCH FIRST never shuffles ties",
    "Understand ANSI FETCH FIRST WITH TIES when tied ranks should all stay",
  ],
  parts: [
    part("limit-fetch", "Dialect syntax & ties", "1. Top-N syntax across PostgreSQL, MySQL, and Oracle", [
      p(
        "SQL provides no guarantee of row order among tied sort keys. Look at ShopNova products: Mechanical Keyboard (#4) and Wireless Dock (#5) both cost 149.00. Adding product_id ASC as a second sort key locks down a deterministic order:",
      ),
      table(
        ["Top-5 syntax", "Pagination (skip 5, take 5)", "WITH TIES"],
        ["PostgreSQL", "LIMIT 5 or FETCH FIRST 5 ROWS ONLY", "LIMIT 5 OFFSET 5 or OFFSET 5 ROWS FETCH NEXT 5 ROWS ONLY", "FETCH FIRST 5 ROWS WITH TIES"],
        ["MySQL 8.0+", "LIMIT 5", "LIMIT 5 OFFSET 5 (or LIMIT 5, 5)", "Not supported (use DENSE_RANK / RANK)"],
        ["Oracle 12c+", "FETCH FIRST 5 ROWS ONLY (no LIMIT)", "OFFSET 5 ROWS FETCH NEXT 5 ROWS ONLY", "FETCH FIRST 5 ROWS WITH TIES"],
      ),
      sqlTabs(
        sql(
          `SELECT product_id, product_name, list_price
FROM products
ORDER BY list_price DESC, product_id ASC
LIMIT 5;`,
          {
            output: `product_id | product_name            | list_price
-----------+-------------------------+-----------
         1 | Pro Laptop 14           |       1299
         3 | 4K USB-C Monitor        |        499
         6 | Ergonomic Desk Chair    |        380
         2 | Noise-Cancel Headphones |        249
         7 | Standing Desk Converter |        220`,
          },
        ),
        sql(
          `SELECT product_id, product_name, list_price
FROM products
ORDER BY list_price DESC, product_id ASC
LIMIT 5;`,
        ),
        sql(
          `SELECT product_id, product_name, list_price
FROM products
ORDER BY list_price DESC, product_id ASC
FETCH FIRST 5 ROWS ONLY;`,
        ),
      ),
      under("How Top-N Heapsort avoids sorting the whole table", [
        p(
          "Notice LIMIT / FETCH FIRST without ORDER BY stops early, while ORDER BY ... LIMIT 5 lets PostgreSQL, MySQL, and Oracle maintain a tiny 5-item min-heap in memory instead of sorting millions of rows on disk. Adding an index-friendly tie-breaker keeps both speed and determinism.",
        ),
      ]),
    ]),
  ],
  mistakes: [
    h3("Common mistakes at this stage"),
    warn(
      "Using LIMIT in Oracle",
      "Oracle raises ORA-00933: SQL command not properly ended if you write LIMIT 5. Always use FETCH FIRST 5 ROWS ONLY (available since Oracle 12c).",
    ),
    warn(
      "LIMIT without a unique tie-breaker",
      "If multiple products share the same list_price (like products #4 and #5 at 149.00, or #8 and #9 at 75.00), LIMIT 6 without product_id ASC can flip which product makes the cut on repeated runs.",
    ),
    warn(
      "Deep OFFSET pagination",
      "OFFSET 100000 still scans and discards the first 100,000 sorted rows. For deep UI scrolling, prefer keyset pagination (WHERE product_id > last_seen_id).",
    ),
  ],
  exercises: [
    ex(
      "m01-l3-ex1",
      "predict",
      "Tie-breaker column",
      "Products 4 (Mechanical Keyboard) and 5 (Wireless Dock) both cost 149. Which product_name comes first with ORDER BY list_price DESC, product_id ASC LIMIT 7?",
      "SELECT product_id, product_name, list_price\nFROM products\nORDER BY list_price DESC, product_id ASC\nLIMIT 7;",
      `product_id | product_name            | list_price
-----------+-------------------------+-----------
         1 | Pro Laptop 14           |       1299
         3 | 4K USB-C Monitor        |        499
         6 | Ergonomic Desk Chair    |        380
         2 | Noise-Cancel Headphones |        249
         7 | Standing Desk Converter |        220
         4 | Mechanical Keyboard     |        149
         5 | Wireless Dock           |        149`,
      ["When list_price ties at 149, the secondary sort column product_id ASC decides."],
      "SELECT product_id, product_name, list_price\nFROM products\nORDER BY list_price DESC, product_id ASC\nLIMIT 7;",
      "product_id 4 sorts strictly before 5 on any tie at 149, guaranteeing reproducible reports.",
    ),
    ex(
      "m01-l3-ex2",
      "fix",
      "Oracle row limit",
      "Fix this query so it works cleanly in Oracle 12c+ (and PostgreSQL too) instead of using LIMIT.",
      "SELECT product_name, list_price\nFROM products\nORDER BY list_price DESC, product_id ASC\nLIMIT 5;",
      `product_name            | list_price
------------------------+-----------
Pro Laptop 14           |       1299
4K USB-C Monitor        |        499
Ergonomic Desk Chair    |        380
Noise-Cancel Headphones |        249
Standing Desk Converter |        220`,
      ["Replace LIMIT 5 with ANSI FETCH FIRST 5 ROWS ONLY."],
      "SELECT product_name, list_price\nFROM products\nORDER BY list_price DESC, product_id ASC\nFETCH FIRST 5 ROWS ONLY;",
      "ANSI FETCH FIRST 5 ROWS ONLY works natively in Oracle 12c+ and PostgreSQL.",
    ),
    ex(
      "m01-l3-ex3",
      "complete",
      "Top Electronics",
      "Complete this PostgreSQL/MySQL query to return the top 3 Electronics products by list_price.",
      "SELECT product_id, product_name, list_price\nFROM products\nWHERE category = 'Electronics'\nORDER BY list_price DESC, product_id ASC\n___ 3;",
      `product_id | product_name            | list_price
-----------+-------------------------+-----------
         1 | Pro Laptop 14           |       1299
         3 | 4K USB-C Monitor        |        499
         2 | Noise-Cancel Headphones |        249`,
      ["Use LIMIT in PostgreSQL/MySQL."],
      "SELECT product_id, product_name, list_price\nFROM products\nWHERE category = 'Electronics'\nORDER BY list_price DESC, product_id ASC\nLIMIT 3;",
      "LIMIT sits at the very end after ORDER BY.",
    ),
    ex(
      "m01-l3-ex4",
      "build",
      "5 most recent orders",
      "Write a query returning order_id and order_date for the 5 most recent ShopNova orders, tie-broken by order_id DESC.",
      "SELECT order_id, order_date\nFROM orders\nORDER BY ___;",
      `order_id | order_date
---------+-----------
    5018 | 2025-03-29
    5017 | 2025-03-15
    5016 | 2025-03-08
    5015 | 2025-03-02
    5014 | 2025-02-20`,
      ["Sort ORDER BY order_date DESC, order_id DESC and cap at 5 rows."],
      "SELECT order_id, order_date\nFROM orders\nORDER BY order_date DESC, order_id DESC\nLIMIT 5;",
      "Sorting by order_date DESC puts March 2025 first, with order_id DESC breaking any same-day ties.",
    ),
    ex(
      "m01-l3-ex5",
      "build",
      "Pagination with OFFSET",
      "Return page 2 of products (rows 6–10) sorted by product_id ASC using LIMIT and OFFSET.",
      "SELECT product_id, product_name\nFROM products\nORDER BY product_id ASC ___;",
      `product_id | product_name           
-----------+------------------------
         6 | Ergonomic Desk Chair   
         7 | Standing Desk Converter
         8 | LED Task Lamp          
         9 | Bamboo Monitor Stand   
        10 | Hardcover Notebook Set `,
      ["Skip the first 5 rows with OFFSET 5 and take the next 5 with LIMIT 5."],
      "SELECT product_id, product_name\nFROM products\nORDER BY product_id ASC\nLIMIT 5 OFFSET 5;",
      "LIMIT 5 OFFSET 5 skips products 1–5 and returns rows 6–10.",
    ),
    ex(
      "m01-l3-ex6",
      "challenge",
      "ANSI portable Top-N",
      "Write the Top-5 highest-total orders query using ANSI FETCH FIRST syntax (portable between PostgreSQL and Oracle).",
      "SELECT order_id, order_total\nFROM orders\nORDER BY ___;",
      `order_id | order_total
---------+------------
    5001 |        1299
    5014 |         799
    5008 |         648
    5010 |         523
    5004 |         499`,
      ["Order by order_total DESC, order_id ASC.", "End with FETCH FIRST 5 ROWS ONLY."],
      "SELECT order_id, order_total\nFROM orders\nORDER BY order_total DESC, order_id ASC\nFETCH FIRST 5 ROWS ONLY;",
      "FETCH FIRST N ROWS ONLY is ANSI SQL and runs cleanly in both PostgreSQL and Oracle 12c+.",
    ),
  ],
  takeaways: [
    "Use LIMIT / OFFSET in PostgreSQL and MySQL; use OFFSET ... FETCH FIRST in Oracle (and PostgreSQL).",
    "Never ship Top-N queries without a unique secondary tie-breaker column in ORDER BY.",
  ],
  references: [
    {
      title: "PostgreSQL LIMIT and OFFSET",
      author: "PostgreSQL Global Development Group",
      url: "https://www.postgresql.org/docs/16/queries-limit.html",
      note: "Why LIMIT without ORDER BY is non-deterministic.",
    },
    {
      title: "Oracle Row Limiting Clause (FETCH FIRST)",
      author: "Oracle Corporation",
      url: "https://docs.oracle.com/en/database/oracle/oracle-database/23/sqlrf/SELECT.html",
      note: "Syntax for ONLY and WITH TIES in Oracle SQL.",
    },
  ],
  next: {
    id: "m01-null-basics",
    connection: "Master SQL's three-valued logic so NULLs never break your exclusions or NOT IN filters.",
  },
});
