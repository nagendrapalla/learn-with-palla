import { interview, qa } from "./_kit.js";

export default interview({
  id: "m04-interview",
  module: 16,
  topicModule: 4,
  title: "Interview questions: Joining Tables",
  about: "INNER vs LEFT JOIN, ON vs WHERE filters, chained outer joins, and join fan-out",
  introduction:
    "Joins separate SQL beginners from reliable data analysts. Be ready to explain why right-table WHERE predicates break LEFT JOINs, why `COUNT(*)` turns zero into 1, and how 1-to-many fan-out inflates revenue.",
  basic: [
    qa(
      "basic",
      "What is the core difference between `INNER JOIN` and `LEFT JOIN`?",
      [
        "INNER JOIN keeps rows ONLY where a key matches in both tables. LEFT JOIN preserves EVERY row from the left table and fills columns from the right table with NULL whenever no match exists.",
      ],
      "SELECT c.customer_id, c.name, COUNT(o.order_id) AS orders_cnt\nFROM customers c\nLEFT JOIN orders o ON o.customer_id = c.customer_id\nGROUP BY c.customer_id, c.name\nORDER BY orders_cnt ASC\nLIMIT 4;",
    ),
    qa(
      "basic",
      "Why do we write `FROM orders o` instead of `FROM orders AS o`?",
      [
        "PostgreSQL and MySQL permit `AS` on table aliases cleanly, whereas Oracle throws `ORA-00933` (`AS` is valid only on column aliases in SELECT). Omitting `AS` on table names guarantees 100% portability.",
      ],
    ),
    qa(
      "basic",
      "What happens if you select an unqualified shared column like `customer_id` across two joined tables?",
      [
        "The engine aborts with an ambiguous column reference error because both tables contain `customer_id`. Prefix every shared column with `o.` or `c.` explicitly.",
      ],
    ),
    qa(
      "basic",
      "How do you find products in `products` that have never been ordered in `order_items` using `LEFT JOIN`?",
      [
        "Left join `products` to `order_items`, then filter `WHERE oi.product_id IS NULL`. Unmatched products like #12 (Archival Pen Pack) retain NULL child keys cleanly.",
      ],
      "SELECT p.product_id, p.product_name\nFROM products p\nLEFT JOIN order_items oi ON oi.product_id = p.product_id\nWHERE oi.product_id IS NULL;",
    ),
    qa(
      "basic",
      "Does changing `SELECT ... FROM a INNER JOIN b` to `FROM b INNER JOIN a` alter results?",
      [
        "Never for INNER JOIN—matched sets are symmetric regardless of left/right syntax, and cost-based optimisers pick whichever join order costs less.",
      ],
    ),
  ],
  intermediate: [
    qa(
      "intermediate",
      "What happens if you filter a right-table column inside `WHERE` after a `LEFT JOIN` (for instance `WHERE o.status = 'shipped'`)?",
      [
        "WHERE evaluates AFTER LEFT JOIN builds NULL-padded rows, so zero-order customers have `o.status = NULL`, fail `NULL = 'shipped'`, and vanish—turning your LEFT JOIN silently into an INNER JOIN!",
        "Move right-table conditions like `AND o.status = 'shipped'` straight into the `LEFT JOIN ... ON` clause whenever zero-match rows must stay visible.",
      ],
      "SELECT c.customer_id, COUNT(o.order_id) AS shipped_orders\nFROM customers c\nLEFT JOIN orders o ON o.customer_id = c.customer_id AND o.status = 'shipped'\nGROUP BY c.customer_id\nORDER BY shipped_orders ASC\nLIMIT 4;",
    ),
    qa(
      "intermediate",
      "Why does `COUNT(*)` report `1` instead of `0` for unmatched customers in a `LEFT JOIN`?",
      [
        "Unmatched customers still produce one row with NULL right-table values—and `COUNT(*)` counts rows regardless of NULLs! Always pass a non-nullable right-table key like `COUNT(o.order_id)` so NULLs are skipped cleanly to yield `0`.",
      ],
    ),
    qa(
      "intermediate",
      "How does adding an `INNER JOIN` after a `LEFT JOIN` break the chain?",
      [
        "If `customers c LEFT JOIN orders o` keeps Hana Sato (o.order_id = NULL), a trailing `INNER JOIN order_items oi ON oi.order_id = o.order_id` compares `NULL = oi.order_id` (UNKNOWN) and deletes Hana Sato cleanly! Keep downstream joins `LEFT JOIN` too.",
      ],
    ),
    qa(
      "intermediate",
      "Why do we avoid `NATURAL JOIN` in production analytics models?",
      [
        "NATURAL JOIN silently matches ANY identically named column between tables (`updated_at`, `created_by`, `status`). The day a developer adds a timestamp column to a table, production queries break or return empty sets without warning.",
      ],
    ),
  ],
  advanced: [
    qa(
      "advanced",
      "What is 1-to-many join fan-out, and how do you catch and prevent it?",
      [
        "Joining an order (`order_total = 799`) to 3 child line items repeats `o.order_total` three times (`SUM(o.order_total) = 2397`!). Always compare totals before and after joining (`SELECT SUM(order_total) FROM orders`), sum strictly matching-grain metrics (`oi.line_total`, `COUNT(DISTINCT oi.order_id)`), or pre-aggregate children to 1-to-1 grain before joining.",
      ],
      "SELECT o.order_id,\n       MAX(o.order_total) AS true_order_total,\n       SUM(o.order_total) AS inflated_fanout,\n       SUM(oi.line_total) AS true_item_sum\nFROM orders o\nINNER JOIN order_items oi ON oi.order_id = o.order_id\nWHERE o.order_id = 5014\nGROUP BY o.order_id;",
    ),
    qa(
      "advanced",
      "Wait: what happens if you put a filter on the PRESERVED LEFT table (`AND c.state = 'CA'`) inside `LEFT JOIN orders o ON o.customer_id = c.customer_id AND c.state = 'CA'` instead of in `WHERE`?",
      [
        "Texas and NY buyers are STILL kept in the output because LEFT JOIN guarantees every left row survives even when ON evaluates to FALSE—those non-CA customers simply get NULL orders! Always put preserved-table filters inside WHERE.",
      ],
    ),
    qa(
      "advanced",
      "Why can `SUM(line_total) FROM order_items` (`6,366`) disagree with `order_items INNER JOIN orders` (`6,291`) even with zero fan-out?",
      [
        "An orphaned foreign key (like ShopNova `order_item 9025` worth $75 referencing missing order 9999) gets dropped silently by `INNER JOIN orders`. Always reconcile totals against standalone raw base tables.",
      ],
    ),
  ],
  takeaways: [
    "Put right-table filters in ON—not WHERE—when keeping zero-match entities.",
    "Always verify row count and parent SUM totals before/after joining 1-to-many tables.",
  ],
  references: [
    { title: "PostgreSQL Joined Tables Reference", author: "PostgreSQL Global Development Group", url: "https://www.postgresql.org/docs/16/queries-table-expressions.html#QUERIES-JOIN", note: "ON vs WHERE clause evaluation." },
  ],
  next: {
    id: "m06-interview",
    connection: "Move on to Module 5 interview questions covering FULL JOIN, self-joins, NOT EXISTS, and date spines.",
  },
});
