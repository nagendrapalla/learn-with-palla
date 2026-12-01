import { interview, qa } from "./_kit.js";

export default interview({
  id: "m07-interview",
  module: 16,
  topicModule: 6,
  title: "Interview questions: Subqueries and Set Operations",
  about: "scalar cardinality, correlated lookups, derived table aliasing, and UNION/INTERSECT/EXCEPT",
  introduction:
    "Questions from Module 6 probe whether you know why scalar `=` subqueries crash on ties, why inner tables need fresh aliases, and how set operations handle duplicates and NULLs differently from `WHERE`.",
  basic: [
    qa(
      "basic",
      "What rule must a scalar subquery satisfy inside `WHERE price = (...)`?",
      [
        "It may return at most 1 column and at most 1 row. Returning 2 or more rows raises a runtime cardinality error across PostgreSQL, MySQL, and Oracle; returning 0 rows evaluates safely to NULL.",
      ],
      "SELECT product_name, list_price\nFROM products\nWHERE list_price = (SELECT MAX(list_price) FROM products);",
    ),
    qa(
      "basic",
      "What is the difference between `UNION` and `UNION ALL`?",
      [
        "`UNION ALL` concatenates both query outputs as-is without removing duplicates. `UNION` removes duplicate rows across columns via an expensive sort/hash pass—use `UNION ALL` unless deduplication is explicitly required.",
      ],
    ),
    qa(
      "basic",
      "Which set operator returns rows present in query A that do NOT appear in query B?",
      [
        "PostgreSQL and MySQL 8.0.31+ use `EXCEPT`. Oracle historically uses `MINUS` (with `EXCEPT` supported from Oracle 21c+).",
      ],
    ),
    qa(
      "basic",
      "How do derived tables in `FROM` let you compute nested aggregates like `AVG(SUM(order_total))`?",
      [
        "Compute the inner `GROUP BY` sum per customer inside `FROM (SELECT customer_id, SUM(order_total) AS spend FROM orders GROUP BY customer_id) t`, then compute `AVG(spend)` in the outer query.",
      ],
      "SELECT ROUND(AVG(spend), 2) AS avg_ltv\nFROM (\n  SELECT customer_id, SUM(order_total) AS spend\n  FROM orders\n  GROUP BY customer_id\n) t;",
    ),
    qa(
      "basic",
      "In a multi-branch `UNION ALL`, where do final column headers come from?",
      [
        "Always from the FIRST SELECT branch (`SELECT order_id AS id ... UNION ALL SELECT customer_id AS cust_id ...` outputs header `id`).",
      ],
    ),
  ],
  intermediate: [
    qa(
      "intermediate",
      "Why must every derived table in `FROM (...) t` omit `AS` yet NEVER omit an alias letter?",
      [
        "PostgreSQL and MySQL throw a syntax error if a derived table in `FROM` has NO alias name, whereas Oracle throws `ORA-00933` if you put `AS` before the alias name (`) AS t`). Writing `) t` runs everywhere.",
      ],
    ),
    qa(
      "intermediate",
      "How do uncorrelated subqueries differ from correlated subqueries?",
      [
        "An uncorrelated subquery (`WHERE order_total > (SELECT AVG(order_total) FROM orders)`) has zero references to the outer query and runs once up front. A correlated subquery (`WHERE o2.customer_id = o.customer_id`) references the outer alias per row.",
      ],
    ),
    qa(
      "intermediate",
      "How do you prove mathematically that a refactored query returns identical rows to a legacy query?",
      [
        "Check BOTH directions via set difference: `(SELECT * FROM old_q EXCEPT SELECT * FROM new_q) UNION ALL (SELECT * FROM new_q EXCEPT SELECT * FROM old_q)`. Returning `(0 rows)` verifies exact content parity (using `MINUS` in Oracle).",
      ],
    ),
    qa(
      "intermediate",
      "What silent tie trap occurs in correlated `WHERE o.order_date = (SELECT MAX(o2.order_date) FROM orders o2 WHERE o2.customer_id = o.customer_id)`?",
      [
        "If a buyer placed two orders on the same latest date, `=` returns BOTH rows instead of picking one! Use `ROW_NUMBER() = 1` inside a CTE whenever strictly 1 row per customer is required.",
      ],
    ),
  ],
  advanced: [
    qa(
      "advanced",
      "How do `INTERSECT` and `EXCEPT` treat `NULL` differently from `=` inside `WHERE`?",
      [
        "In `WHERE`, `NULL = NULL` returns UNKNOWN. Inside set operations (`UNION`, `INTERSECT`, `EXCEPT`/`MINUS`), two NULL rows ARE matched as identical peers—so `(SELECT NULL) EXCEPT (SELECT NULL)` returns 0 rows cleanly!",
      ],
    ),
    qa(
      "advanced",
      "Why does accidental alias shadowing (`WHERE customer_id = customer_id` inside an inner subquery) pass parsing silently?",
      [
        "If you forget alias `o2.` on inner `orders`, SQL resolves unqualified columns to the innermost scope (`o2.customer_id = o2.customer_id`), making the check TRUE across every row cleanly instead of correlating outward!",
      ],
    ),
    qa(
      "advanced",
      "When mixing `UNION` and `INTERSECT` without parentheses, which runs first in ANSI SQL / PostgreSQL?",
      [
        "`INTERSECT` has higher operator precedence than `UNION` and `EXCEPT` (just like `*` over `+`). Always wrap explicit parentheses around chained set operations so intent is unambiguous.",
      ],
    ),
  ],
  takeaways: [
    "Always qualify inner aliases in correlated subqueries (`o2.customer_id = o.customer_id`).",
    "Omit `AS` on derived-table aliases (`) t`), default to `UNION ALL`, and verify refactors via bidirectional EXCEPT.",
  ],
  references: [
    { title: "PostgreSQL UNION / INTERSECT / EXCEPT Docs", author: "PostgreSQL Global Development Group", url: "https://www.postgresql.org/docs/16/queries-union.html", note: "Set operation rules and precedence." },
  ],
  next: {
    id: "m08-interview",
    connection: "Move on to Module 7 interview questions covering CTE pipelines, materialisation, and recursive hierarchies.",
  },
});
