import { lesson, part, p, sql, sqlTabs, table, under, warn, h3, ex } from "./_kit.js";

export default lesson({
  id: "m06-full-join-orphans",
  number: 17,
  module: 5,
  title: "FULL JOIN and two-sided orphans",
  subtitle: "Comparing two tables symmetrically to surface unmatched rows on either side.",
  minutes: 15,
  introduction:
    "Finance reconciles ShopNova's orders table against order_items nightly. Order 5018 (99, pending) has zero line items, while item 9025 (75) references missing order 9999! FULL OUTER JOIN reveals both integrity failures in a single query.",
  objectives: [
    "Retain matched rows plus unmatched rows from both left and right tables with FULL OUTER JOIN",
    "Filter exclusively to mismatched orphans using COALESCE and IS NULL checks",
    "Emulate FULL OUTER JOIN cleanly in MySQL 8.0 with LEFT JOIN UNION ALL unmatched RIGHT JOIN",
  ],
  parts: [
    part("full-join", "Two-sided reconciliation", "1. Finding orphans on both sides at once", [
      p(
        "While LEFT JOIN keeps left-side rows only, FULL OUTER JOIN (shortened to FULL JOIN) preserves unmatched rows from BOTH sides—padding missing columns with NULL. Filtering WHERE left.id IS NULL OR right.id IS NULL surfaces every broken reference cleanly:",
      ),
      table(
        ["FULL OUTER JOIN support", "Orphan emulation"],
        ["PostgreSQL", "Native FULL JOIN / FULL OUTER JOIN", "Standard WHERE a.id IS NULL OR b.id IS NULL"],
        ["Oracle 19c/23ai", "Native FULL OUTER JOIN", "Standard WHERE a.id IS NULL OR b.id IS NULL"],
        ["MySQL 8.0+", "NOT supported natively!", "LEFT JOIN ... UNION ALL RIGHT JOIN WHERE left.id IS NULL"],
      ),
      sqlTabs(
        sql(
          `SELECT COALESCE(o.order_id, oi.order_id) AS order_id,
       CASE
         WHEN oi.order_id IS NULL THEN 'order_without_items'
         WHEN o.order_id IS NULL THEN 'item_without_order'
       END AS audit_issue,
       o.order_total,
       oi.line_total
FROM orders o
FULL OUTER JOIN order_items oi ON oi.order_id = o.order_id
WHERE o.order_id IS NULL OR oi.order_id IS NULL
ORDER BY order_id;`,
          {
            output: `order_id | audit_issue         | order_total | line_total
---------+---------------------+-------------+-----------
    5018 | order_without_items |          99 | NULL      
    9999 | item_without_order  | NULL        |         75`,
          },
        ),
        sql(
          `SELECT o.order_id AS order_id,
       'order_without_items' AS audit_issue,
       o.order_total,
       NULL AS line_total
FROM orders o
LEFT JOIN order_items oi ON oi.order_id = o.order_id
WHERE oi.order_id IS NULL
UNION ALL
SELECT oi.order_id AS order_id,
       'item_without_order' AS audit_issue,
       NULL AS order_total,
       oi.line_total
FROM orders o
RIGHT JOIN order_items oi ON oi.order_id = o.order_id
WHERE o.order_id IS NULL
ORDER BY 1;`,
        ),
        sql(
          `SELECT COALESCE(o.order_id, oi.order_id) AS order_id,
       CASE
         WHEN oi.order_id IS NULL THEN 'order_without_items'
         WHEN o.order_id IS NULL THEN 'item_without_order'
       END AS audit_issue,
       o.order_total,
       oi.line_total
FROM orders o
FULL OUTER JOIN order_items oi ON oi.order_id = o.order_id
WHERE o.order_id IS NULL OR oi.order_id IS NULL
ORDER BY order_id;`,
        ),
      ),
      under("Why MySQL needs UNION ALL with an anti-join on one branch", [
        p(
          "In MySQL's emulation, the LEFT JOIN branch already includes all matched rows (if you didn't restrict it) or all left-only rows (when restricted by WHERE right.key IS NULL). Filtering the RIGHT JOIN half with WHERE left.key IS NULL makes the two halves strictly disjoint—so UNION ALL never needs a slow deduplicating sort!",
        ),
      ]),
    ]),
  ],
  mistakes: [
    h3("Common mistakes at this stage"),
    warn(
      "Putting FULL OUTER JOIN into MySQL",
      "MySQL 8.0 does not implement FULL OUTER JOIN and throws SQL syntax error 1064—rewrite it with LEFT JOIN + UNION ALL RIGHT JOIN ... WHERE left.id IS NULL.",
    ),
    warn(
      "Reading o.order_id without COALESCE after FULL JOIN",
      "For right-side orphans like item 9025, o.order_id is NULL while oi.order_id is 9999! Wrap COALESCE(o.order_id, oi.order_id) in SELECT so you don't display blank IDs.",
    ),
  ],
  exercises: [
    ex(
      "m06-l1-ex1",
      "predict",
      "FULL JOIN count on daily feeds",
      "Daily_orders covers 2025-01-01..2025-01-08 (8 days), while daily_summary covers 2025-01-10..2025-01-13 (4 non-overlapping days). How many rows does daily_orders FULL OUTER JOIN daily_summary return?",
      "SELECT COUNT(*) AS combined_days\nFROM daily_orders d\nFULL OUTER JOIN daily_summary s ON s.summary_date = d.day;",
      `combined_days
-------------
           12`,
      ["When zero keys overlap between 8 rows and 4 rows, every row stays unpaired: 8 + 4 = 12."],
      "SELECT COUNT(*) AS combined_days\nFROM daily_orders d\nFULL OUTER JOIN daily_summary s ON s.summary_date = d.day;",
      "Since Jan 1–8 and Jan 10–13 share no matching dates, FULL OUTER JOIN emits all 8 left-only days plus all 4 right-only days = 12 rows.",
    ),
    ex(
      "m06-l1-ex2",
      "fix",
      "MySQL FULL JOIN orphan emulation",
      "MySQL throws a syntax error on FULL OUTER JOIN. Rewrite this ShopNova orphan query for MySQL using LEFT JOIN and UNION ALL RIGHT JOIN.",
      "SELECT COALESCE(o.order_id, oi.order_id) AS order_id\nFROM orders o\nFULL OUTER JOIN order_items oi ON oi.order_id = o.order_id\nWHERE o.order_id IS NULL OR oi.order_id IS NULL\nORDER BY order_id;",
      `order_id
--------
    5018
    9999`,
      ["Left branch keeps orders with WHERE oi.order_id IS NULL.", "Right branch keeps items with WHERE o.order_id IS NULL, stacked via UNION ALL.", "Sort combined UNION output using positional ORDER BY 1."],
      "SELECT o.order_id AS order_id\nFROM orders o\nLEFT JOIN order_items oi ON oi.order_id = o.order_id\nWHERE oi.order_id IS NULL\nUNION ALL\nSELECT oi.order_id AS order_id\nFROM orders o\nRIGHT JOIN order_items oi ON oi.order_id = o.order_id\nWHERE o.order_id IS NULL\nORDER BY 1;",
      "Disjoint LEFT and RIGHT anti-joins combined with UNION ALL match FULL OUTER JOIN cleanly in MySQL.",
    ),
    ex(
      "m06-l1-ex3",
      "complete",
      "Filter to orphans only",
      "Complete the WHERE filter after FULL JOIN so only mismatched rows (5018 and 9999) remain.",
      "SELECT o.order_id AS ord_id, oi.order_id AS item_ord_id\nFROM orders o\nFULL OUTER JOIN order_items oi ON oi.order_id = o.order_id\nWHERE ___\nORDER BY COALESCE(o.order_id, oi.order_id);",
      `ord_id | item_ord_id
-------+------------
  5018 | NULL       
NULL   |        9999`,
      ["Keep rows where either o.order_id IS NULL or oi.order_id IS NULL."],
      "SELECT o.order_id AS ord_id, oi.order_id AS item_ord_id\nFROM orders o\nFULL OUTER JOIN order_items oi ON oi.order_id = o.order_id\nWHERE o.order_id IS NULL OR oi.order_id IS NULL\nORDER BY COALESCE(o.order_id, oi.order_id);",
      "Matched orders have non-NULL IDs on both sides, so testing IS NULL on either side isolates only discrepancies.",
    ),
    ex(
      "m06-l1-ex4",
      "build",
      "Classify both orphan sides",
      "Return the surviving order_id via COALESCE and label each discrepancy as 'order_without_items' or 'item_without_order'.",
      "SELECT COALESCE(o.order_id, oi.order_id) AS order_id,\n       ___ AS issue\nFROM orders o\nFULL OUTER JOIN order_items oi ON oi.order_id = o.order_id\nWHERE o.order_id IS NULL OR oi.order_id IS NULL\nORDER BY order_id;",
      `order_id | issue              
---------+--------------------
    5018 | order_without_items
    9999 | item_without_order `,
      ["Use CASE WHEN oi.order_id IS NULL THEN 'order_without_items' ELSE 'item_without_order' END."],
      "SELECT COALESCE(o.order_id, oi.order_id) AS order_id,\n       CASE\n         WHEN oi.order_id IS NULL THEN 'order_without_items'\n         ELSE 'item_without_order'\n       END AS issue\nFROM orders o\nFULL OUTER JOIN order_items oi ON oi.order_id = o.order_id\nWHERE o.order_id IS NULL OR oi.order_id IS NULL\nORDER BY order_id;",
      "Labels turn cryptic NULL columns into actionable exception reports for ops teams.",
    ),
    ex(
      "m06-l1-ex5",
      "build",
      "Count discrepancy rows",
      "Count the total number of mismatched orphan records between orders and order_items using FULL OUTER JOIN.",
      "SELECT COUNT(*) AS orphan_count\nFROM orders o\nFULL OUTER JOIN order_items oi ON ___\nWHERE ___;",
      `orphan_count
------------
           2`,
      ["Join ON oi.order_id = o.order_id and filter WHERE o.order_id IS NULL OR oi.order_id IS NULL."],
      "SELECT COUNT(*) AS orphan_count\nFROM orders o\nFULL OUTER JOIN order_items oi ON oi.order_id = o.order_id\nWHERE o.order_id IS NULL OR oi.order_id IS NULL;",
      "Daily pipeline assertions pass only when orphan_count = 0 (ShopNova currently flags 2 anomalies: 5018 and 9999).",
    ),
    ex(
      "m06-l1-ex6",
      "challenge",
      "Side-by-side daily revenue reconciliation",
      "Compare daily_orders (Jan 1–8) vs daily_summary (Jan 10–13) side by side using FULL OUTER JOIN on summary_date = day, ordering by COALESCE(d.day, s.summary_date) LIMIT 6.",
      "SELECT COALESCE(d.day, s.summary_date) AS dt,\n       d.daily_orders,\n       s.total_orders AS summary_orders\nFROM daily_orders d\nFULL OUTER JOIN daily_summary s ON ___\nORDER BY dt\nLIMIT 6;",
      `dt         | daily_orders | summary_orders
-----------+--------------+---------------
2025-01-01 |           10 | NULL          
2025-01-02 |           14 | NULL          
2025-01-03 |           12 | NULL          
2025-01-04 |           18 | NULL          
2025-01-05 |           16 | NULL          
2025-01-06 |           20 | NULL          `,
      ["Join ON s.summary_date = d.day and use COALESCE(d.day, s.summary_date) for sorting."],
      "SELECT COALESCE(d.day, s.summary_date) AS dt,\n       d.daily_orders,\n       s.total_orders AS summary_orders\nFROM daily_orders d\nFULL OUTER JOIN daily_summary s ON s.summary_date = d.day\nORDER BY dt\nLIMIT 6;",
      "FULL OUTER JOIN + COALESCE cleanly aligns two non-overlapping telemetry feeds onto one timeline.",
    ),
  ],
  takeaways: [
    "FULL OUTER JOIN keeps rows unmatched on either side; check IS NULL on both keys to isolate orphans.",
    "Use COALESCE(left.key, right.key) for display and emulate FULL JOIN in MySQL via LEFT JOIN + UNION ALL RIGHT JOIN.",
  ],
  references: [
    {
      title: "PostgreSQL Table Expressions: Joined Tables",
      author: "PostgreSQL Global Development Group",
      url: "https://www.postgresql.org/docs/16/queries-table-expressions.html#QUERIES-JOIN",
      note: "FULL OUTER JOIN matching semantics.",
    },
    {
      title: "MySQL 8.0 UNION Syntax (Emulating FULL OUTER JOIN)",
      author: "Oracle Corporation",
      url: "https://dev.mysql.com/doc/refman/8.0/en/union.html",
      note: "Stacking disjoint outer joins cleanly with UNION ALL.",
    },
  ],
  next: {
    id: "m06-self-joins",
    connection: "Join PeopleOps tables to themselves to report managers, direct reports, and multi-hop hierarchies.",
  },
});
