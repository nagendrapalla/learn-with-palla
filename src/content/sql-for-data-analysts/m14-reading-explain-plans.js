import { lesson, part, p, sql, sqlTabs, table, under, warn, h3, ex } from "./_kit.js";

export default lesson({
  id: "m14-reading-explain-plans",
  number: 45,
  module: 12,
  title: "Reading execution plans",
  subtitle: "EXPLAIN vs EXPLAIN ANALYZE, scan operators, join strategies, and spotting stale statistics.",
  minutes: 15,
  introduction:
    "When a query crawls from 200ms to 45 seconds, staring at the SELECT list rarely reveals why. Reading execution plans shows the exact operator order, whether indexes fired or fell back to full table scans, and where row estimates missed reality by 10,000x.",
  objectives: [
    "Run actual execution diagnostics cleanly across PostgreSQL, MySQL 8.0+, and Oracle",
    "Compare Seq Scan vs Index Scan vs Bitmap Index Scan and Hash Join vs Nested Loop",
    "Catch stale planner statistics when Estimated Rows diverges wildly from Actual Rows",
  ],
  parts: [
    part("explain-plans", "EXPLAIN diagnostics", "1. Generating and reading query plans across dialects", [
      p(
        "Plain EXPLAIN asks the query optimiser for its *estimated* plan without executing the query. Adding ANALYZE runs the statement and prints real timing, buffer hits, and actual row counts per operator:",
      ),
      table(
        ["Estimated plan only", "Actual runtime stats"],
        ["PostgreSQL", "EXPLAIN SELECT ...", "EXPLAIN (ANALYZE, BUFFERS) SELECT ..."],
        ["MySQL 8.0.18+", "EXPLAIN SELECT ...", "EXPLAIN ANALYZE SELECT ..."],
        ["Oracle 19c/23ai", "EXPLAIN PLAN FOR ...; DBMS_XPLAN.DISPLAY", "SELECT /*+ GATHER_PLAN_STATISTICS */ ... + DISPLAY_CURSOR"],
      ),
      sqlTabs(
        sql(
          `EXPLAIN ANALYZE
SELECT o.order_id, c.name, o.order_total
FROM orders o
INNER JOIN customers c ON c.customer_id = o.customer_id
WHERE o.status = 'shipped'
  AND o.order_date >= DATE '2025-01-01';`,
        ),
        sql(
          `EXPLAIN ANALYZE
SELECT o.order_id, c.name, o.order_total
FROM orders o
INNER JOIN customers c ON c.customer_id = o.customer_id
WHERE o.status = 'shipped'
  AND o.order_date >= '2025-01-01';`,
        ),
        sql(
          `EXPLAIN PLAN FOR
SELECT o.order_id, c.name, o.order_total
FROM orders o
INNER JOIN customers c ON c.customer_id = o.customer_id
WHERE o.status = 'shipped'
  AND o.order_date >= DATE '2025-01-01';
SELECT * FROM TABLE(DBMS_XPLAN.DISPLAY);`,
        ),
      ),
      under("How to diagnose bad estimates in seconds", [
        p(
          "Scan three signals bottom-to-top in any plan: (1) Big red flags where `rows=10` estimated turns into `actual rows=500000` (run `ANALYZE table_name;` / `ANALYZE TABLE` in MySQL / `DBMS_STATS.GATHER_TABLE_STATS` in Oracle!), (2) unexpected `Seq Scan` / `ALL` table scans on high-selectivity filters, and (3) repeated `Nested Loop` inner scans executing `loops=50000`.",
        ),
      ]),
    ]),
  ],
  mistakes: [
    h3("Common mistakes at this stage"),
    warn(
      "Running EXPLAIN ANALYZE carelessly on UPDATE / DELETE",
      "Because EXPLAIN ANALYZE ACTUALLY EXECUTES the query, always wrap mutating statements inside BEGIN; EXPLAIN ANALYZE DELETE ...; ROLLBACK;!",
    ),
    warn(
      "Chasing an Index Scan on a 70%-match query or tiny table",
      "If a filter keeps half the table (like status = 'shipped', 11/18 rows = 61%), Sequential/Full Scan beats random index lookups every time!",
    ),
  ],
  exercises: [
    ex(
      "m14-l1-ex1",
      "predict",
      "Interpret PostgreSQL Seq Scan",
      "On an unindexed million-row orders table, you see `Seq Scan on orders (cost=0.00..18500.00 rows=4 width=24) (actual time=180.2..410.5 rows=4 loops=1)` for `WHERE order_id = 5012`. Why did that take 410ms for only 4 rows, and what query baseline returns just those high-value checks cleanly?",
      "SELECT order_id, status, order_total\nFROM orders\nWHERE order_id = 5012;",
      `order_id | status  | order_total
---------+---------+------------
    5012 | shipped |          48`,
      ["Seq Scan reads every disk page sequentially from block 0 to the end before filtering down to 4 rows."],
      "SELECT order_id, status, order_total\nFROM orders\nWHERE order_id = 5012;",
      "Seq Scan read the entire table cleanly—fine on 18 rows, catastrophic at 50M rows unless an index on the filter key lets the planner touch 3–4 B-tree pages.",
    ),
    ex(
      "m14-l1-ex2",
      "fix",
      "Rewrite PostgreSQL EXPLAIN ANALYZE for Oracle",
      "EXPLAIN ANALYZE fails in Oracle. Replace it with Oracle's two-step `EXPLAIN PLAN FOR ...` followed by `SELECT * FROM TABLE(DBMS_XPLAN.DISPLAY);`.",
      "EXPLAIN ANALYZE\nSELECT order_id, order_total FROM orders WHERE customer_id = 104;",
      "Outputs the Oracle TABLE ACCESS / INDEX RANGE SCAN execution tree cleanly via DBMS_XPLAN.DISPLAY.",
      ["Prefix the SELECT with EXPLAIN PLAN FOR, then query TABLE(DBMS_XPLAN.DISPLAY)."],
      "EXPLAIN PLAN FOR\nSELECT order_id, order_total FROM orders WHERE customer_id = 104;\nSELECT * FROM TABLE(DBMS_XPLAN.DISPLAY);",
      "Oracle separates EXPLAIN PLAN capture into PLAN_TABLE from formatted display via DBMS_XPLAN.",
    ),
    ex(
      "m14-l1-ex3",
      "complete",
      "Enable actual timing in PostgreSQL/MySQL",
      "Complete this diagnostic query so PostgreSQL (or MySQL 8.0.18+) actually executes the plan and reports real row counts and milliseconds instead of guesses.",
      "EXPLAIN ___\nSELECT customer_id, order_id, order_total\nFROM orders\nWHERE customer_id = 104;",
      "Shows both Estimated Cost/Rows AND Actual Time/Rows/Loops executed at runtime.",
      ["Add ANALYZE right after EXPLAIN."],
      "EXPLAIN ANALYZE\nSELECT customer_id, order_id, order_total\nFROM orders\nWHERE customer_id = 104;",
      "ANALYZE executes the query and exposes real vs predicted cardinality gaps.",
    ),
    ex(
      "m14-l1-ex4",
      "build",
      "Profile selective filter on orders",
      "Write an EXPLAIN ANALYZE statement inspecting the execution plan for filtering ShopNova orders where `status = 'cancelled'` AND `order_date >= DATE '2025-01-01'`.",
      "___\nSELECT order_id, customer_id, order_total\nFROM orders\nWHERE ___;",
      "Execution tree highlighting filter selectivity on status and order_date.",
      ["Prefix with EXPLAIN ANALYZE and filter status = 'cancelled' AND order_date >= DATE '2025-01-01'."],
      "EXPLAIN ANALYZE\nSELECT order_id, customer_id, order_total\nFROM orders\nWHERE status = 'cancelled'\n  AND order_date >= DATE '2025-01-01';",
      "Measuring plan cost on realistic multi-predicate filters tells you before adding an index how selectively each predicate prunes rows.",
    ),
    ex(
      "m14-l1-ex5",
      "build",
      "Refresh stale optimizer statistics",
      "Suppose EXPLAIN ANALYZE reports `Estimated rows = 10, Actual rows = 500000` on `orders` after a bulk ETL import, causing the planner to choose a catastrophic Nested Loop! What PostgreSQL maintenance command refreshes table statistics cleanly?",
      "___ orders;",
      "Updates pg_statistic histograms and distinct counts so future plans see true ~500,000 selectivity.",
      ["Run ANALYZE orders; (ANALYZE TABLE orders; in MySQL)."],
      "ANALYZE orders;",
      "Stale statistics blind optimisers; running ANALYZE (or autovacuum analyze) restores accurate row estimates instantly.",
    ),
    ex(
      "m14-l1-ex6",
      "challenge",
      "Selectivity threshold test in SQL",
      "Compute the fraction of ShopNova orders matched by `status = 'shipped'` vs `status = 'cancelled'` so you see mathematically why planners pick Seq Scan for `'shipped'` (~61%) yet Index Scan for `'cancelled'` (~5.6%) on large tables!",
      "SELECT status,\n       COUNT(*) AS rows_matched,\n       ___ AS selectivity_pct\nFROM orders\nWHERE status IN ('shipped', 'cancelled')\nGROUP BY status\nORDER BY selectivity_pct DESC;",
      `status    | rows_matched | selectivity_pct
----------+--------------+----------------
shipped   |           11 |            61.1
cancelled |            1 |             5.6`,
      ["Divide 100.0 * COUNT(*) by SUM(COUNT(*)) OVER ()? Careful—check total across ALL 18 orders: (SELECT COUNT(*) FROM orders)!"],
      "SELECT status,\n       COUNT(*) AS rows_matched,\n       ROUND(100.0 * COUNT(*) / (SELECT COUNT(*) FROM orders), 1) AS selectivity_pct\nFROM orders\nWHERE status IN ('shipped', 'cancelled')\nGROUP BY status\nORDER BY selectivity_pct DESC;",
      "When >10–20% of pages match (61.1% shipped), a sequential scan beats bouncing randomly through an index!",
    ),
  ],
  takeaways: [
    "Use EXPLAIN ANALYZE (or Oracle DBMS_XPLAN) on SELECTs to verify actual execution timings and row counts.",
    "Large gaps between estimated and actual rows signal outdated table statistics—run ANALYZE.",
  ],
  references: [
    {
      title: "PostgreSQL Using EXPLAIN",
      author: "PostgreSQL Global Development Group",
      url: "https://www.postgresql.org/docs/16/using-explain.html",
      note: "Cost units, ANALYZE, BUFFERS, and join nodes.",
    },
    {
      title: "MySQL 8.0 EXPLAIN Output Format & EXPLAIN ANALYZE",
      author: "Oracle Corporation",
      url: "https://dev.mysql.com/doc/refman/8.0/en/explain-output.html",
      note: "Interpreting access types (ALL vs ref vs range).",
    },
  ],
  next: {
    id: "m14-indexes-and-sargability",
    connection: "Keep WHERE predicates sargable so B-tree indexes fire cleanly, and design optimal composite index order.",
  },
});
