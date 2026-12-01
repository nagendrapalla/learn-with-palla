import { interview, qa } from "./_kit.js";

export default interview({
  id: "m03-interview",
  module: 16,
  topicModule: 3,
  title: "Interview questions: Aggregations and Grouping",
  about: "COUNT variants, GROUP BY rules, WHERE vs HAVING, conditional pivots, and ROLLUP",
  introduction:
    "Analysts summarise data daily—yet tiny slips with COUNT(*) vs COUNT(col), HAVING aliases, ELSE 0 in COUNT, or real NULLs in ROLLUP fail technical screens constantly.",
  basic: [
    qa(
      "basic",
      "What is the exact difference between `COUNT(*)`, `COUNT(col)`, and `COUNT(DISTINCT col)`?",
      [
        "`COUNT(*)` counts every matching row regardless of NULLs; `COUNT(col)` counts non-NULL values in `col`; `COUNT(DISTINCT col)` counts unique non-NULL values.",
      ],
      "SELECT COUNT(*) AS rows_cnt,\n       COUNT(channel) AS known_channels,\n       COUNT(DISTINCT channel) AS distinct_channels\nFROM customers;",
    ),
    qa(
      "basic",
      "What is the difference between `WHERE` and `HAVING`?",
      [
        "WHERE filters individual raw rows BEFORE groups are formed (so aggregate functions are forbidden there). HAVING filters aggregated buckets AFTER `GROUP BY` completes.",
      ],
      "SELECT customer_id, COUNT(*) AS shipped_cnt\nFROM orders\nWHERE status = 'shipped'\nGROUP BY customer_id\nHAVING COUNT(*) >= 2;",
    ),
    qa(
      "basic",
      "What do `COUNT(*)`, `SUM(order_total)`, and `AVG(order_total)` return on an empty filtered table (`WHERE 1 = 0`)?",
      [
        "COUNT(*) returns `0`, whereas SUM, AVG, MIN, and MAX all return `NULL` (with zero group rows emitted if `GROUP BY` is also present).",
      ],
    ),
    qa(
      "basic",
      "Why do PostgreSQL, Oracle, and default MySQL 8 fail `SELECT category, list_price, COUNT(*) FROM products GROUP BY category`?",
      [
        "Under strict ANSI `ONLY_FULL_GROUP_BY`, every non-aggregated expression in SELECT must appear inside GROUP BY (or depend functionally on a grouped primary key). SQL cannot guess which product's arbitrary `list_price` represents all products in `'Electronics'`.",
      ],
    ),
    qa(
      "basic",
      "Why put raw row conditions (`WHERE status = 'shipped'`) in `WHERE` instead of `HAVING` even when `status` is in `GROUP BY`?",
      [
        "Filtering in WHERE shrinks rows BEFORE hashing/sorting into groups and allows indexes on `status` to run—whereas filtering in HAVING wastes work aggregating irrelevant buckets only to drop them at the end.",
      ],
    ),
  ],
  intermediate: [
    qa(
      "intermediate",
      "What silent bug lurks in `COUNT(CASE WHEN status = 'shipped' THEN 1 ELSE 0 END)`?",
      [
        "COUNT counts ANY non-NULL value—and `0` is NOT NULL! Because `ELSE 0` passes zero to COUNT, that query always returns total row count (`18`) instead of `11` shipped orders.",
        "Fix it either by changing COUNT to `SUM(CASE ... THEN 1 ELSE 0 END)` or by omitting `ELSE 0` completely inside `COUNT(CASE WHEN ... THEN 1 END)`.",
      ],
      "SELECT SUM(CASE WHEN status = 'shipped' THEN 1 ELSE 0 END) AS shipped_ok,\n       COUNT(CASE WHEN status = 'shipped' THEN 1 END) AS also_ok\nFROM orders;",
    ),
    qa(
      "intermediate",
      "Compare PostgreSQL's `FILTER (WHERE ...)` against standard conditional `CASE` aggregation.",
      [
        "`COUNT(*) FILTER (WHERE status = 'shipped')` is cleaner and native in PostgreSQL (and SQLite 3.30+), whereas `SUM(CASE WHEN status = 'shipped' THEN 1 ELSE 0 END)` is 100% ANSI-portable across PostgreSQL, MySQL 8, and Oracle.",
      ],
    ),
    qa(
      "intermediate",
      "How does `GROUP BY ROLLUP(a, b)` differ across PostgreSQL/Oracle vs MySQL?",
      [
        "PostgreSQL and Oracle write `GROUP BY ROLLUP(a, b)`, whereas MySQL requires `GROUP BY a, b WITH ROLLUP`. Both generate strictly three hierarchical subtotal levels: `(a, b)`, `(a)`, and `()` grand total.",
      ],
    ),
    qa(
      "intermediate",
      "Why does `HAVING order_cnt >= 2` compile in MySQL yet fail with an error in PostgreSQL and Oracle?",
      [
        "SELECT column aliases don't exist yet when HAVING executes! Always repeat the aggregate expression `HAVING COUNT(*) >= 2` portably.",
      ],
    ),
  ],
  advanced: [
    qa(
      "advanced",
      "How do you prevent real `NULL` rows from being confused with rolled-up total `NULL`s inside `ROLLUP(channel)`?",
      [
        "Wrapping `COALESCE(channel, 'ALL')` labels BOTH the genuine NULL-channel group (Ethan & Lucas) AND the grand-total row as `'ALL'`. Always call `GROUPING(channel)`, which evaluates strictly to `1` on synthetic subtotal/total rows and `0` on genuine NULL groups!",
      ],
    ),
    qa(
      "advanced",
      "When do `AVG(col)` and `SUM(col) / COUNT(*)` disagree, and which one is 'correct'?",
      [
        "`AVG(col)` ignores NULLs (dividing by `COUNT(col)`), whereas `SUM(col) / COUNT(*)` treats missing rows as zeros cleanly in the fleet denominator. Ask stakeholders whether NULL means 'not applicable (skip)' vs '0 dollars ($0 promo)' and wrap `COALESCE(col, 0)` explicitly when appropriate.",
      ],
    ),
    qa(
      "advanced",
      "How does `GROUP BY GROUPING SETS ((a), (b), ())` generalize `ROLLUP(a, b)`?",
      [
        "ROLLUP strictly steps `(a, b) -> (a) -> ()` cleanly, skipping `(b)` alone. `GROUPING SETS` (PostgreSQL 9.5+, Oracle 9i+) lets you pick arbitrary summary dimensions in one single table scan—avoiding slow repeated `UNION ALL` scans.",
      ],
    ),
  ],
  takeaways: [
    "Never put ELSE 0 inside COUNT(CASE ...); always repeat aggregates in HAVING.",
    "Distinguish true NULL groups from ROLLUP totals with `GROUPING(col)`.",
  ],
  references: [
    { title: "PostgreSQL GROUPING SETS / ROLLUP", author: "PostgreSQL Global Development Group", url: "https://www.postgresql.org/docs/16/queries-table-expressions.html#QUERIES-GROUPING-SETS", note: "ROLLUP, CUBE, and GROUPING() mechanics." },
  ],
  next: {
    id: "m04-interview",
    connection: "Move on to Module 4 interview questions on INNER vs LEFT JOIN, condition placement, and join fan-out.",
  },
});
