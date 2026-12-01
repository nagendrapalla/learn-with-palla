import { interview, qa } from "./_kit.js";

export default interview({
  id: "m06-interview",
  module: 16,
  topicModule: 5,
  title: "Interview questions: Advanced Joins and Grain",
  about: "FULL OUTER JOIN, self-joins, anti-joins with NOT EXISTS, and calendar-spine fan-out fixes",
  introduction:
    "Intermediate interviews focus heavily on symmetrical reconciliation (`FULL JOIN`), traversing org charts (`self-joins`), avoiding NULL landmines (`NOT EXISTS`), and fixing Cartesian fan-out across date spines and child tables.",
  basic: [
    qa(
      "basic",
      "When do analysts reach for `FULL OUTER JOIN` in production pipelines?",
      [
        "During nightly source-to-target reconciliation or auditing unmatched foreign keys on BOTH sides at once—for example catching ShopNova order 5018 (missing items) alongside item 9025 (missing parent order 9999) in one scan.",
      ],
      "SELECT COALESCE(o.order_id, oi.order_id) AS order_id,\n       CASE WHEN oi.order_id IS NULL THEN 'order_without_items' ELSE 'item_without_order' END AS issue\nFROM orders o\nFULL OUTER JOIN order_items oi ON oi.order_id = o.order_id\nWHERE o.order_id IS NULL OR oi.order_id IS NULL;",
    ),
    qa(
      "basic",
      "How do you implement `FULL OUTER JOIN` cleanly in MySQL 8.0?",
      [
        "MySQL lacks `FULL OUTER JOIN`, so combine a `LEFT JOIN` finding matched + left-only rows (or `WHERE right.id IS NULL`) with a `RIGHT JOIN ... WHERE left.id IS NULL` stacked via `UNION ALL`.",
      ],
    ),
    qa(
      "basic",
      "What makes a self-join query valid in SQL?",
      [
        "Giving the same table two distinct aliases (like `employees e LEFT JOIN employees m ON m.employee_id = e.manager_id`) so SQL resolves child rows against parent rows on the same output line.",
      ],
    ),
    qa(
      "basic",
      "Why prefer `NOT EXISTS` over `NOT IN` when writing an anti-join?",
      [
        "A single NULL in the `NOT IN` list makes the predicate return UNKNOWN across every row—returning zero rows! `NOT EXISTS` checks match existence per row safely and ignores unmatched NULLs.",
      ],
      "SELECT p.product_id, p.product_name\nFROM products p\nWHERE NOT EXISTS (\n  SELECT 1 FROM order_items oi WHERE oi.product_id = p.product_id\n);",
    ),
    qa(
      "basic",
      "Why keep `LEFT JOIN` (rather than `INNER JOIN`) when building org charts via self-joins?",
      [
        "Top-level executives and CEOs have `manager_id IS NULL`—an INNER self-join deletes root leaders silently from headcount reports.",
      ],
    ),
  ],
  intermediate: [
    qa(
      "intermediate",
      "What happens if you omit the correlation predicate inside `WHERE NOT EXISTS (SELECT 1 FROM orders)`?",
      [
        "An uncorrelated EXISTS evaluates strictly against the entire `orders` table: as soon as ANY order exists anywhere in the table, `EXISTS` returns TRUE so `NOT EXISTS` returns ZERO customers.",
      ],
    ),
    qa(
      "intermediate",
      "How do PostgreSQL, MySQL, and Oracle generate gapless calendar spines before left-joining sparse orders?",
      [
        "PostgreSQL calls `generate_series(start_date, end_date, INTERVAL '1 day')::date`, MySQL 8 builds a recursive date CTE (`WITH RECURSIVE`), and Oracle selects `start_date + LEVEL - 1 FROM dual CONNECT BY LEVEL <= N`.",
      ],
    ),
    qa(
      "intermediate",
      "When building net revenue (`gross_items - refunds`), why shouldn't you join `orders -> order_items -> returns` raw before summing?",
      [
        "Joining two separate 1-to-many child tables to the same parent multiplies rows `M x K`: an order with 3 line items and 1 refund subtracts the refund 3 times! Aggregate both children down to order (or product) grain in independent CTEs BEFORE joining.",
      ],
      "WITH items AS (SELECT order_id, SUM(line_total) AS gross FROM order_items GROUP BY order_id),\n     ret AS (SELECT order_id, SUM(refund_amount) AS refunds FROM returns GROUP BY order_id)\nSELECT i.order_id, i.gross - COALESCE(r.refunds, 0) AS net\nFROM items i\nLEFT JOIN ret r ON r.order_id = i.order_id\nWHERE i.order_id = 5014;",
    ),
    qa(
      "intermediate",
      "In MySQL's `LEFT JOIN ... UNION ALL RIGHT JOIN` FULL JOIN emulation, why is `UNION ALL` safe without causing duplicate rows?",
      [
        "Because the second half filters strictly `WHERE left_table.key IS NULL`—making the two sets mathematically disjoint so no matched row ever prints twice and `UNION`'s sort cost disappears.",
      ],
    ),
  ],
  advanced: [
    qa(
      "advanced",
      "Does writing `SELECT *` vs `SELECT 1` inside `WHERE EXISTS (...)` hurt performance or risk division-by-zero?",
      [
        "SELECT columns inside `EXISTS` are ignored for projections cleanly across PostgreSQL, MySQL, and Oracle—yet avoid expressions inside SELECT like `SELECT 1/0` or ambiguous subqueries that confuse reviewers; stick to `SELECT 1` by convention.",
      ],
    ),
    qa(
      "advanced",
      "Suppose after `cal LEFT JOIN orders` you add `WHERE o.status = 'shipped'` to show daily shipped revenue on a gapless spine. Why does Jan 13 vanish?",
      [
        "Filtering right-table `o.status = 'shipped'` inside WHERE wipes out zero-order days (`NULL = 'shipped' -> UNKNOWN`). Move `AND o.status = 'shipped'` into the `LEFT JOIN ... ON` clause and count `COUNT(o.order_id)`!",
      ],
    ),
    qa(
      "advanced",
      "If you run `SELECT o.order_id FROM orders o FULL JOIN order_items oi ...` without `COALESCE(o.order_id, oi.order_id)`, why does item 9025 hide its ID?",
      [
        "Right-only orphans leave every left-table column NULL—using `o.order_id` renders blank NULL instead of `9999` until wrapped in `COALESCE(o.order_id, oi.order_id)`.",
      ],
    ),
  ],
  takeaways: [
    "Pre-aggregate independent children before joining to stop M:N Cartesian inflation.",
    "Always pair calendar spines with COUNT(right.id) and NOT EXISTS instead of NOT IN.",
  ],
  references: [
    { title: "PostgreSQL generate_series Reference", author: "PostgreSQL Global Development Group", url: "https://www.postgresql.org/docs/16/functions-srf.html", note: "Contiguous date and integer series." },
  ],
  next: {
    id: "m07-interview",
    connection: "Move on to Module 6 interview questions on scalar/correlated subqueries, derived tables, and UNION vs EXCEPT.",
  },
});
