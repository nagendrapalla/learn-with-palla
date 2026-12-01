import { project, p, sql, sqlTabs } from "./_kit.js";

export default project({
  id: "m11-p02",
  number: 55,
  module: 14,
  projectNo: 7,
  title: "Project 7: Orphaned orders and items reconciliation",
  subtitle: "Surface orders missing line items and items missing parent orders cleanly in a single query.",
  minutes: 20,
  introduction:
    "Data engineering runs automated integrity checks each night comparing ShopNova's `orders` header table against `order_items`. Build a symmetrical audit revealing both order 5018 (pending with 0 items) and orphan line 9025 (referencing missing order 9999).",
  objectives: [
    "Implement symmetrical orphan filtering via `FULL OUTER JOIN` in PostgreSQL & Oracle",
    "Emulate `FULL OUTER JOIN` accurately in MySQL 8.0 via `LEFT JOIN ... UNION ALL RIGHT JOIN`",
    "Coalesce mismatched IDs and display missing dollar amounts cleanly",
  ],
  plan: [
    p("Revisit FULL JOIN reconciliation and MySQL emulation patterns:"),
    {
      type: "pages",
      ids: ["m06-full-join-orphans", "m07-set-operations"],
      notes: [
        "Use `WHERE o.order_id IS NULL OR oi.order_id IS NULL` with `COALESCE`.",
        "Stack disjoint anti-joins via `UNION ALL` in MySQL.",
      ],
    },
  ],
  project: {
    title: "Detect both sides of referential integrity drift between orders and order_items",
    goal: "Return every discrepant order_id, an explicit `issue` label (`'order_without_items'` or `'item_without_order'`), and the orphaned dollar amount.",
    requirements: [
      "Catch left-only orphans (`orders` absent in `order_items`: 5018)",
      "Catch right-only orphans (`order_items` missing from `orders`: 9999)",
      "Coalesce `order_id` and dollar variance (`COALESCE(o.order_total, oi.line_total)`)",
      "Provide valid SQL for PostgreSQL/Oracle (`FULL OUTER JOIN`) and MySQL (`LEFT JOIN ... UNION ALL RIGHT JOIN`)",
    ],
    steps: [
      "Write `FULL OUTER JOIN order_items oi ON oi.order_id = o.order_id` in PostgreSQL/Oracle.",
      "Filter `WHERE o.order_id IS NULL OR oi.order_id IS NULL`.",
      "Add CASE classification and sort by `order_id ASC` (remember positional `ORDER BY 1` for UNION ALL in MySQL/SQLite).",
    ],
    starter: {
      filename: "p07_orphan_reconciliation.sql",
      code: `SELECT COALESCE(o.order_id, oi.order_id) AS order_id,
       CASE
         WHEN oi.order_id IS NULL THEN 'order_without_items'
         ELSE 'item_without_order'
       END AS issue,
       COALESCE(o.order_total, oi.line_total) AS orphan_amount
FROM orders o
FULL OUTER JOIN order_items oi ON ___
WHERE ___
ORDER BY order_id;`,
    },
    stretch: [
      "Extend the check across `orders` vs `returns` or add `order_item_id` when `'item_without_order'` fires.",
      "Compute a single boolean pipeline-health column `orphan_count = 0` inside an outer monitoring wrapper.",
    ],
    solution: sqlTabs(
      sql(
        `SELECT COALESCE(o.order_id, oi.order_id) AS order_id,
       CASE
         WHEN oi.order_id IS NULL THEN 'order_without_items'
         ELSE 'item_without_order'
       END AS issue,
       COALESCE(o.order_total, oi.line_total) AS orphan_amount
FROM orders o
FULL OUTER JOIN order_items oi ON oi.order_id = o.order_id
WHERE o.order_id IS NULL OR oi.order_id IS NULL
ORDER BY order_id;`,
        {
          filename: "p07_orphan_reconciliation.sql",
          output: `order_id | issue               | orphan_amount
---------+---------------------+--------------
    5018 | order_without_items |            99
    9999 | item_without_order  |            75`,
        },
      ),
      sql(
        `SELECT o.order_id AS order_id,
       'order_without_items' AS issue,
       o.order_total AS orphan_amount
FROM orders o
LEFT JOIN order_items oi ON oi.order_id = o.order_id
WHERE oi.order_id IS NULL
UNION ALL
SELECT oi.order_id AS order_id,
       'item_without_order' AS issue,
       oi.line_total AS orphan_amount
FROM orders o
RIGHT JOIN order_items oi ON oi.order_id = o.order_id
WHERE o.order_id IS NULL
ORDER BY 1;`,
        { filename: "p07_orphan_reconciliation.sql" },
      ),
      sql(
        `SELECT COALESCE(o.order_id, oi.order_id) AS order_id,
       CASE
         WHEN oi.order_id IS NULL THEN 'order_without_items'
         ELSE 'item_without_order'
       END AS issue,
       COALESCE(o.order_total, oi.line_total) AS orphan_amount
FROM orders o
FULL OUTER JOIN order_items oi ON oi.order_id = o.order_id
WHERE o.order_id IS NULL OR oi.order_id IS NULL
ORDER BY order_id;`,
        { filename: "p07_orphan_reconciliation.sql" },
      ),
    ),
    solutionNote:
      "Immediately explains why raw `SUM(order_total) = 6,390` differs from joined items `6,291` (`99` pending order 5018 lacks items while `75` item 9025 points to missing order 9999).",
  },
  extend: [
    "Alert data ops automatically whenever `COUNT(*) > 0` in your warehouse DQ test suite.",
  ],
  takeaways: [
    "FULL OUTER JOIN + IS NULL checks pinpoint missing keys from both directions cleanly.",
    "Always know the disjoint LEFT + RIGHT UNION ALL fallback when working on MySQL 8.0.",
  ],
  references: [
    {
      title: "PostgreSQL OUTER JOINS",
      author: "PostgreSQL Global Development Group",
      url: "https://www.postgresql.org/docs/16/queries-table-expressions.html#QUERIES-JOIN",
      note: "FULL OUTER JOIN semantics.",
    },
  ],
  next: {
    id: "m11-p03",
    connection: "Move on to Project 8 to build a recursive PeopleOps org-chart traversal with cycle protection.",
  },
});
