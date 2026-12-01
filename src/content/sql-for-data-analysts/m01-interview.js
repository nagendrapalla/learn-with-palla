import { interview, qa } from "./_kit.js";

export default interview({
  id: "m01-interview",
  module: 16,
  topicModule: 1,
  title: "Interview questions: First Queries and Filtering",
  about: "filtering, sorting, row limits, and three-valued NULL logic",
  introduction:
    "These twelve questions cover the fundamentals interviewers test first—from logical execution order and precedence traps to LIMIT vs FETCH FIRST and nullable NOT IN bugs.",
  basic: [
    qa(
      "basic",
      "What is the logical execution order of SELECT, FROM, WHERE, and ORDER BY?",
      [
        "Even though you type SELECT at the top, SQL evaluates FROM first to locate the table, WHERE second to filter candidate rows, SELECT third to evaluate expressions and column aliases, and ORDER BY last to sort the result.",
        "That explains why column aliases declared in SELECT cannot be filtered inside WHERE, yet work cleanly inside ORDER BY.",
      ],
      "SELECT order_id, order_total * 1.1 AS taxed\nFROM orders\nWHERE order_total >= 500\nORDER BY taxed DESC;",
    ),
    qa(
      "basic",
      "How do you test for missing values in SQL—and why does `= NULL` fail?",
      [
        "Use IS NULL or IS NOT NULL. In SQL, NULL represents an unknown value rather than zero or empty text, so comparing anything with `=` or `<>` returns UNKNOWN instead of TRUE.",
        "Because WHERE keeps strictly TRUE rows, `WHERE channel = NULL` silently returns zero rows without throwing an error.",
      ],
      "SELECT customer_id, name\nFROM customers\nWHERE channel IS NULL\nORDER BY customer_id;",
    ),
    qa(
      "basic",
      "Is `BETWEEN 50 AND 100` inclusive or exclusive?",
      [
        "Inclusive on both boundaries (`>= 50 AND <= 100`). A product priced at 50.00 or 100.00 both pass.",
      ],
    ),
    qa(
      "basic",
      "Why should analysts avoid `SELECT *` in production queries and dashboards?",
      [
        "SELECT * breaks downstream tables or views whenever schema migrations reorder or add columns, pulls unused wide blobs over the network, and prevents index-only covering scans.",
      ],
    ),
    qa(
      "basic",
      "What does `SELECT DISTINCT a, b` deduplicate?",
      [
        "DISTINCT evaluates uniqueness across the entire projected row (`a, b` combined), not solely column `a`—even if you wrap `DISTINCT(a), b` in parentheses.",
      ],
    ),
  ],
  intermediate: [
    qa(
      "intermediate",
      "How does `AND` vs `OR` operator precedence create silent bugs in `WHERE`?",
      [
        "AND binds tighter than OR—just like multiplication before addition. Writing `WHERE state = 'CA' AND channel = 'organic' OR channel = 'referral'` actually returns non-CA referral buyers too.",
        "Always parenthesise OR branches cleanly whenever combining them with AND.",
      ],
      "SELECT customer_id, state, channel\nFROM customers\nWHERE state = 'CA'\n  AND (channel = 'organic' OR channel = 'referral');",
    ),
    qa(
      "intermediate",
      "How do PostgreSQL, MySQL, and Oracle differ when limiting Top-N rows?",
      [
        "PostgreSQL supports both `LIMIT N` and ANSI `FETCH FIRST N ROWS ONLY`. MySQL 8 uses `LIMIT N` (and lacks `FETCH FIRST`). Oracle 12c+ requires `FETCH FIRST N ROWS ONLY` and raises `ORA-00933` on `LIMIT`.",
        "Always pair row limits with a unique primary-key tie-breaker (`ORDER BY list_price DESC, product_id ASC`) so equal values stay deterministic.",
      ],
      "SELECT product_id, product_name, list_price\nFROM products\nORDER BY list_price DESC, product_id ASC\nFETCH FIRST 5 ROWS ONLY;",
    ),
    qa(
      "intermediate",
      "Why are half-open intervals (`>= start AND < next_period`) safer than `BETWEEN` on timestamps?",
      [
        "When a datetime column stores hours and seconds, `BETWEEN '2025-01-01' AND '2025-01-31'` expands to midnight `'2025-01-31 00:00:00'`, dropping 23 hours 59 minutes of January 31 checkout activity.",
        "Using `>= DATE '2025-01-01' AND < DATE '2025-02-01'` includes every microsecond cleanly while staying exact on DATE columns too.",
      ],
    ),
    qa(
      "intermediate",
      "How do you write case-insensitive `LIKE` queries portably across PostgreSQL, MySQL, and Oracle?",
      [
        "ILIKE is PostgreSQL-specific and default LIKE is case-sensitive in PostgreSQL and Oracle (while often case-insensitive under MySQL collations). Wrap `LOWER(col) LIKE '%@yahoo.com'` so every dialect returns identical results.",
      ],
      "SELECT customer_id, email\nFROM customers\nWHERE LOWER(email) LIKE '%@yahoo.com'\nORDER BY customer_id;",
    ),
  ],
  advanced: [
    qa(
      "advanced",
      "Why does `WHERE x NOT IN (1, 2, NULL)` always return zero rows—and how do you fix it?",
      [
        "SQL expands `x NOT IN (1, 2, NULL)` into `x <> 1 AND x <> 2 AND x <> NULL`. Because `x <> NULL` always evaluates to UNKNOWN, `TRUE AND UNKNOWN` stays UNKNOWN for every row in the table.",
        "Exclude NULLs explicitly (`WHERE col IS NOT NULL`) inside NOT IN subqueries, or use `WHERE NOT EXISTS (...)` which ignores NULL mismatches safely.",
      ],
    ),
    qa(
      "advanced",
      "Why does `WHERE discount_code <> 'WELCOME10'` silently drop rows on ShopNova?",
      [
        "Out of 18 orders, 11 have `discount_code IS NULL`. Inequality `NULL <> 'WELCOME10'` yields UNKNOWN rather than TRUE, dropping every non-promo order unless you append `OR discount_code IS NULL`.",
      ],
      "SELECT order_id, discount_code\nFROM orders\nWHERE discount_code <> 'WELCOME10'\n   OR discount_code IS NULL\nORDER BY order_id\nLIMIT 5;",
    ),
    qa(
      "advanced",
      "How do default NULL sort orders differ between PostgreSQL/Oracle and MySQL?",
      [
        "Under ascending `ORDER BY col ASC`, PostgreSQL and Oracle place NULLs LAST by default (and support explicit `NULLS FIRST` / `NULLS LAST`), whereas MySQL places NULLs FIRST on ASC!",
      ],
    ),
  ],
  takeaways: [
    "Always explain logical execution order (`FROM -> WHERE -> SELECT -> ORDER BY`) clearly.",
    "Call out three-valued logic (`NULL` / `NOT IN` trap) and `FETCH FIRST` vs `LIMIT` proactively.",
  ],
  references: [
    { title: "PostgreSQL SELECT Reference", author: "PostgreSQL Global Development Group", url: "https://www.postgresql.org/docs/16/sql-select.html", note: "Clause ordering, DISTINCT, and row limiting." },
    { title: "MySQL Working with NULL", author: "Oracle Corporation", url: "https://dev.mysql.com/doc/refman/8.0/en/working-with-null.html", note: "Three-valued comparison semantics." },
  ],
  next: {
    id: "m02-interview",
    connection: "Move on to Module 2 interview questions covering dirty strings, CASE, NULLIF, dates, and division.",
  },
});
