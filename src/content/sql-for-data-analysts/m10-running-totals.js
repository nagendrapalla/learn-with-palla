import { lesson, part, p, sql, table, under, warn, h3, ex } from "./_kit.js";

export default lesson({
  id: "m10-running-totals",
  number: 33,
  module: 9,
  title: "Running totals and cumulative revenue",
  subtitle: "Cumulative sums, account ledgers, Pareto curves, and avoiding tied-key RANGE inflation.",
  minutes: 15,
  introduction:
    "Finance dashboards show cumulative MTD revenue alongside daily revenue, and banking ledgers show running account balances after every credit or debit. Adding ORDER BY inside OVER turns SUM into a running sum—provided you control the frame cleanly.",
  objectives: [
    "Write deterministic running sums with ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW",
    "Include PARTITION BY cleanly so TrustBank account 10's balance never bleeds into account 20",
    "Combine running sums with whole-table window denominators for cumulative Pareto revenue shares",
  ],
  parts: [
    part("running-sums", "Cumulative frames", "1. Running totals and ledger balances", [
      p(
        "Putting ORDER BY inside SUM(...) OVER (...) switches SQL from whole-partition totals to cumulative sums up to the current row. Always specify ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW plus a unique tie-breaker:",
      ),
      table(
        ["Default behaviour when ORDER BY is present", "Explicit ROWS frame"],
        ["ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW", "Fixed physical step", "Treats each physical row one-by-one"],
        ["RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW (default!)", "Logical peer step", "Combines ALL tied dates into the same sum on every tied row!"],
      ),
      sql(
        `SELECT day,
       daily_orders,
       revenue,
       SUM(revenue) OVER (
         ORDER BY day
         ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
       ) AS cumulative_revenue
FROM daily_orders
ORDER BY day;`,
        {
          output: `day        | daily_orders | revenue | cumulative_revenue
-----------+--------------+---------+-------------------
2025-01-01 |           10 |    1200 |               1200
2025-01-02 |           14 |    1680 |               2880
2025-01-03 |           12 |    1440 |               4320
2025-01-04 |           18 |    2160 |               6480
2025-01-05 |           16 |    1920 |               8400
2025-01-06 |           20 |    2400 |              10800
2025-01-07 |           22 |    2640 |              13440
2025-01-08 |           17 |    2040 |              15480`,
        },
      ),
      under("Why default RANGE breaks ledger ties", [
        p(
          "Suppose two transactions occur on '2025-02-03'. With omitted frame (= RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW), SQL treats both rows as equal peers and displays the combined closing balance on BOTH rows instead of stepping cleanly row by row!",
        ),
      ]),
    ]),
  ],
  mistakes: [
    h3("Common mistakes at this stage"),
    warn(
      "Forgetting PARTITION BY account_id on multi-account running balances",
      "Omitting PARTITION BY account_id carries Account 10's ending balance straight into Account 20's opening balance!",
    ),
    warn(
      "Using ORDER BY non_unique_date alone without ROWS or a tie-breaker",
      "Two orders placed on the same day receive identical cumulative values unless you include order_id in ORDER BY and specify ROWS.",
    ),
  ],
  exercises: [
    ex(
      "m10-l1-ex1",
      "predict",
      "Final row of a running total",
      "On daily_orders (Jan 1 through Jan 8), what does the final row's cumulative_revenue (15,480) equal in relation to SUM(revenue)?",
      "SELECT SUM(revenue) AS total_rev,\n       MAX(cum_rev) AS final_running_rev\nFROM (\n  SELECT revenue,\n         SUM(revenue) OVER (ORDER BY day ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS cum_rev\n  FROM daily_orders\n) t;",
      `total_rev | final_running_rev
----------+------------------
    15480 |             15480`,
      ["When summing positive values, the final running-total row always reconciles with grand total SUM(revenue)."],
      "SELECT SUM(revenue) AS total_rev,\n       MAX(cum_rev) AS final_running_rev\nFROM (\n  SELECT revenue,\n         SUM(revenue) OVER (ORDER BY day ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS cum_rev\n  FROM daily_orders\n) t;",
      "Reconciling the ending running total back to SUM(revenue) = 15,480 confirms zero missing days or double counting.",
    ),
    ex(
      "m10-l1-ex2",
      "fix",
      "Eliminate tied-date duplicate running sums",
      "Customer 104 Maya Lin ordered on Dec 18, Jan 10, Jan 11, Jan 12, and Mar 15. Fix this running total query to include order_id tie-breaker AND explicit ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW.",
      "SELECT order_id, order_date, order_total,\n       SUM(order_total) OVER (ORDER BY order_date) AS running_spend\nFROM orders\nWHERE customer_id = 104\nORDER BY order_date, order_id;",
      `order_id | order_date | order_total | running_spend
---------+------------+-------------+--------------
    5003 | 2024-12-18 |         380 |           380
    5005 | 2025-01-10 |         149 |           529
    5006 | 2025-01-11 |          75 |           604
    5007 | 2025-01-12 |         220 |           824
    5017 | 2025-03-15 |         149 |           973`,
      ["Add order_id to ORDER BY and append ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW."],
      "SELECT order_id, order_date, order_total,\n       SUM(order_total) OVER (ORDER BY order_date, order_id ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS running_spend\nFROM orders\nWHERE customer_id = 104\nORDER BY order_date, order_id;",
      "Explicit ROWS + unique tie-breaker guarantee strict row-by-row step accumulation even when dates collide.",
    ),
    ex(
      "m10-l1-ex3",
      "complete",
      "Partitioned running balance on TrustBank",
      "Deduplicate transactions by txn_id first (keeping event_seq = 1,3,4,5,6,7), then complete PARTITION BY so running balances stay separate per account_id.",
      "WITH clean_txns AS (\n  SELECT event_seq, txn_id, account_id, txn_date,\n         CASE WHEN txn_type = 'credit' THEN amount ELSE -amount END AS signed_amt,\n         ROW_NUMBER() OVER (PARTITION BY txn_id ORDER BY updated_at DESC, event_seq DESC) AS rn\n  FROM transactions\n)\nSELECT account_id, txn_date, signed_amt,\n       SUM(signed_amt) OVER (\n         ___ account_id\n         ORDER BY txn_date, txn_id\n         ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW\n       ) AS running_balance\nFROM clean_txns\nWHERE rn = 1\nORDER BY account_id, txn_date, txn_id;",
      `account_id | txn_date   | signed_amt | running_balance
-----------+------------+------------+----------------
        10 | 2025-02-01 |        500 |             500
        10 | 2025-02-03 |       -200 |             300
        10 | 2025-02-05 |       -450 |            -150
        10 | 2025-02-08 |        300 |             150
        20 | 2025-02-02 |       1000 |            1000
        20 | 2025-02-06 |       -250 |             750`,
      ["Use PARTITION BY account_id inside OVER."],
      "WITH clean_txns AS (\n  SELECT event_seq, txn_id, account_id, txn_date,\n         CASE WHEN txn_type = 'credit' THEN amount ELSE -amount END AS signed_amt,\n         ROW_NUMBER() OVER (PARTITION BY txn_id ORDER BY updated_at DESC, event_seq DESC) AS rn\n  FROM transactions\n)\nSELECT account_id, txn_date, signed_amt,\n       SUM(signed_amt) OVER (\n         PARTITION BY account_id\n         ORDER BY txn_date, txn_id\n         ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW\n       ) AS running_balance\nFROM clean_txns\nWHERE rn = 1\nORDER BY account_id, txn_date, txn_id;",
      "Account 10 hits an overdraft of -150 on 2025-02-05 cleanly while Account 20 begins fresh at 1,000!",
    ),
    ex(
      "m10-l1-ex4",
      "build",
      "Cumulative daily orders count",
      "Compute running_orders over daily_orders ordered by day using explicit ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW.",
      "SELECT day, daily_orders,\n       SUM(daily_orders) OVER (ORDER BY day ___) AS running_orders\nFROM daily_orders\nORDER BY day;",
      `day        | daily_orders | running_orders
-----------+--------------+---------------
2025-01-01 |           10 |             10
2025-01-02 |           14 |             24
2025-01-03 |           12 |             36
2025-01-04 |           18 |             54
2025-01-05 |           16 |             70
2025-01-06 |           20 |             90
2025-01-07 |           22 |            112
2025-01-08 |           17 |            129`,
      ["Add ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW."],
      "SELECT day, daily_orders,\n       SUM(daily_orders) OVER (ORDER BY day ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS running_orders\nFROM daily_orders\nORDER BY day;",
      "Total orders accumulate cleanly day by day to 129 on January 8.",
    ),
    ex(
      "m10-l1-ex5",
      "build",
      "Pareto cumulative product revenue curve",
      "Build a CTE prod_rev (valid item revenue per product), then compute cumulative revenue share % (`cum_share_pct`, rounded to 1 decimal) ordered from top-earning product downward LIMIT 5.",
      "WITH prod_rev AS (\n  SELECT p.product_name, SUM(oi.line_total) AS rev\n  FROM order_items oi INNER JOIN products p ON p.product_id = oi.product_id\n  GROUP BY p.product_name\n)\nSELECT product_name, rev,\n       ROUND(100.0 * ___ / SUM(rev) OVER (), 1) AS cum_share_pct\nFROM prod_rev\nORDER BY rev DESC, product_name ASC\nLIMIT 5;",
      `product_name            | rev  | cum_share_pct
------------------------+------+--------------
4K USB-C Monitor        | 1996 |          31.4
Pro Laptop 14           | 1299 |          51.8
Noise-Cancel Headphones |  996 |          67.4
Ergonomic Desk Chair    |  760 |          79.3
Wireless Dock           |  447 |          86.4`,
      ["Put SUM(rev) OVER (ORDER BY rev DESC, product_name ASC ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) in the numerator."],
      "WITH prod_rev AS (\n  SELECT p.product_name, SUM(oi.line_total) AS rev\n  FROM order_items oi INNER JOIN products p ON p.product_id = oi.product_id\n  GROUP BY p.product_name\n)\nSELECT product_name, rev,\n       ROUND(100.0 * SUM(rev) OVER (ORDER BY rev DESC, product_name ASC ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) / SUM(rev) OVER (), 1) AS cum_share_pct\nFROM prod_rev\nORDER BY rev DESC, product_name ASC\nLIMIT 5;",
      "Just the top 4 products generate 79.3% of ShopNova's item revenue!",
    ),
    ex(
      "m10-l1-ex6",
      "challenge",
      "Ending running balance per account",
      "After deduplicating TrustBank transactions and computing running_balance per account_id, pull ONLY each account's final closing row (latest txn_date, txn_id) so you can reconcile against ledger closing balances.",
      "WITH clean_txns AS (\n  SELECT event_seq, txn_id, account_id, txn_date,\n         CASE WHEN txn_type = 'credit' THEN amount ELSE -amount END AS signed_amt,\n         ROW_NUMBER() OVER (PARTITION BY txn_id ORDER BY updated_at DESC, event_seq DESC) AS rn\n  FROM transactions\n),\nledgers AS (\n  SELECT account_id, txn_date, txn_id,\n         SUM(signed_amt) OVER (PARTITION BY account_id ORDER BY txn_date, txn_id ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS running_balance,\n         ___ AS rev_rn\n  FROM clean_txns\n  WHERE rn = 1\n)\nSELECT account_id, txn_date AS last_txn_date, running_balance AS ending_balance\nFROM ledgers\nWHERE rev_rn = 1\nORDER BY account_id;",
      `account_id | last_txn_date | ending_balance
-----------+---------------+---------------
        10 | 2025-02-08    |            150
        20 | 2025-02-06    |            750`,
      ["Add ROW_NUMBER() OVER (PARTITION BY account_id ORDER BY txn_date DESC, txn_id DESC) inside ledgers, then filter rev_rn = 1."],
      "WITH clean_txns AS (\n  SELECT event_seq, txn_id, account_id, txn_date,\n         CASE WHEN txn_type = 'credit' THEN amount ELSE -amount END AS signed_amt,\n         ROW_NUMBER() OVER (PARTITION BY txn_id ORDER BY updated_at DESC, event_seq DESC) AS rn\n  FROM transactions\n),\nledgers AS (\n  SELECT account_id, txn_date, txn_id,\n         SUM(signed_amt) OVER (PARTITION BY account_id ORDER BY txn_date, txn_id ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS running_balance,\n         ROW_NUMBER() OVER (PARTITION BY account_id ORDER BY txn_date DESC, txn_id DESC) AS rev_rn\n  FROM clean_txns\n  WHERE rn = 1\n)\nSELECT account_id, txn_date AS last_txn_date, running_balance AS ending_balance\nFROM ledgers\nWHERE rev_rn = 1\nORDER BY account_id;",
      "Account 10 ends at +150 (reconciling 500 - 200 - 450 + 300) and Account 20 ends at +750 (1000 - 250).",
    ),
  ],
  takeaways: [
    "Always append ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW with a unique tie-breaker when computing running totals.",
    "Include PARTITION BY entity_id so cumulative ledgers reset cleanly between accounts.",
  ],
  references: [
    {
      title: "PostgreSQL Window Frame Specification",
      author: "PostgreSQL Global Development Group",
      url: "https://www.postgresql.org/docs/16/sql-expressions.html#SYNTAX-WINDOW-FUNCTIONS",
      note: "ROWS vs RANGE frame boundaries.",
    },
    {
      title: "MySQL 8.0 Window Function Frame Specification",
      author: "Oracle Corporation",
      url: "https://dev.mysql.com/doc/refman/8.0/en/window-functions-frames.html",
      note: "UNBOUNDED PRECEDING and peer group handling.",
    },
  ],
  next: {
    id: "m10-lag-lead-growth",
    connection: "Measure day-over-day growth and days between repeat orders with LAG() and LEAD().",
  },
});
