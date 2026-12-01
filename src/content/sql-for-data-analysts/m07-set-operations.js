import { lesson, part, p, sql, sqlTabs, table, under, warn, h3, ex } from "./_kit.js";

export default lesson({
  id: "m07-set-operations",
  number: 24,
  module: 6,
  title: "UNION, INTERSECT, and EXCEPT (MINUS)",
  subtitle: "Stacking result sets vertically, finding overlapping entities, and comparing query diffs across dialects.",
  minutes: 15,
  introduction:
    "Joins combine tables side by side; set operations stack query outputs top to bottom. Analysts rely on UNION ALL to merge historical snapshots cleanly and EXCEPT / MINUS to find customers who bought Electronics but never Home goods.",
  objectives: [
    "Avoid unnecessary DISTINCT overhead by defaulting to UNION ALL over UNION",
    "Find shared keys cleanly via INTERSECT and set differences via EXCEPT / Oracle MINUS",
    "Apply schema symmetry rules (same column count, compatible types, ORDER BY at the very end)",
  ],
  parts: [
    part("set-ops", "Stacking & set diffs", "1. UNION ALL vs UNION, INTERSECT, and EXCEPT/MINUS", [
      p(
        "Every branch in a set operation must output the same number of columns with compatible types, and column names are taken strictly from the FIRST query:",
      ),
      table(
        ["Keeps duplicates?", "PostgreSQL / MySQL 8.0.31+", "Oracle 19c/23ai"],
        ["UNION ALL", "Yes (fastest)", "UNION ALL", "UNION ALL"],
        ["UNION", "No (sorts & deduplicates)", "UNION", "UNION"],
        ["INTERSECT", "Overlap only", "INTERSECT", "INTERSECT"],
        ["Difference (A - B)", "In A but not B", "EXCEPT", "MINUS"],
      ),
      sqlTabs(
        sql(
          `SELECT customer_id FROM orders WHERE order_date < DATE '2025-01-01'
EXCEPT
SELECT customer_id FROM orders WHERE order_date >= DATE '2025-01-01'
ORDER BY customer_id;`,
          {
            output: `(0 rows)`,
          },
        ),
        sql(
          `SELECT customer_id FROM orders WHERE order_date < '2025-01-01'
INTERSECT
SELECT customer_id FROM orders WHERE order_date >= '2025-01-01'
ORDER BY customer_id;`,
          {
            output: `customer_id
-----------
        101
        102
        104`,
          },
        ),
        sql(
          `SELECT customer_id FROM orders WHERE order_date < DATE '2025-01-01'
MINUS
SELECT customer_id FROM orders WHERE order_date >= DATE '2025-01-01'
ORDER BY customer_id;`,
        ),
      ),
      under("Every 2024 buyer came back in 2025!", [
        p(
          "Look at what EXCEPT revealed above: Ava Chen (101), Liam Brooks (102), and Maya Lin (104) all placed orders in December 2024 AND returned in Q1 2025—so A EXCEPT B returns (0 rows), while A INTERSECT B returns 101, 102, and 104!",
        ),
      ]),
    ]),
  ],
  mistakes: [
    h3("Common mistakes at this stage"),
    warn(
      "Putting ORDER BY on the first SELECT branch",
      "A single ORDER BY sits at the VERY END of the final query. Putting ORDER BY between UNION branches throws a syntax error unless wrapped in parentheses.",
    ),
    warn(
      "Using EXCEPT inside Oracle 19c or older MySQL 8.0.19",
      "Oracle 19c requires MINUS; MySQL added INTERSECT and EXCEPT in version 8.0.31 (previously requiring EXISTS/NOT EXISTS).",
    ),
  ],
  exercises: [
    ex(
      "m07-l4-ex1",
      "predict",
      "UNION vs UNION ALL speed and row count",
      "ShopNova daily_orders (Jan 1–8) has 8 rows and daily_summary (Jan 10–13) has 4 rows. If we instead stack customer_id from December 2024 orders (3 rows) with January 2025 orders (7 rows) via UNION vs UNION ALL, what are the two row counts?",
      "SELECT COUNT(*) AS union_all_rows FROM (\n  SELECT customer_id FROM orders WHERE order_date < DATE '2025-01-01'\n  UNION ALL\n  SELECT customer_id FROM orders WHERE order_date >= DATE '2025-01-01' AND order_date < DATE '2025-02-01'\n) a;",
      `union_all_rows
--------------
            10`,
      ["3 rows + 7 rows = 10 rows without sorting; UNION would deduplicate overlapping IDs (101, 102, 104) down to 5."],
      "SELECT COUNT(*) AS union_all_rows FROM (\n  SELECT customer_id FROM orders WHERE order_date < DATE '2025-01-01'\n  UNION ALL\n  SELECT customer_id FROM orders WHERE order_date >= DATE '2025-01-01' AND order_date < DATE '2025-02-01'\n) a;",
      "UNION ALL simply appends 3 + 7 = 10 rows in linear time without paying for a deduplicating sort.",
    ),
    ex(
      "m07-l4-ex2",
      "fix",
      "Compare Electronics vs Home buyers (EXCEPT vs MINUS)",
      "Fix this query to use Oracle 19c MINUS (or PostgreSQL/MySQL EXCEPT) to find customer_ids who bought 'Electronics' products but NEVER bought 'Home' products! (In our ShopNova SQL runner, test using EXCEPT.)",
      "SELECT o.customer_id\nFROM orders o\nJOIN order_items oi ON oi.order_id = o.order_id\nJOIN products p ON p.product_id = oi.product_id\nWHERE p.category = 'Electronics'\n-- Swap MINUS (Oracle) / EXCEPT (PG/MySQL/SQLite)\nEXCEPT_OR_MINUS\nSELECT o.customer_id\nFROM orders o\nJOIN order_items oi ON oi.order_id = o.order_id\nJOIN products p ON p.product_id = oi.product_id\nWHERE p.category = 'Home'\nORDER BY customer_id;",
      `customer_id
-----------
        102
        105
        112
        118`,
      ["In PostgreSQL, MySQL 8.0.31+, and SQLite write EXCEPT (and substitute MINUS in Oracle 19c)."],
      "SELECT o.customer_id\nFROM orders o\nINNER JOIN order_items oi ON oi.order_id = o.order_id\nINNER JOIN products p ON p.product_id = oi.product_id\nWHERE p.category = 'Electronics'\nEXCEPT\nSELECT o.customer_id\nFROM orders o\nINNER JOIN order_items oi ON oi.order_id = o.order_id\nINNER JOIN products p ON p.product_id = oi.product_id\nWHERE p.category = 'Home'\nORDER BY customer_id;",
      "Customers 101, 104, and 108 bought both Electronics and Home; customers 102, 105, 112, and 118 bought Electronics only.",
    ),
    ex(
      "m07-l4-ex3",
      "complete",
      "Customers who bought both Electronics AND Home",
      "Complete the set operation to find customer_ids who purchased from BOTH 'Electronics' and 'Home'.",
      "SELECT o.customer_id\nFROM orders o JOIN order_items oi ON oi.order_id = o.order_id JOIN products p ON p.product_id = oi.product_id\nWHERE p.category = 'Electronics'\n___\nSELECT o.customer_id\nFROM orders o JOIN order_items oi ON oi.order_id = o.order_id JOIN products p ON p.product_id = oi.product_id\nWHERE p.category = 'Home'\nORDER BY customer_id;",
      `customer_id
-----------
        101
        104
        108`,
      ["Use INTERSECT to return keys present in both result sets."],
      "SELECT o.customer_id\nFROM orders o INNER JOIN order_items oi ON oi.order_id = o.order_id INNER JOIN products p ON p.product_id = oi.product_id\nWHERE p.category = 'Electronics'\nINTERSECT\nSELECT o.customer_id\nFROM orders o INNER JOIN order_items oi ON oi.order_id = o.order_id INNER JOIN products p ON p.product_id = oi.product_id\nWHERE p.category = 'Home'\nORDER BY customer_id;",
      "Ava Chen (101), Maya Lin (104), and Priya Nair (108) crossed over into both Electronics and Home.",
    ),
    ex(
      "m07-l4-ex4",
      "build",
      "Stack 2024 and Q1 2025 telemetry cleanly",
      "Stack daily_orders (8 rows) and daily_summary (4 rows) into one unified daily ledger (dt, orders) using UNION ALL, sorted by dt LIMIT 6.",
      "SELECT day AS dt, daily_orders AS orders\nFROM daily_orders\n___\nSELECT summary_date, total_orders\nFROM daily_summary\nORDER BY dt\nLIMIT 6;",
      `dt         | orders
-----------+-------
2025-01-01 |     10
2025-01-02 |     14
2025-01-03 |     12
2025-01-04 |     18
2025-01-05 |     16
2025-01-06 |     20`,
      ["Use UNION ALL—no deduplicating sort needed because dates do not overlap."],
      "SELECT day AS dt, daily_orders AS orders\nFROM daily_orders\nUNION ALL\nSELECT summary_date, total_orders\nFROM daily_summary\nORDER BY dt\nLIMIT 6;",
      "Column names (dt, orders) come strictly from the first SELECT, and UNION ALL combines all 12 rows cleanly.",
    ),
    ex(
      "m07-l4-ex5",
      "build",
      "Align unequal columns with NULL padding",
      "Daily_orders tracks revenue while daily_summary tracks shipped_orders. Combine both tables into (dt, orders, revenue, shipped_orders) using NULL placeholders sorted by dt DESC LIMIT 6.",
      "SELECT day AS dt, daily_orders AS orders, revenue, ___ AS shipped_orders\nFROM daily_orders\nUNION ALL\nSELECT summary_date, total_orders, ___, shipped_orders\nFROM daily_summary\nORDER BY dt DESC\nLIMIT 6;",
      `dt         | orders | revenue | shipped_orders
-----------+--------+---------+---------------
2025-01-13 |     30 | NULL    |             27
2025-01-12 |      0 | NULL    |              0
2025-01-11 |     25 | NULL    |             20
2025-01-10 |     40 | NULL    |             36
2025-01-08 |     17 |    2040 | NULL          
2025-01-07 |     22 |    2640 | NULL          `,
      ["Pad missing columns on each branch with NULL (or CAST(NULL AS NUMERIC) in strict schemas)."],
      "SELECT day AS dt, daily_orders AS orders, revenue, NULL AS shipped_orders\nFROM daily_orders\nUNION ALL\nSELECT summary_date, total_orders, NULL, shipped_orders\nFROM daily_summary\nORDER BY dt DESC\nLIMIT 6;",
      "Padding with NULL ensures both branches match exact column counts and column order.",
    ),
    ex(
      "m07-l4-ex6",
      "challenge",
      "Prove two queries return identical rows",
      "Suppose you refactor a query returning active buyer IDs (`DISTINCT customer_id FROM orders` vs `WHERE EXISTS`). Complete the symmetric set-difference check with EXCEPT to prove zero rows differ.",
      "WITH old_q AS (SELECT DISTINCT customer_id FROM orders),\n     new_q AS (SELECT customer_id FROM customers c WHERE EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.customer_id))\nSELECT customer_id FROM old_q EXCEPT ___\nUNION ALL\nSELECT customer_id FROM new_q EXCEPT ___;",
      "(0 rows)",
      ["Check old_q EXCEPT new_q and new_q EXCEPT old_q (Oracle uses MINUS)."],
      "WITH old_q AS (SELECT DISTINCT customer_id FROM orders),\n     new_q AS (SELECT customer_id FROM customers c WHERE EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.customer_id))\nSELECT customer_id FROM old_q EXCEPT SELECT customer_id FROM new_q\nUNION ALL\nSELECT customer_id FROM new_q EXCEPT SELECT customer_id FROM old_q;",
      "Symmetric set difference returns (0 rows) ONLY when old_q and new_q match row-for-row across the entire table!",
    ),
  ],
  takeaways: [
    "Always pick UNION ALL over UNION unless row deduplication is explicitly required.",
    "Remember Oracle uses MINUS where PostgreSQL and MySQL 8.0.31+ use EXCEPT.",
  ],
  references: [
    {
      title: "PostgreSQL Combining Queries (UNION, INTERSECT, EXCEPT)",
      author: "PostgreSQL Global Development Group",
      url: "https://www.postgresql.org/docs/16/queries-union.html",
      note: "Set operation precedence and column type resolution.",
    },
    {
      title: "Oracle SQL Set Operators (MINUS vs EXCEPT)",
      author: "Oracle Corporation",
      url: "https://docs.oracle.com/en/database/oracle/oracle-database/23/sqlrf/The-UNION-ALL-INTERSECT-MINUS-Operators.html",
      note: "Using MINUS reliably across Oracle versions.",
    },
  ],
  next: {
    id: "m07-review",
    connection: "Review Module 6 with a subquery mini project, real case study, and 15-question quiz.",
  },
});
