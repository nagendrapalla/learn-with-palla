import { review, q, qScenario } from "./_kit.js";

export default review({
  id: "m14-review",
  module: 12,
  title: "Module 12 review: Execution Plans and Tuning",
  subtitle: "Recap, mini project, real-world case study, and 15-question quiz.",
  minutes: 20,
  introduction:
    "Congratulations on reaching the final core module! Tie together EXPLAIN ANALYZE plan diagnosis, sargable B-tree predicates, composite index ordering, early row reduction, and single-pass window rewrites.",
  objectives: [
    "Read EXPLAIN ANALYZE timings, scan types, and cardinality mismatches across PostgreSQL, MySQL, and Oracle",
    "Rewrite function-wrapped WHERE filters into sargable range queries backed by Equality-before-Range composite keys",
    "Shrink intermediate memory and refactor slow correlated subqueries into provably equivalent O(N log N) SQL",
  ],
  ids: [
    "m14-reading-explain-plans",
    "m14-indexes-and-sargability",
    "m14-reducing-rows-early",
    "m14-rewriting-slow-queries",
  ],
  notes: [
    "Run EXPLAIN ANALYZE (PG/MySQL) or EXPLAIN PLAN FOR + DBMS_XPLAN (Oracle) to compare estimated vs actual rows.",
    "Leave indexed WHERE columns bare (half-open date bounds, constants moved rightward) and order composite keys Equality -> Range.",
    "Filter dates/statuses and project slim columns inside CTEs before joining child tables.",
    "Rewrite correlated AVG/MAX subqueries into single-pass window CTEs (`RANK() = 1` for ties) and prove parity via EXCEPT.",
  ],
  project: {
    short: "Single-scan rewrite & parity verification on ShopNova",
    block: {
      title: "Replace a correlated scalar subquery with a single-scan window CTE + parity proof",
      goal: "Refactor `WHERE o.order_total > (SELECT AVG(o2.order_total) ...)` into one linear window CTE scan (`AVG(order_total) OVER (PARTITION BY customer_id)`), and verify via symmetric EXCEPT that all 6 matching orders stay 100% identical.",
      requirements: [
        "Build `baseline_slow` using the original correlated `AVG(o2.order_total)` subquery",
        "Build `fast_window` scanning `orders` once with `AVG(order_total) OVER (PARTITION BY customer_id) AS cust_avg`",
        "Return the exact same `(order_id, customer_id, order_total)` rows sorted by `order_id`",
        "Check equality cleanly in Stretch using `(SELECT * FROM baseline EXCEPT SELECT * FROM fast) UNION ALL ...`",
      ],
      steps: [
        "Write CTE `enriched` computing `AVG(order_total) OVER (PARTITION BY customer_id) AS cust_avg`.",
        "Select `order_id, customer_id, order_total` from `enriched` where `order_total > cust_avg`.",
        "Verify the 6 orders match `5001, 5003, 5007, 5008, 5010, 5014`.",
      ],
      starter: {
        filename: "m12_window_rewrite.sql",
        code: `WITH enriched AS (
  SELECT order_id, customer_id, order_total,
         ___ AS cust_avg
  FROM orders
)
SELECT order_id, customer_id, order_total, ROUND(cust_avg, 2) AS cust_avg
FROM enriched
WHERE ___
ORDER BY order_id;`,
      },
      stretch: [
        "Run the symmetric EXCEPT proof confirming `baseline_slow` and `fast_window` yield `(0 rows)` differing.",
        "Write the optimal composite B-tree index DDL (`CREATE INDEX ...`) supporting `WHERE customer_id = ? AND order_date >= ?`.",
      ],
      solution: {
        filename: "m12_window_rewrite.sql",
        code: `WITH enriched AS (
  SELECT order_id, customer_id, order_total,
         AVG(order_total) OVER (PARTITION BY customer_id) AS cust_avg
  FROM orders
)
SELECT order_id, customer_id, order_total, ROUND(cust_avg, 2) AS cust_avg
FROM enriched
WHERE order_total > cust_avg
ORDER BY order_id;`,
        output: `order_id | customer_id | order_total | cust_avg
---------+-------------+-------------+---------
    5001 |         101 |        1299 |      726
    5003 |         104 |         380 |    194.6
    5007 |         104 |         220 |    194.6
    5008 |         105 |         648 |    414.5
    5010 |         102 |         523 |      386
    5014 |         118 |         799 |      349`,
      },
      solutionNote:
        "Replaces quadratic nested correlation with 1 sequential/index scan + Partition WindowAgg—zero logic drift when verified via EXCEPT!",
    },
  },
  real: {
    lead: "Small SQL changes—dropping a single function wrapper around a date column or swapping correlated lookups for window aggregates—routinely speed dashboards by 50x.",
    helpsTitle: "How Module 12 eliminates slow dashboards",
    helps: [
      { title: "Evidence-first profiling", text: "EXPLAIN ANALYZE immediately pins bottlenecks to bad estimates (`ANALYZE`), non-sargable predicates, or bloated joins." },
      { title: "Index leverage", text: "Bare columns + Equality-first composite keys cut disk reads from gigabytes down to kilobytes." },
      { title: "Provably fast refactors", text: "EXCEPT/MINUS checks let teams ship performance upgrades cleanly with zero silent data regressions." },
    ],
    title: "The 90-second report fixed by deleting YEAR()",
    text: [
      "A nightly financial summary filtered `WHERE YEAR(created_at) = 2025` across 80M rows despite having an index on `(created_at)`. Queries timed out at 90+ seconds every morning.",
      "Rewriting that single predicate into `WHERE created_at >= '2025-01-01' AND created_at < '2026-01-01'` turned a full sequential scan into an Index Range Scan finishing in 0.4 seconds.",
    ],
    takeaway: "Always leave indexed WHERE columns bare and benchmark both BEFORE and AFTER with EXPLAIN ANALYZE.",
    tryIt: [
      "Audit one query in your repo for `EXTRACT`, `LOWER`, or arithmetic inside `WHERE`.",
      "Wrap two refactored queries in `EXCEPT` to practice zero-regression performance upgrades.",
    ],
  },
  quiz: [
    q("concept", "How does `EXPLAIN` differ from `EXPLAIN ANALYZE` in PostgreSQL and MySQL 8.0.18+?", ["Identical output", "EXPLAIN estimates cost/plan without running; EXPLAIN ANALYZE runs the query and prints real time & rows", "EXPLAIN ANALYZE creates missing indexes", "EXPLAIN skips WHERE"], 1, "EXPLAIN ANALYZE measures ground-truth row counts and wall-clock execution per operator."),
    q("concept", "If EXPLAIN ANALYZE shows `Estimated rows = 15, Actual rows = 800000` on `orders`, what command refreshes table statistics?", ["REINDEX ALL", "ANALYZE orders; (PostgreSQL) / ANALYZE TABLE orders; (MySQL) / DBMS_STATS (Oracle)", "VACUUM DROP", "SELECT DISTINCT"], 1, "Outdated optimizer histograms mispick Nested Loops over Hash Joins until ANALYZE updates statistics."),
    q("concept", "Why is `WHERE EXTRACT(YEAR FROM order_date) = 2025` non-sargable on a plain B-tree index `(order_date)`?", ["EXTRACT returns floats", "Wrapping the column disables direct B-tree ordering lookups—forcing a full scan", "PostgreSQL rejects EXTRACT", "Dates ignore indexes"], 1, "Rewrite cleanly as `order_date >= DATE '2025-01-01' AND order_date < DATE '2026-01-01'`."),
    q("concept", "Which LIKE pattern CAN use a standard left-to-right B-tree index on `name`?", ["WHERE name LIKE '%Lin'", "WHERE name LIKE '%a%'", "WHERE name LIKE 'Maya%'", "WHERE LOWER(name) LIKE '%maya'"], 2, "Only patterns anchored on the left (`'Maya%'`) map onto contiguous sorted B-tree ranges."),
    q("concept", "In composite index `(col1, col2)` designed for `WHERE status = 'shipped' AND order_date >= '2025-01-01'`, which column MUST come first?", ["order_date (range)", "status (equality predicate first, then order_date range second)", "Alphabetic order", "Does not matter"], 1, "Equality-before-Range lets the B-tree jump directly into the `'shipped'` slice sorted contiguously by date!"),
    q("concept", "When rewriting a correlated scalar `MAX(order_date)` filter into a single-pass CTE, which window function matches original ties faithfully?", ["ROW_NUMBER() = 1", "RANK() = 1 (or DENSE_RANK() = 1)", "NTILE(1)", "LAG()"], 1, "Correlated `=` matches ALL rows sharing the extreme value—`ROW_NUMBER()` drops ties unless swapped for `RANK()`."),
    q("concept", "Which tool proves two refactored SQL queries emit identical row sets cleanly before shipping?", ["Count rows only", "Symmetric `(q1 EXCEPT q2) UNION ALL (q2 EXCEPT q1)` returning `(0 rows)` (using MINUS in Oracle)", "Compare EXPLAIN cost", "Check row 1"], 1, "Same row counts do not guarantee matching contents; set differences catch swapped rows immediately."),
    qScenario("You want to benchmark `EXPLAIN ANALYZE DELETE FROM orders WHERE order_date < DATE '2020-01-01'` on staging without permanently deleting rows.", "What precaution prevents accidental data loss?", ["Add DRY RUN at end", "Wrap inside an explicit transaction and finish with `ROLLBACK;`: `BEGIN; EXPLAIN ANALYZE DELETE ...; ROLLBACK;`", "EXPLAIN ANALYZE never modifies data", "Pass `--readonly`"], 1, "Because EXPLAIN ANALYZE runs the command for real, deleting outside a transaction removes rows permanently!"),
    qScenario("A table has composite B-tree index `idx(customer_id, order_date)`. Someone queries strictly `WHERE order_date >= DATE '2025-03-01'` (without mentioning `customer_id`).", "Why does a standard seek on `idx` struggle?", ["Leftmost prefix (`customer_id`) is missing, so sorted order starts by customer_id rather than global `order_date`", "Order_date can't be second", ">= fails on dates", "Missing SELECT *"], 0, "Add a dedicated index starting on `(order_date)` if standalone date queries dominate workload."),
    qScenario("Planner picks a `Seq Scan on orders` for `WHERE status = 'shipped'` where 61% of ShopNova rows are `'shipped'`, even though an index exists on `(status)`.", "Is that a bug?", ["Yes—force INDEX hint immediately", "No! Random B-tree page fetches over >15–20% of a table cost MORE disk I/O than reading sequentially", "Stats are broken", "Needs VACUUM"], 1, "Smart cost-based optimisers reject low-selectivity indexes cleanly when sequential reads win."),
    qScenario("CTE 1 writes `SELECT * FROM orders` carrying 35 wide JSON/text columns through three joins before keeping 2 integers at the end.", "Why does switching `SELECT *` to `SELECT order_id, customer_id, order_total` drop runtime?", ["Slim tuples keep Hash Join tables fitting inside RAM (`work_mem` / sort buffers) instead of spilling to temp disk!", "SELECT * disables WHERE", "Saves network SQL parsing", "Oracle limits 20 cols"], 0, "Carrying huge unreferenced columns blows RAM buffers cleanly out to disk spills."),
    qScenario("You rewrite `WHERE order_total * 1.1 > 550` into `WHERE order_total > 500` on an indexed `order_total` column.", "What improves?", ["Changes the answer", "Keeps indexed column bare (`order_total > const`), turning a full scan into an Index Range Scan!", "Prevents NULLs", "Fixes rounding"], 1, "Always isolate the indexed column cleanly on one side of a comparison operator."),
    q("advanced", "Wait: in PostgreSQL, when comparing `customers c WHERE EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.customer_id)` against a big `orders` table WITH index `(customer_id)`, vs aggregating ALL orders first—when does `EXISTS` actually shine?", ["EXISTS semi-join short-circuits IMMEDIATELY on match #1 via the index instead of scanning 10M historical orders when `customers` is small!", "NEVER—window functions are always faster", "Only on unindexed heaps", "EXISTS crashes on indexes"], 0, "When outer rows are few and inner index lookups terminate immediately at match #1, indexed EXISTS beats full scans."),
    q("advanced", "If you create `CREATE INDEX idx_email_lower ON customers (LOWER(email))`, which query ACTUALLY uses `idx_email_lower`?", ["WHERE email = 'ava@gmail.com'", "WHERE LOWER(email) = 'ava@gmail.com' (exact matching expression!)", "WHERE TRIM(LOWER(email)) = 'ava@gmail.com'", "WHERE email ILIKE '%gmail.com'"], 1, "Expression indexes match ONLY when the WHERE predicate uses the indexed expression word-for-word cleanly!"),
    q("advanced", "In PostgreSQL 12+, adding `WITH big AS MATERIALIZED (SELECT ...)` stops filter pushdown from the outer query. When SHOULD you actually specify `MATERIALIZED` intentionally?", ["Always on every CTE", "Never", "When an expensive aggregate/API/random CTE is referenced MULTIPLE times downstream so PostgreSQL computes it once instead of re-executing N times!", "When index scans fail"], 2, "Force materialisation selectively to cache expensive multi-reference CTEs, while letting default inline behaviour optimize single-use filters."),
  ],
  takeaways: [
    "Congratulations on finishing all 12 core SQL modules across Beginner, Intermediate, and Advanced SQL!",
    "Put your skills to work next across 15 real multi-table portfolio projects and 12 interview prep guides in Practice.",
  ],
  next: {
    id: "m05-p01",
    connection: "Enter Practice Level: tackle your first standalone SQL portfolio project—building ShopNova's clean regional mailing list.",
  },
});
