import { interview, qa } from "./_kit.js";

export default interview({
  id: "m09-interview",
  module: 16,
  topicModule: 8,
  title: "Interview questions: Window Ranking and Partitions",
  about: "ROW_NUMBER vs RANK vs DENSE_RANK, deduplication, top-N per group, and SQL evaluation order",
  introduction:
    "Questions from Module 8 test whether you distinguish ROW_NUMBER, RANK, and DENSE_RANK cleanly, deduplicate webhook retries safely, and know why WHERE cannot filter a window column directly.",
  basic: [
    qa(
      "basic",
      "How do `ROW_NUMBER()`, `RANK()`, and `DENSE_RANK()` behave differently on ties?",
      [
        "On tied sort values `[100, 100, 80]`: `ROW_NUMBER()` assigns unique `1, 2, 3`; `RANK()` assigns `1, 1, 3` (leaving a gap); `DENSE_RANK()` assigns `1, 1, 2` (never skipping numbers).",
      ],
      "SELECT product_name, list_price,\n       ROW_NUMBER() OVER (ORDER BY list_price DESC, product_id) AS rn,\n       RANK() OVER (ORDER BY list_price DESC) AS rnk,\n       DENSE_RANK() OVER (ORDER BY list_price DESC) AS drnk\nFROM products\nWHERE category = 'Home';",
    ),
    qa(
      "basic",
      "How does `GROUP BY` change the output row count differently from a window function (`OVER (...)`)?",
      [
        "`GROUP BY` collapses many input rows into one summary row per group. A window function computes across each partition while preserving EVERY original detail row intact.",
      ],
    ),
    qa(
      "basic",
      "How do you deduplicate retry rows keeping the latest `updated_at` per `txn_id`?",
      [
        "Number rows within `PARTITION BY txn_id ORDER BY updated_at DESC, event_seq DESC` using `ROW_NUMBER()` inside a CTE, then filter `WHERE rn = 1` in the outer query.",
      ],
      "WITH ranked AS (\n  SELECT event_seq, txn_id, amount, updated_at,\n         ROW_NUMBER() OVER (PARTITION BY txn_id ORDER BY updated_at DESC, event_seq DESC) AS rn\n  FROM transactions\n)\nSELECT event_seq, txn_id, amount, updated_at\nFROM ranked\nWHERE rn = 1\nORDER BY event_seq;",
    ),
    qa(
      "basic",
      "How do you select the top 2 highest-priced products per category?",
      [
        "Wrap `DENSE_RANK() OVER (PARTITION BY category ORDER BY list_price DESC)` or `ROW_NUMBER() OVER (PARTITION BY category ORDER BY list_price DESC, product_id)` in a CTE and filter `<= 2` outside.",
      ],
    ),
    qa(
      "basic",
      "What happens if you write an empty `OVER ()` clause with no `PARTITION BY` and no `ORDER BY`?",
      [
        "The single window covers the entire filtered query result set—for example `ROUND(order_total * 100.0 / SUM(order_total) OVER (), 2)` computes each order's share of total revenue in one scan.",
      ],
    ),
  ],
  intermediate: [
    qa(
      "intermediate",
      "Why does `WHERE ROW_NUMBER() OVER (...) = 1` fail with an error in PostgreSQL, MySQL, and Oracle?",
      [
        "SQL evaluates clauses logically in the order `FROM` -> `WHERE` -> `GROUP BY` -> `HAVING` -> `SELECT`/windows -> `ORDER BY`. Because window functions execute AFTER `WHERE` and `HAVING`, `WHERE` cannot see window results directly—wrap the window in a CTE or subquery first (or use `QUALIFY` in engines like Snowflake/BigQuery/DuckDB).",
      ],
    ),
    qa(
      "intermediate",
      "What happens if you add `PARTITION BY category` AND `GROUP BY category` in the same `SELECT`?",
      [
        "`GROUP BY` runs BEFORE window functions! Inside `SELECT category, SUM(list_price), RANK() OVER (ORDER BY SUM(list_price) DESC)`, the aggregate runs per group first and the window ranks those aggregated rows afterward.",
      ],
    ),
    qa(
      "intermediate",
      "Why is `ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY order_date DESC)` dangerous without a unique tie-breaker column?",
      [
        "If a customer placed two orders on the same `order_date`, SQL gives no guarantee which tied row gets `rn = 1` across runs or engine upgrades. Always append the primary key (`ORDER BY order_date DESC, order_id DESC`) for deterministic output.",
      ],
    ),
    qa(
      "intermediate",
      "When should a top-N per group query use `DENSE_RANK()` instead of `ROW_NUMBER()`?",
      [
        "Use `DENSE_RANK()` when ties deserve inclusion (e.g., all joint highest earners or tied #1 products in a category); use `ROW_NUMBER()` with a primary-key tie-breaker when downstream consumers require strictly N rows.",
      ],
    ),
  ],
  advanced: [
    qa(
      "advanced",
      "Can `NULL` sort order differ across PostgreSQL, MySQL, and Oracle when ranking descending values?",
      [
        "Yes! In PostgreSQL and Oracle, `ORDER BY col DESC` puts `NULLS FIRST` by default, whereas MySQL and SQLite put `NULLS LAST` by default. Always write `COALESCE(col, ...)` or `NULLS LAST` explicitly when ranking nullable columns.",
      ],
    ),
    qa(
      "advanced",
      "How does `PERCENT_RANK()` compare to `CUME_DIST()` on ties?",
      [
        "`PERCENT_RANK()` computes `(rank - 1) / (N - 1)` so the lowest row starts at `0.0`. `CUME_DIST()` computes `rows_less_or_equal / N` so the highest row ends at `1.0` and all tied rows share the higher cumulative fraction.",
      ],
    ),
    qa(
      "advanced",
      "Why can sorting by multiple distinct `OVER (PARTITION BY ... ORDER BY ...)` specs in one `SELECT` slow a query down?",
      [
        "Each distinct `(PARTITION BY, ORDER BY)` sort order forces the planner to insert another full `Sort` operator over the stream. Grouping compatible windows under a shared `WINDOW w AS (PARTITION BY ... ORDER BY ...)` lets the engine satisfy them in one sort pass.",
      ],
    ),
  ],
  takeaways: [
    "Always include a unique tie-breaker key inside `ROW_NUMBER() ... ORDER BY` (`order_date DESC, order_id DESC`).",
    "Windows run after `WHERE`, `GROUP BY`, and `HAVING`—always filter window columns inside an outer query or `QUALIFY`.",
  ],
  references: [
    { title: "PostgreSQL Window Functions Tutorial", author: "PostgreSQL Global Development Group", url: "https://www.postgresql.org/docs/16/tutorial-window.html", note: "Ranking functions, PARTITION BY, and evaluation order." },
  ],
  next: {
    id: "m10-interview",
    connection: "Move on to Module 9 interview questions covering LAG, LEAD, running totals, and ROWS vs RANGE frames.",
  },
});
