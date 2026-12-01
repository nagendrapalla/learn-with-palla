import { review, q, qScenario } from "./_kit.js";

export default review({
  id: "m07-review",
  module: 6,
  title: "Module 6 review: Subqueries and Set Operations",
  subtitle: "Recap, mini project, real-world case study, and 15-question quiz.",
  minutes: 20,
  introduction:
    "You have learned scalar/IN subqueries, correlated per-row comparisons, derived tables for two-stage aggregations, and vertical set operations (UNION ALL, INTERSECT, EXCEPT/MINUS). Consolidate everything cleanly.",
  objectives: [
    "Avoid scalar cardinality crashes and duplicate-alias bugs in correlated subqueries",
    "Compute averages-of-totals and customer histograms via derived tables (`) t` without AS)",
    "Compare datasets vertically across dialects using UNION ALL, INTERSECT, and EXCEPT/MINUS",
  ],
  ids: [
    "m07-scalar-and-in-subqueries",
    "m07-exists-and-correlated",
    "m07-derived-tables",
    "m07-set-operations",
  ],
  notes: [
    "Ensure scalar subqueries guarantee <= 1 row via aggregates (`AVG`, `MIN`, `MAX`) rather than raw `=` filters on un-grouped tables.",
    "Give inner tables in correlated subqueries distinct aliases (`o2`) and check tie behaviour on MAX dates.",
    "Always give derived tables in FROM a short alias without `AS`: `) t` for Oracle + PG + MySQL compatibility.",
    "Use UNION ALL by default for stacking, INTERSECT for overlap, and EXCEPT (PostgreSQL/MySQL 8.0.31+) / MINUS (Oracle) for diffs.",
  ],
  project: {
    short: "Order frequency histogram & multi-category buyers",
    block: {
      title: "Build a buyer order-count histogram via derived table + reconcilable total",
      goal: "Bucket active ShopNova buyers by their completed order count ('1 order', '2 orders', '3+ orders'), count buyers per bucket, and sum bucketed orders.",
      requirements: [
        "Build a per-customer derived table `c` counting orders per `customer_id` (`FROM orders GROUP BY customer_id`)",
        "Use `CASE WHEN` in the outer query to map buyers into `'1 order'`, `'2 orders'`, `'3+ orders'`",
        "Report `COUNT(*) AS buyers` and `SUM(orders_placed) AS orders_in_bucket`",
        "Verify buyers sum to 8 and orders sum to 18",
      ],
      steps: [
        "Write the inner derived table grouping `orders` by `customer_id`.",
        "Alias it cleanly as `) c` (omitting `AS` for Oracle).",
        "Group outer query by the bucket expression and sort cleanly.",
      ],
      starter: {
        filename: "m06_order_histogram.sql",
        code: `SELECT CASE
         WHEN orders_placed = 1 THEN '1 order'
         WHEN orders_placed = 2 THEN '2 orders'
         ELSE '3+ orders'
       END AS bucket,
       COUNT(*) AS buyers,
       ___ AS orders_in_bucket
FROM (___) c
GROUP BY ___
ORDER BY bucket;`,
      },
      stretch: [
        "Run an INTERSECT check confirming which buyers purchased BOTH Electronics AND Home products (`101`, `104`, `108`).",
        "Compute overall average lifetime orders per active buyer (2.25) from the derived table.",
      ],
      solution: {
        filename: "m06_order_histogram.sql",
        code: `SELECT CASE
         WHEN orders_placed = 1 THEN '1 order'
         WHEN orders_placed = 2 THEN '2 orders'
         ELSE '3+ orders'
       END AS bucket,
       COUNT(*) AS buyers,
       SUM(orders_placed) AS orders_in_bucket
FROM (
  SELECT customer_id, COUNT(*) AS orders_placed
  FROM orders
  GROUP BY customer_id
) c
GROUP BY CASE
           WHEN orders_placed = 1 THEN '1 order'
           WHEN orders_placed = 2 THEN '2 orders'
           ELSE '3+ orders'
         END
ORDER BY bucket;`,
        output: `bucket    | buyers | orders_in_bucket
----------+--------+-----------------
1 order   |      3 |                3
2 orders  |      2 |                4
3+ orders |      3 |               11`,
      },
      solutionNote:
        "3 + 2 + 3 = 8 active buyers and 3 + 4 + 11 = 18 total orders—proving two-stage grouping lost zero records.",
    },
  },
  real: {
    lead: "Symmetric EXCEPT checks and two-stage derived tables turn risky rewrites and multi-level summaries into auditable logic.",
    helpsTitle: "How Module 6 pays off at work",
    helps: [
      { title: "Zero-regret refactors", text: "Comparing `old_q EXCEPT new_q` proves row-for-row correctness before replacing legacy reporting queries." },
      { title: "True LTV metrics", text: "Aggregating to customer grain in FROM first solves nested-aggregate errors like `AVG(SUM(order_total))`." },
      { title: "Fast overlap cohorts", text: "INTERSECT reveals cross-category shoppers instantly without messy multi-alias self-joins." },
    ],
    title: "The multi-row scalar crash on a promo launch",
    text: [
      "A pricing script filtered `WHERE price = (SELECT price FROM products WHERE tag = 'featured')`. For months only one item held `'featured'`, so the report ran fine.",
      "The morning marketing tagged a second item `'featured'`, the scalar subquery returned 2 rows and crashed the automated pricing sync in production until changed to `IN` / `MAX`.",
    ],
    takeaway: "Use = with subqueries ONLY when cardinality <= 1 row is mathematically enforced by an aggregate or primary key.",
    tryIt: [
      "Run ShopNova `AVG(total_spent)` from a `customer_totals` derived table vs `SUM(order_total)/COUNT(*)` to confirm 798.75 vs 355.",
      "Check Electronics EXCEPT Home buyers cleanly on your local database.",
    ],
  },
  quiz: [
    q("concept", "How many columns and rows may a scalar subquery return inside `WHERE x > (...)`?", ["Any number", "At most 1 column and at most 1 row", "Up to 10 rows", "Exactly 1 row never 0"], 1, "Scalar subqueries fail at runtime if > 1 row returns; 0 rows safely becomes NULL."),
    q("concept", "Why prefer `UNION ALL` over `UNION` whenever inputs are already distinct or duplicates should stay?", ["UNION ALL keeps schemas flexible", "UNION forces an expensive deduplicating sort across all columns", "Oracle forbids UNION", "UNION ALL drops NULLs"], 1, "UNION executes a full DISTINCT pass; UNION ALL simply appends rows linearly."),
    q("concept", "Which set operator subtracts query B's rows from query A cleanly in Oracle 19c?", ["EXCEPT", "DIFF", "MINUS", "NOT UNION"], 2, "Oracle historically uses MINUS (PostgreSQL and MySQL 8.0.31+ use EXCEPT)."),
    q("concept", "Where must a single `ORDER BY` clause appear when sorting the output of `SELECT ... UNION ALL SELECT ...`?", ["In the first SELECT", "At the very end after the final SELECT", "Repeated identically in every branch", "Anywhere"], 1, "Set operations sort only the unified final result via one trailing ORDER BY."),
    q("concept", "Why do we write `) t` instead of `) AS t` on derived tables in FROM?", ["PostgreSQL requires omitting AS", "Oracle fails with ORA-00933 on AS before table aliases, while ) t works in PG, MySQL, and Oracle", "SQLite forbids AS", "Derived tables must be named t"], 1, "Omitting AS keeps every derived table portable across PostgreSQL, MySQL, and Oracle."),
    q("concept", "In SQL `AVG(SUM(order_total))` fails with aggregate-nesting error. How do derived tables solve it?", ["Switch AVG to OVER()", "Compute `SUM(order_total) AS tot` grouped by customer inside a FROM subquery, then run `AVG(tot)` outside", "Put HAVING outside", "Use DISTINCT"], 1, "Stage 1 computes per-customer sums; Stage 2 averages those customer rows in the outer query."),
    q("concept", "What happens in a `UNION ALL` when branch 1 outputs 2 columns and branch 2 outputs 1 column?", ["SQL pads missing column with NULL", "Syntax/shape error: every branch must match column count and compatible types", "MySQL merges columns automatically", "Branch 2 is dropped"], 1, "Add explicit placeholders like `NULL AS col2` to balance schemas."),
    qScenario("You want products priced equal to the cheapest Home item (`75`). Someone writes `WHERE list_price = (SELECT list_price FROM products WHERE category = 'Home')`.", "What happens when 4 Home items exist?", ["Picks the cheapest 75 automatically", "Runtime cardinality error ('subquery returns more than one row')", "Returns all 4", "Returns NULL"], 1, "Replace raw column with `MIN(list_price)` so the subquery returns strictly 1 row (75)."),
    qScenario("You test `WHERE o.order_date = (SELECT MAX(order_date) FROM orders WHERE customer_id = customer_id)` (forgetting inner alias o2).", "What subtle bug occurs?", ["Inner `customer_id = customer_id` matches ALL rows in orders, comparing every order to the GLOBAL company max date instead of each customer's own!", "Syntax error immediately", "Returns zero rows", "Always matches every order"], 0, "Always qualify inner aliases (`o2.customer_id = o.customer_id`) so correlated references stay unmistakable."),
    qScenario("A colleague refactors a slow legacy query into a faster version. Both return `order_id, customer_id` (all unique).", "How can she prove bit-for-bit parity across PostgreSQL in one query?", ["Compare `COUNT(*)` alone", "Check `(SELECT * FROM old_q EXCEPT SELECT * FROM new_q) UNION ALL (SELECT * FROM new_q EXCEPT SELECT * FROM old_q)` returns 0 rows", "Compare MAX(order_id)", "Compare first 10 rows"], 1, "Same row counts can mask swapped rows! Symmetric EXCEPT guarantees identical row content."),
    qScenario("ShopNova customer 104 placed orders on Dec 18, Jan 10, Jan 11, Jan 12, and Mar 15. Suppose tomorrow she places TWO orders on Mar 20 (`5019`, `5020`).", "What does correlated `WHERE o.order_date = (SELECT MAX(o2.order_date) ...)` return for customer 104?", ["Only 5020", "BOTH 5019 and 5020 (ties on the max date!)", "NULL", "Error"], 1, "Correlated equality matches EVERY row sharing MAX(order_date)—use ROW_NUMBER() = 1 if strictly 1 row per buyer is required."),
    qScenario("Branch 1 runs `SELECT customer_id AS id FROM ... UNION ALL SELECT name AS cust_name FROM ...` (incompatible int vs string).", "What determines output column names AND compatibility?", ["Column names come from the FIRST SELECT; types must be safely compatible across branches", "Column names concatenate automatically", "Second query overrides first column names", "ORDER BY fixes types"], 0, "Set operations always inherit headers from branch 1 and fail on incompatible int/varchar columns unless explicitly cast."),
    q("advanced", "How does SQL handle NULL values differently in `WHERE` vs inside `INTERSECT` / `EXCEPT`?", ["Both ignore NULLs identically", "In set ops (`UNION`, `INTERSECT`, `EXCEPT`), two NULLs ARE treated as equal peers—unlike `=` in WHERE!", "Set ops throw errors on NULLs", "INTERSECT drops all NULL rows"], 1, "Remember SQL's rule: `NULL = NULL` is UNKNOWN in WHERE, whereas `INTERSECT`/`EXCEPT`/`DISTINCT`/`GROUP BY` consider two NULLs identical!"),
    q("advanced", "If you run `(SELECT a FROM t1 UNION ALL SELECT a FROM t2) EXCEPT SELECT a FROM t3`, how does SQL evaluate set precedence without parentheses?", ["Strictly left-to-right", "In ANSI SQL / PostgreSQL, INTERSECT binds tighter than UNION and EXCEPT (just like * before +)!", "UNION always runs last", "Parentheses are always invalid"], 1, "Standard SQL gives INTERSECT highest set-op precedence—add parentheses explicitly whenever mixing set operators!"),
    q("advanced", "When can a correlated `AVG(o2.order_total)` subquery outperform naive self-joins yet lag behind `OVER (PARTITION BY ...)`?", ["When customers have millions of rows and planner fails to decorrelate, running nested loops repeatedly vs 1 pass window sort/hash", "Correlated always runs slower on primary keys", "Window functions scan twice", "Both always produce identical EXPLAIN plans"], 0, "Window functions (`Module 8/9`) guarantee single-pass partitioning reliably across engines."),
  ],
  takeaways: [
    "Always verify scalar cardinality, qualify inner aliases (`o2`), and omit `AS` on derived table names (`) t`).",
    "Use UNION ALL by default and symmetric EXCEPT/MINUS to audit SQL refactors.",
  ],
  next: {
    id: "m08-cte-pipelines",
    connection: "Step into Module 7 to refactor nested subqueries into top-to-bottom CTE pipelines and recursive trees.",
  },
});
