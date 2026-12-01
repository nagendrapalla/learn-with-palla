import { review, q, qScenario } from "./_kit.js";

export default review({
  id: "m09-review",
  module: 8,
  title: "Module 8 review: Window Ranking and Partitions",
  subtitle: "Recap, mini project, real-world case study, and 15-question quiz.",
  minutes: 20,
  introduction:
    "Window ranking and deduplication show up in almost every data-analyst SQL screen. Lock down OVER (PARTITION BY ...), ROW_NUMBER dedupes, RANK vs DENSE_RANK tie behaviour, and NTILE quantiles cleanly.",
  objectives: [
    "Calculate partition totals and revenue shares alongside row detail without collapsing rows",
    "Deduplicate noisy logs deterministically using ROW_NUMBER() + primary-key tie-breakers inside a CTE",
    "Choose accurately between ROW_NUMBER, RANK, DENSE_RANK, and NTILE for leaderboards and quantiles",
  ],
  ids: [
    "m09-over-partition-by",
    "m09-row-number-dedupe",
    "m09-rank-dense-rank",
    "m09-ntile-deciles",
  ],
  notes: [
    "OVER () scans the whole result; OVER (PARTITION BY col) computes independently per slice without reducing row count.",
    "Always wrap ROW_NUMBER() / DENSE_RANK() inside a WITH CTE before filtering `WHERE rn = 1`.",
    "ROW_NUMBER splits ties strictly 1,2,3; RANK skips numbers after ties (`1,2,2,4`); DENSE_RANK keeps dense tiers (`1,2,2,3`).",
    "NTILE(N) distributes leftovers to early buckets and crosses tied boundaries cleanly to keep equal sizes.",
  ],
  project: {
    short: "Category Top-2 Leaderboard + Pareto revenue share",
    block: {
      title: "Rank Top-2 products per category with DENSE_RANK and category revenue share",
      goal: "Aggregate item sales by (category, product_name), compute each product's share of its category revenue (%), rank with DENSE_RANK() OVER (PARTITION BY category ...), and keep ranks <= 2.",
      requirements: [
        "Aggregate `order_items JOIN products` to 1 row per `(p.category, p.product_name)` summing `oi.line_total`",
        "Attach `cat_share_pct` (`100.0 * rev / SUM(rev) OVER (PARTITION BY category)`) rounded to 1 decimal",
        "Rank with `DENSE_RANK() OVER (PARTITION BY category ORDER BY rev DESC)` so tied top sellers stay intact",
        "Filter in an outer query `WHERE dr <= 2` and sort by `category ASC, dr ASC, product_name ASC`",
      ],
      steps: [
        "Compute product revenue per category inside CTE `prod_rev`.",
        "In CTE `ranked`, apply both `SUM(rev) OVER (PARTITION BY category)` and `DENSE_RANK() OVER (...)`.",
        "Filter `WHERE dr <= 2` cleanly outside.",
      ],
      starter: {
        filename: "m08_top2_per_category.sql",
        code: `WITH prod_rev AS (
  SELECT p.category, p.product_name, SUM(oi.line_total) AS revenue
  FROM order_items oi
  INNER JOIN products p ON p.product_id = oi.product_id
  GROUP BY p.category, p.product_name
),
ranked AS (
  SELECT category, product_name, revenue,
         ___ AS cat_share_pct,
         ___ AS dr
  FROM prod_rev
)
SELECT category, product_name, revenue, cat_share_pct, dr
FROM ranked
WHERE dr <= 2
ORDER BY category, dr, product_name;`,
      },
      stretch: [
        "Swap `DENSE_RANK()` for `RANK()` and notice whether Top-2 changes when #1 ties cleanly.",
        "Exclude orphan item 9025 by inner joining `orders` inside `prod_rev` and observe how Home shares shift!",
      ],
      solution: {
        filename: "m08_top2_per_category.sql",
        code: `WITH prod_rev AS (
  SELECT p.category, p.product_name, SUM(oi.line_total) AS revenue
  FROM order_items oi
  INNER JOIN products p ON p.product_id = oi.product_id
  GROUP BY p.category, p.product_name
),
ranked AS (
  SELECT category, product_name, revenue,
         ROUND(100.0 * revenue / SUM(revenue) OVER (PARTITION BY category), 1) AS cat_share_pct,
         DENSE_RANK() OVER (PARTITION BY category ORDER BY revenue DESC) AS dr
  FROM prod_rev
)
SELECT category, product_name, revenue, cat_share_pct, dr
FROM ranked
WHERE dr <= 2
ORDER BY category, dr, product_name;`,
        output: `category    | product_name            | revenue | cat_share_pct | dr
------------+-------------------------+---------+---------------+---
Electronics | 4K USB-C Monitor        |    1996 |          39.6 |  1
Electronics | Pro Laptop 14           |    1299 |          25.8 |  2
Home        | Ergonomic Desk Chair    |     760 |          64.7 |  1
Home        | Standing Desk Converter |     220 |          18.7 |  2
Office      | Desk Mat XL             |      83 |          53.5 |  1
Office      | Hardcover Notebook Set  |      72 |          46.5 |  2`,
      },
      solutionNote:
        "Wait—remember in Electronics 4K USB-C Monitor + Pro Laptop 14 make up 65.4% of Electronics revenue cleanly! Combining GROUP BY in CTE 1 + multiple OVER windows in CTE 2 handles Top-N-per-group cleanly across all SQL dialects.",
    },
  },
  real: {
    lead: "Webhook retries, at-least-once streaming pipelines, and tied product rankings make ROW_NUMBER() and DENSE_RANK() daily essentials.",
    helpsTitle: "How Module 8 safeguards streaming and executive data",
    helps: [
      { title: "Idempotent silver tables", text: "ROW_NUMBER() partitioned by natural event key strips duplicate webhook retries like txn_id 7002 cleanly." },
      { title: "Fair tied leaderboards", text: "DENSE_RANK() keeps tied performers visible instead of arbitrarily dropping ties under ROW_NUMBER()." },
      { title: "Equal quantile cohorts", text: "NTILE(10) slices top decile VIPs without needing hard-coded dollar thresholds that rot over time." },
    ],
    title: "When nondeterministic ROW_NUMBER broke A/B test attribution",
    text: [
      "An analytics engineer deduplicated user signup events with `ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY signup_date DESC)`—without adding `event_id DESC` as a tie-breaker.",
      "Whenever an app retried twice inside the same day, overnight table rebuilds flipped which attribution channel kept `rn = 1`, making marketing channel reports jump 8% up and down between identical runs.",
    ],
    takeaway: "Always end every deduplicating ORDER BY with a unique primary key (`updated_at DESC, id DESC`).",
    tryIt: [
      "Compare `ROW_NUMBER()`, `RANK()`, and `DENSE_RANK()` across tied list_prices (`149`, `75`) in ShopNova products.",
      "Audit `COUNT(*) - COUNT(DISTINCT txn_id)` on TrustBank transactions.",
    ],
  },
  quiz: [
    q("concept", "How do `GROUP BY` and `OVER (PARTITION BY ...)` differ regarding row count?", ["Both collapse groups into 1 row each", "OVER keeps all input detail rows visible while repeating partition aggregates onto each row", "OVER collapses null keys only", "GROUP BY keeps all rows"], 1, "Window functions never shrink input row count by themselves."),
    q("concept", "Why can't you filter `WHERE ROW_NUMBER() OVER (...) = 1` directly inside the same query?", ["Window syntax lacks booleans", "SQL executes WHERE BEFORE window evaluation in SELECT—wrap the window column in a CTE first", "Only Oracle rejects it", "ROW_NUMBER returns strings"], 1, "Logical execution order runs WHERE -> GROUP BY -> WINDOW -> SELECT -> ORDER BY."),
    q("concept", "For values `[100, 90, 90, 80]` sorted descending, what ranks does `RANK()` produce?", ["1, 2, 3, 4", "1, 2, 2, 3", "1, 2, 2, 4", "1, 1, 2, 3"], 2, "RANK() skips position #3 because two items tied at #2."),
    q("concept", "For values `[100, 90, 90, 80]` sorted descending, what ranks does `DENSE_RANK()` produce?", ["1, 2, 2, 4", "1, 2, 2, 3", "1, 2, 3, 4", "1, 1, 1, 2"], 1, "DENSE_RANK() never skips rank numbers—perfect for 'top 3 distinct price tiers'."),
    q("concept", "Does `ROW_NUMBER()` ever output two rows sharing `rn = 1` inside the same partition?", ["Yes on ties", "No—ROW_NUMBER always produces strictly distinct consecutive integers 1, 2, 3...", "Only on NULLs", "Only in MySQL"], 1, "Use ROW_NUMBER() = 1 when strictly 1 winning survivor is needed per dedupe key."),
    q("concept", "When partitioning 10 rows with `NTILE(4)`, what sizes do buckets 1..4 receive?", ["4, 2, 2, 2", "3, 3, 2, 2", "2, 2, 3, 3", "2, 2, 2, 4"], 1, "10 % 4 = 2 remainder rows, distributed 1 each to the FIRST 2 buckets (`3, 3, 2, 2`)."),
    q("concept", "In `WITH r AS (SELECT p.category, SUM(oi.line_total) AS rev, DENSE_RANK() OVER (PARTITION BY p.category ORDER BY SUM(oi.line_total) DESC) AS dr ... GROUP BY ...)`, why does `SUM(...)` inside `OVER` work without an extra subquery?", ["SQL evaluates GROUP BY aggregates BEFORE window functions in SELECT", "Because DENSE_RANK runs before GROUP BY", "Only SQLite allows it", "SUM ignores GROUP BY here"], 0, "Window functions evaluate AFTER GROUP BY/HAVING finishes producing the group summaries."),
    qScenario("Products 8 and 9 both list at $75, and 4 and 5 both list at $149. Marketing wants 'all products sharing the top 3 price tiers in the company'.", "Which window function accurately includes ALL ties?", ["ROW_NUMBER() <= 3", "RANK() <= 3", "DENSE_RANK() <= 3", "NTILE(3) = 1"], 2, "Wait: let's verify price tiers 1299(#1), 499(#2), 380(#3)—if the 3rd tier happens to tie, DENSE_RANK() <= 3 guarantees all 3 distinct price tiers!"),
    qScenario("You want to score customers 1–5 on lifetime spend where score `5` means TOP spenders (just like CRM RFM).", "Which `NTILE(5)` ordering assigns top spenders score `5`?", ["ORDER BY spend DESC", "ORDER BY spend ASC", "ORDER BY customer_id ASC", "PARTITION BY spend"], 1, "Because NTILE assigns bucket 1 first and bucket N last, sorting spend ASC places highest spenders cleanly into bucket 5!"),
    qScenario("Two transactions for the same `txn_id = 7002` share identical `updated_at` timestamp down to the second, with `event_seq = 2` vs `3`.", "Why add `, event_seq DESC` inside `ORDER BY updated_at DESC, event_seq DESC`?", ["Breaks ties deterministically so repeated ETL runs never pick row 2 today and row 3 tomorrow", "Speeds up COUNT(*)", "Prevents divide by zero", "Makes RANK match DENSE_RANK"], 0, "Primary-key tie-breakers make deduplication 100% deterministic."),
    qScenario("12 ShopNova products (`18..1299`) are split via `NTILE(4) OVER (ORDER BY list_price ASC, product_id ASC)`. Mechanical Keyboard (#4) and Wireless Dock (#5) both cost $149.", "Where can those two tied products end up?", ["Forced into the same quartile always", "Keyboard (#4) lands in Quartile 2 while Wireless Dock (#5) splits into Quartile 3 to maintain 3 rows per quartile", "Both get NULL quartile", "NTILE drops ties"], 1, "NTILE enforces equal bucket counts—splitting ties across buckets! Use PERCENT_RANK if identical prices must stay grouped."),
    qScenario("A dashboard calculates `SELECT COUNT(*) - COUNT(DISTINCT txn_id) FROM transactions` right after a daily webhook load and sees `1`.", "What does `1` represent?", ["1 NULL row", "1 duplicate transaction row removed by `ROW_NUMBER() = 1` deduplication (for example txn 7002 retry)", "1 missing order", "1 refunded order"], 1, "Comparing raw row count to distinct natural-key count instantly audits duplication volume."),
    q("advanced", "Can a single SELECT evaluate TWO different window functions with DIFFERENT `PARTITION BY` and `ORDER BY` specs (such as `SUM(rev) OVER (PARTITION BY category)` AND `SUM(rev) OVER ()`)?", ["No—only one OVER per query", "Yes—SQL executes multiple independent window specifications in one query (sorting/hashing separately as needed)", "Requires two CTEs", "Fails in MySQL"], 1, "Mixing partition granularities in one SELECT (`value / SUM(value) OVER (PARTITION BY cat)`) is a core strength of window syntax."),
    q("advanced", "How do PostgreSQL/Oracle `COUNT(col) OVER ()` and `AVG(col) OVER ()` behave if `col` contains NULLs?", ["Throws error", "Same as GROUP BY aggregates: ignore NULL values cleanly inside each partition!", "Treats NULL as 0", "Drops the NULL row from the result set"], 1, "Windowed AVG/SUM/COUNT(col) skip NULLs without removing rows from output."),
    q("advanced", "Why does Snowflake/BigQuery `QUALIFY ROW_NUMBER() OVER (...) = 1` fail in PostgreSQL, MySQL 8, and Oracle 19c?", ["QUALIFY is non-standard ANSI extension absent in PostgreSQL/MySQL/Oracle 19c—use a `WITH` CTE + `WHERE` instead", "Requires ORDER BY QUALIFY", "Syntax deprecated in SQL-92", "Needs FROM dual"], 0, "Always reach for CTE + WHERE when targeting portable PostgreSQL/MySQL/Oracle SQL."),
  ],
  takeaways: [
    "Wrap window columns in CTEs before filtering; include unique tie-breakers in ORDER BY.",
    "Match ranking semantics carefully: DENSE_RANK for distinct tiers, ROW_NUMBER for dedupe, NTILE for even buckets.",
  ],
  next: {
    id: "m10-running-totals",
    connection: "Move into Module 9 to track cumulative ledgers, LAG/LEAD growth, moving averages, and LAST_VALUE frames.",
  },
});
