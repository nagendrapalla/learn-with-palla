import { interview, qa } from "./_kit.js";

export default interview({
  id: "m14-interview",
  module: 16,
  topicModule: 12,
  title: "Interview questions: Execution Plans and Tuning",
  about: "Seq Scan vs Index Scan, composite index column order, sargable predicates, and correlated-to-window rewrites",
  introduction:
    "Questions from Module 12 test whether you read `EXPLAIN` plans practically, preserve index sargability on dates and text, design composite indexes cleanly, and replace N^2 correlated subqueries.",
  basic: [
    qa(
      "basic",
      "What does `EXPLAIN` alone show compared to `EXPLAIN ANALYZE` in PostgreSQL?",
      [
        "`EXPLAIN` returns only the planner's estimated tree, costs, and row estimates without touching the data. `EXPLAIN ANALYZE` executes the query and reports actual milliseconds, loops, buffers, and actual rows alongside estimates.",
      ],
    ),
    qa(
      "basic",
      "What does `sargable` mean, and how do you make `WHERE EXTRACT(YEAR FROM order_date) = 2025` sargable?",
      [
        "`SARGable` stands for Search ARGument ABLE—an expression an index B-tree can seek directly. Wrapping the indexed column in `EXTRACT` or `YEAR()` prevents an Index Scan; rewrite it as a half-open range (`>= DATE '2025-01-01' AND < DATE '2026-01-01'`).",
      ],
      "SELECT order_id, customer_id, order_date, order_total\nFROM orders\nWHERE order_date >= '2025-01-01'\n  AND order_date < '2025-02-01'\nORDER BY order_date, order_id;",
    ),
    qa(
      "basic",
      "Why is a `Seq Scan` sometimes faster than an `Index Scan` on small tables or low-selectivity filters?",
      [
        "If a query reads 40%+ of a table (or the entire table fits in a few disk pages), reading pages sequentially once beats jumping back and forth between index leaf pages and random heap pages.",
      ],
    ),
    qa(
      "basic",
      "In `CREATE INDEX idx ON orders (customer_id, order_date)`, can a query filtering ONLY on `order_date` use the B-tree efficiently?",
      [
        "Normally no! Composite B-trees are sorted leftmost-column first (`customer_id`, then `order_date` inside each customer). Queries filtering only on `order_date` lack a leading `customer_id` seek point and usually scan.",
      ],
    ),
    qa(
      "basic",
      "Why does `WHERE LOWER(email) = 'ava.chen@gmail.com'` defeat a plain index on `email`, and what are the two fixes?",
      [
        "A normal B-tree stores raw mixed-case values, so applying `LOWER(email)` disables index lookup. Fix it either by normalizing writes (`LOWER` at ETL time) or by creating a functional/expression index `ON customers (LOWER(email))`.",
      ],
    ),
  ],
  intermediate: [
    qa(
      "intermediate",
      "Given `WHERE status = 'shipped' AND order_date >= '2025-01-01' ORDER BY customer_id`, what column order makes the strongest composite index `(equality, range)`?",
      [
        "Follow the **Equality first, Range second** rule (`(status, order_date)`): the `=` predicate pins one contiguous equality slice so the engine immediately range-scans `order_date` within it.",
      ],
    ),
    qa(
      "intermediate",
      "How do you replace a slow correlated subquery that returns each customer's share of their own total spend?",
      [
        "Replace `order_total / (SELECT SUM(o2.order_total) FROM orders o2 WHERE o2.customer_id = o.customer_id)` with a single-pass window `order_total / SUM(order_total) OVER (PARTITION BY customer_id)`!",
      ],
      "SELECT order_id, customer_id, order_total,\n       ROUND(order_total * 100.0 / SUM(order_total) OVER (PARTITION BY customer_id), 1) AS pct_of_cust\nFROM orders\nWHERE customer_id IN (101, 104)\nORDER BY customer_id, order_id;",
    ),
    qa(
      "intermediate",
      "Why does keyset (cursor) pagination `WHERE (order_date, order_id) > ('2025-02-01', 5010) LIMIT 20` outperform `OFFSET 50000 LIMIT 20`?",
      [
        "`OFFSET 50000` still scans, sorts, and throws away the first 50,000 rows on every page request. Keyset pagination jumps directly to the B-tree entry past the last seen cursor in constant time.",
      ],
    ),
    qa(
      "intermediate",
      "What does `Index Only Scan` mean in PostgreSQL, and what triggers `Heap Fetches: 0`?",
      [
        "All columns required by `SELECT` and `WHERE` live inside the index itself (for example via `INCLUDE (order_total)`), and PostgreSQL's visibility map confirms every page is all-visible—avoiding base-table heap reads entirely.",
      ],
    ),
  ],
  advanced: [
    qa(
      "advanced",
      "When `EXPLAIN ANALYZE` estimates `rows=10` but sees `actual rows=1,000,000`, why does the rest of the query plan often fall apart?",
      [
        "Outdated table statistics or correlated column skew mislead the planner into choosing `Nested Loop` joins instead of `Hash Join`s! Run `ANALYZE` or extended column statistics (`CREATE STATISTICS`) to fix cardinality estimates before adding query hints.",
      ],
    ),
    qa(
      "advanced",
      "Why does a `Leading` wildcard `WHERE product_name LIKE '%Lamp%'` block standard B-tree seeks, whereas `'LED%'` can use one?",
      [
        "A B-tree sorts prefixes left-to-right; `'LED%'` lowers cleanly to a contiguous range (`>= 'LED' AND < 'LEE'`), while `'%Lamp%'` can start with any letter so PostgreSQL needs a trigram GIN index (`pg_trgm`) to accelerate it.",
      ],
    ),
    qa(
      "advanced",
      "Why should analysts think twice before adding 10 new indexes on an operational transactional table?",
      [
        "Every extra index speeds up matching reads at the direct cost of slower `INSERT`, `UPDATE`, and `DELETE` writes, higher storage/WAL volume, and wasted shared buffers. Audit unused indexes before creating new ones.",
      ],
    ),
  ],
  takeaways: [
    "Keep indexed columns bare in `WHERE` (`order_date >= ... AND order_date < ...`)—never wrap them in functions.",
    "Order composite indexes `(equality, sort/range)` and verify cardinality estimates with `EXPLAIN ANALYZE` rather than guessing.",
  ],
  references: [
    { title: "PostgreSQL Using EXPLAIN", author: "PostgreSQL Global Development Group", url: "https://www.postgresql.org/docs/16/using-explain.html", note: "Reading costs, row estimates, and scan nodes." },
    { title: "Use The Index, Luke", author: "Markus Winand", url: "https://use-the-index-luke.com/", note: "Cross-engine B-tree indexing, sargability, and keyset pagination." },
  ],
});
