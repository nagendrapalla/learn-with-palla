import { interview, qa } from "./_kit.js";

export default interview({
  id: "m10-interview",
  module: 16,
  topicModule: 9,
  title: "Interview questions: Running Totals and Frames",
  about: "LAG/LEAD offsets, ROWS vs RANGE vs GROUPS frames, LAST_VALUE traps, and moving averages",
  introduction:
    "Questions from Module 9 focus on the most frequently tested SQL window subtleties: default RANGE frames on ties, why LAST_VALUE() surprises candidates, and clean rolling-window syntax.",
  basic: [
    qa(
      "basic",
      "What do `LAG()` and `LEAD()` compute, and what do their optional 2nd and 3rd arguments control?",
      [
        "`LAG(col, offset, default)` reads `offset` rows backward in the partition (defaulting to `1` row back and `NULL` at the start); `LEAD()` reads `offset` rows forward.",
      ],
      "SELECT customer_id, order_id, order_date,\n       LAG(order_date) OVER (PARTITION BY customer_id ORDER BY order_date, order_id) AS prev_order_date\nFROM orders\nWHERE customer_id IN (101, 104)\nORDER BY customer_id, order_date, order_id;",
    ),
    qa(
      "basic",
      "Why does `SUM(amount) OVER (ORDER BY day)` produce a running total even without an explicit `ROWS BETWEEN` clause?",
      [
        "Adding `ORDER BY` inside `OVER (...)` switches the window from whole-partition aggregation to cumulative frame `RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW`.",
      ],
      "SELECT day, revenue,\n       SUM(revenue) OVER (ORDER BY day ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS running_rev\nFROM daily_orders\nORDER BY day;",
    ),
    qa(
      "basic",
      "How do you write a 3-day trailing moving average in `daily_orders`?",
      [
        "Specify physical frame bounds `ROWS BETWEEN 2 PRECEDING AND CURRENT ROW` (current row plus the 2 preceding rows equals 3 days).",
      ],
      "SELECT day, daily_orders,\n       ROUND(AVG(daily_orders) OVER (ORDER BY day ROWS BETWEEN 2 PRECEDING AND CURRENT ROW), 2) AS ma_3d\nFROM daily_orders\nORDER BY day;",
    ),
    qa(
      "basic",
      "Does `LAG()` or `LEAD()` respond to a `ROWS BETWEEN` frame clause?",
      [
        "No! `LAG`, `LEAD`, `ROW_NUMBER`, `RANK`, and `DENSE_RANK` always operate over the whole partition's sort order and ignore window frame bounds; only aggregates (`SUM`, `AVG`, `COUNT`) plus `FIRST_VALUE`/`LAST_VALUE`/`NTH_VALUE` use the frame.",
      ],
    ),
    qa(
      "basic",
      "How do you compute day-over-day growth percentage safely in one query?",
      [
        "Grab `LAG(revenue) OVER (ORDER BY day)` and wrap the denominator in `NULLIF(..., 0)` so day 1 (`NULL`) or zero-revenue days never divide by zero.",
      ],
    ),
  ],
  intermediate: [
    qa(
      "intermediate",
      "What critical bug occurs if you rely on `SUM(amount) OVER (ORDER BY txn_date)` when two rows share the same `txn_date`?",
      [
        "Because the omitted default frame is `RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW`, ALL peer rows sharing the same `txn_date` are bundled together into `CURRENT ROW` and receive the SAME combined running total! Use `ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW` (plus a deterministic tie-breaker column) for step-by-step ledger balances.",
      ],
      "SELECT event_seq, account_id, txn_date, amount,\n       SUM(CASE WHEN txn_type = 'credit' THEN amount ELSE -amount END) OVER (\n         PARTITION BY account_id ORDER BY txn_date, event_seq\n         ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW\n       ) AS rows_balance,\n       SUM(CASE WHEN txn_type = 'credit' THEN amount ELSE -amount END) OVER (\n         PARTITION BY account_id ORDER BY txn_date\n       ) AS default_range_balance\nFROM transactions\nWHERE account_id = 10\nORDER BY event_seq;",
    ),
    qa(
      "intermediate",
      "Why does `LAST_VALUE(col) OVER (ORDER BY dt)` usually return the CURRENT row's value instead of the partition's true final value?",
      [
        "Because the default window frame ends at `CURRENT ROW` (`RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW`), so `LAST_VALUE()` cannot see rows ahead unless you explicitly extend the frame to `ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING` (or reverse `ORDER BY dt DESC` with `FIRST_VALUE`).",
      ],
    ),
    qa(
      "intermediate",
      "What subtle trap occurs when `ROWS BETWEEN 6 PRECEDING AND CURRENT ROW` runs over a table that has missing calendar days?",
      [
        "`ROWS 6 PRECEDING` counts 6 physical stored rows regardless of date gaps—if days 3 and 4 had zero orders, `6 PRECEDING` spans 9+ calendar days! Join to a continuous calendar spine first (with `COALESCE(orders, 0)`) or use calendar `RANGE BETWEEN INTERVAL '6 days' PRECEDING AND CURRENT ROW` in PostgreSQL/MySQL.",
      ],
    ),
    qa(
      "intermediate",
      "Why do PostgreSQL and Oracle handle `RANGE BETWEEN INTERVAL '6 days' PRECEDING` differently from SQLite?",
      [
        "PostgreSQL and Oracle support typed `INTERVAL` arithmetic on ordered `DATE`/`TIMESTAMP` columns directly inside `RANGE`, whereas SQLite stores dates as text/numbers and therefore requires joining a calendar spine plus `ROWS BETWEEN` or Julian/epoch day integers.",
      ],
    ),
  ],
  advanced: [
    qa(
      "advanced",
      "What is the difference between `ROWS`, `RANGE`, and ANSI SQL's newer `GROUPS` frame unit?",
      [
        "`ROWS` counts individual rows; `RANGE` groups rows by numeric/interval distance from `ORDER BY`; `GROUPS` counts distinct `ORDER BY` peer groups (so `GROUPS 1 PRECEDING` includes all ties from the immediately preceding distinct date, even across sparse gaps).",
      ],
    ),
    qa(
      "advanced",
      "What does `EXCLUDE CURRENT ROW` or `EXCLUDE TIES` do inside a window frame?",
      [
        "Supported in PostgreSQL 11+ and SQLite 3.28+, `EXCLUDE CURRENT ROW` lets you compute the average of a customer's peer orders WITHOUT including the current order itself inside the window average.",
      ],
    ),
    qa(
      "advanced",
      "How do you detect an intra-day overdraft even when an account finishes the month with a positive closing balance?",
      [
        "Deduplicate retries first by `txn_id`, compute running signed balance using `ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW` ordered by `(txn_date, event_seq)`, and flag accounts whose `MIN(running_balance) < 0`.",
      ],
    ),
  ],
  takeaways: [
    "Explicitly write `ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW` instead of trusting default `RANGE` on tied dates.",
    "Fix `LAST_VALUE()` by adding `ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING`, and watch for sparse calendar gaps in moving averages.",
  ],
  references: [
    { title: "PostgreSQL Window Frame Specifications", author: "PostgreSQL Global Development Group", url: "https://www.postgresql.org/docs/16/sql-expressions.html#SYNTAX-WINDOW-FUNCTIONS", note: "ROWS, RANGE, GROUPS, and EXCLUDE clauses." },
  ],
  next: {
    id: "m12-interview",
    connection: "Move on to Module 10 interview questions covering conversion funnels, cohort retention, and N-day stickiness.",
  },
});
