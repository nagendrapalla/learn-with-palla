import { review, q, qScenario } from "./_kit.js";

export default review({
  id: "m13-review",
  module: 11,
  title: "Module 11 review: RFM, Sessionisation & Streaks",
  subtitle: "Recap, mini project, real-world case study, and 15-question quiz.",
  minutes: 20,
  introduction:
    "You tackled the hardest behavioural analytics queries in SQL: RFM segmentation, 30-minute clickstream sessionisation, consecutive Gaps & Islands streaks, and deduplicated TrustBank overdraft tracking. Test them end-to-end now.",
  objectives: [
    "Assign inverted Recency vs ascending Frequency/Spend NTILE scores cleanly",
    "Separate LAG boundary flagging from running SUM session numbering across CTEs",
    "Group consecutive dates via Gaps & Islands and deduce bank balances strictly AFTER deduplication",
  ],
  ids: [
    "m13-rfm-scoring",
    "m13-sessionisation",
    "m13-gaps-and-islands",
    "m13-dedupe-and-running-balance",
  ],
  notes: [
    "In RFM, sort `recency_days DESC` so recent buyers earn top quantile scores alongside `freq ASC` and `spend ASC`.",
    "Sessionise raw clickstreams in 2 window CTEs: flag gaps `> 30 min` (or NULL prev_time) with `LAG()`, then sum flags cumulatively.",
    "Deduplicate `(customer_id, order_date)` first before grouping consecutive islands via LAG-diff flags or `d - ROW_NUMBER()`.",
    "In financial ledgers, run `ROW_NUMBER() = 1` dedupe BEFORE accumulating `SUM(signed_amt) OVER (...)` so retries don't double-debit.",
  ],
  project: {
    short: "TrustBank deduplicated overdraft & AdPulse session audit",
    block: {
      title: "Build a clean TrustBank ledger detecting each account's overdraft and ending balance",
      goal: "Deduplicate TrustBank webhook retries (`txn_id`), flip debits negative, accumulate running balances per `account_id`, and report ending balance + minimum (worst overdraft) balance per account.",
      requirements: [
        "Deduplicate `transactions` by `txn_id` ordering `updated_at DESC, event_seq DESC` (`rn = 1`)",
        "Convert `'credit'` positive and `'debit'` negative inside a clean ledger CTE",
        "Compute `running_balance` partitioned by `account_id`, ordered by `txn_date, txn_id`, framed explicitly `ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW`",
        "Summarise each account's `min_balance`, `overdraft_flag` (`min_balance < 0`), and net `ending_balance`",
      ],
      steps: [
        "Write CTE `dedup` assigning `ROW_NUMBER()` per `txn_id`.",
        "Keep strictly `WHERE rn = 1` in CTE `balances`, computing `SUM(signed_amt) OVER (...)`.",
        "Aggregate per `account_id` returning `MIN(running_balance)` and `SUM(signed_amt)`.",
      ],
      starter: {
        filename: "m11_trustbank_ledger.sql",
        code: `WITH dedup AS (
  SELECT event_seq, txn_id, account_id, txn_date,
         CASE WHEN txn_type = 'credit' THEN amount ELSE -amount END AS signed_amt,
         ROW_NUMBER() OVER (PARTITION BY txn_id ORDER BY updated_at DESC, event_seq DESC) AS rn
  FROM transactions
),
balances AS (
  SELECT account_id, txn_date, txn_id, signed_amt,
         ___ AS running_balance
  FROM dedup
  WHERE rn = 1
)
SELECT account_id,
       MIN(running_balance) AS min_balance,
       CASE WHEN MIN(running_balance) < 0 THEN 1 ELSE 0 END AS had_overdraft,
       SUM(signed_amt) AS ending_balance
FROM balances
GROUP BY account_id
ORDER BY account_id;`,
      },
      stretch: [
        "Return exact `first_overdraft_date` (`2025-02-05`) per overdrawn account cleanly using `MIN(CASE WHEN running_balance < 0 THEN txn_date END)`.",
        "Verify duplicate retries removed (`7 - 6 = 1`) via standalone check.",
      ],
      solution: {
        filename: "m11_trustbank_ledger.sql",
        code: `WITH dedup AS (
  SELECT event_seq, txn_id, account_id, txn_date,
         CASE WHEN txn_type = 'credit' THEN amount ELSE -amount END AS signed_amt,
         ROW_NUMBER() OVER (PARTITION BY txn_id ORDER BY updated_at DESC, event_seq DESC) AS rn
  FROM transactions
),
balances AS (
  SELECT account_id, txn_date, txn_id, signed_amt,
         SUM(signed_amt) OVER (
           PARTITION BY account_id
           ORDER BY txn_date, txn_id
           ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
         ) AS running_balance
  FROM dedup
  WHERE rn = 1
)
SELECT account_id,
       MIN(running_balance) AS min_balance,
       CASE WHEN MIN(running_balance) < 0 THEN 1 ELSE 0 END AS had_overdraft,
       SUM(signed_amt) AS ending_balance
FROM balances
GROUP BY account_id
ORDER BY account_id;`,
        output: `account_id | min_balance | had_overdraft | ending_balance
-----------+-------------+---------------+---------------
        10 |        -150 |             1 |            150
        20 |         750 |             0 |            750`,
      },
      solutionNote:
        "Account 10 hits -150 minimum on 2025-02-05 before closing cleanly at +150; Account 20 stays strictly positive (+750 min and closing).",
    },
  },
  real: {
    lead: "State-tracking analytics queries (sessions, streaks, RFM, ledgers) break invisibly whenever order, deduplication, or direction reverses.",
    helpsTitle: "How Module 11 handles messy event streams",
    helps: [
      { title: "Clean behavioral attribution", text: "30-minute LAG stitching groups millions of page views cleanly into meaningful conversion journeys." },
      { title: "Contiguous streak detection", text: "Gaps & Islands spots multi-day loyalty runs without looping cursors in application code." },
      { title: "Zero false overdraft alerts", text: "Enforcing deduplication strictly before balance accumulation stops duplicate debit retries from freezing customer cards." },
    ],
    title: "The false overdraft storm after a gateway retry",
    text: [
      "During a payment processor hiccup, 12% of debit card swipes were emitted twice (`updated_at` 4 seconds apart). An overnight risk script computed running balances directly and filtered `ROW_NUMBER()` afterward.",
      "Hundreds of solvent customers dipped temporarily below $0 on paper—firing automated overdraft emails until engineers enforced `WHERE rn = 1` strictly UPSTREAM of cumulative sums.",
    ],
    takeaway: "Deduplicate ledger events in CTE #1 and accumulate balances in CTE #2—never both at the same query layer.",
    tryIt: [
      "Trace Maya Lin's 2025-01-10..2025-01-12 three-day ShopNova buying streak via Gaps & Islands.",
      "Run AdPulse clickstream sessionisation and confirm user 1 splits cleanly between 09:12 and 10:05.",
    ],
  },
  quiz: [
    q("concept", "In RFM scoring (`1–5` where `5` is best), how must `recency_days` (days since last order) be ordered inside `NTILE(5)`?", ["ORDER BY recency_days ASC", "ORDER BY recency_days DESC", "Randomly", "PARTITION BY recency_days"], 1, "Smaller days elapsed = more recent buyer, so DESC places recent buyers at the end to receive top score 5."),
    q("concept", "In 30-minute clickstream sessionisation, why does `LAG(event_time)` sit in CTE 1 and `SUM(is_new) OVER (...)` in CTE 2?", ["Cleaner variable names", "SQL forbids nesting one window function inside another window function (`SUM(LAG(...))`)", "PostgreSQL requires 2 scans", "MySQL ignores LAG inside CTE 2"], 1, "Window functions cannot nest inside window functions—split boundary detection and cumulative summing across two CTEs."),
    q("concept", "What `is_new` value must a user's very first event (`prev_time IS NULL`) receive?", ["0", "NULL", "1 (starts Session #1)", "-1"], 2, "Setting row 1 to 1 guarantees running SUM assigns Session #1, #2, #3 cleanly."),
    q("concept", "How does Oracle compute whether `(event_time - prev_time)` exceeded 30 minutes?", ["TIMESTAMPDIFF(MINUTE, prev, cur) > 30", "> INTERVAL '30 minutes'", "(event_time - prev_time) * 1440 > 30", "MINUTES_BETWEEN(...) > 30"], 2, "Subtracting Oracle DATE values yields days; multiply by 24 * 60 = 1440 to convert to minutes."),
    q("concept", "Why run `SELECT DISTINCT customer_id, order_date` BEFORE `d - ROW_NUMBER()` in Gaps & Islands?", ["Faster sorting", "Duplicate same-day events increment ROW_NUMBER while d stays unchanged—splitting one streak falsely!", "Saves memory only", "Fixes NULL dates"], 1, "One row per (user, day) ensures both date `d` and `ROW_NUMBER()` advance strictly by +1 across consecutive days."),
    q("concept", "For contiguous days Jan 10, Jan 11, Jan 12 (`rn = 1, 2, 3`), what constant island key does `d - rn` produce across all three rows?", ["Jan 10, Jan 11, Jan 12", "All three evaluate identically to Jan 9!", "0, 1, 2", "1, 1, 1"], 1, "Because date and row_number increment by +1 together, `d - rn` stays constant throughout an unbroken island."),
    q("concept", "Which step MUST execute FIRST in TrustBank financial ledgers?", ["SUM(signed_amt) OVER (...)", "Deduplicating retry events (`ROW_NUMBER() OVER (PARTITION BY txn_id ORDER BY updated_at DESC, event_seq DESC)` -> `WHERE rn = 1`)", "Checking running_balance < 0", "MIN(txn_date)"], 1, "Accumulating BEFORE deduplicating double-charges every retry webhook."),
    qScenario("AdPulse user 1 fires event 403 at `10:05:00` after `09:12:00` (53 min gap) and event 404 at `10:15:00` (10 min later).", "What `session_num` does `10:15:00` get?", ["Session 1", "Session 2", "Session 3", "NULL"], 1, "09:00 & 09:12 form Session 1; 53 min gap bumps Session 2 at 10:05, and 10:15 stays inside Session 2 (10 <= 30 min)."),
    qScenario("Suppose user 2 sends an event at `14:00:00` and another at *exactly* `14:30:00` (gap = 30.00 minutes). Standard rule splits ONLY when inactivity exceeds 30 minutes (`> 30`).", "What happens if someone mistakenly writes `>= 30`?", ["Exact 30m00s boundary splits unnecessarily into a new session!", "Sessions merge forever", "Throws Timestamp error", "Drops user 2"], 0, "Check boundary operator carefully: inactivity EXCEEDING 30 minutes means strictly `>`."),
    qScenario("In RFM, ShopNova customer 101 Ava Chen spent $2,178 (highest in company, `m = 4`), ordered 3 times (`f = 4`), yet last ordered 46 days ago (`r = 2`).", "Which CRM campaign fits `r <= 2 AND m >= 4`?", ["Champions", "Lost Low-Value", "At Risk Big Spender (high-value win-back priority!)", "New Buyer"], 2, "High historical spend paired with falling recency spots churning VIPs early."),
    qScenario("MySQL uses `DATEDIFF(d, prev_d) > 1` for gaps and `TIMESTAMPDIFF(MINUTE, prev, cur) > 30` for sessions. A teammate swaps their argument order thinking both functions start with start_date.", "What goes wrong?", ["DATEDIFF(prev_d, d) returns NEGATIVE numbers (`-1, -3`), so `> 1` NEVER triggers (`0` new islands)! ", "Both crash", "Returns hours instead of minutes", "Drops NULLs"], 0, "Always verify argument order: `DATEDIFF(later, earlier)` vs `TIMESTAMPDIFF(unit, earlier, later)`!"),
    qScenario("Bank ledger contains two transactions for Account 10 posted on the exact same `txn_date = 2025-02-05`: `7003` (-450 debit) and `7009` (+500 credit). Query orders ONLY by `ORDER BY txn_date` without `txn_id` or `ROWS`.", "What happens?", ["Deterministic balance per transaction", "Default `RANGE` merges both rows, reporting the net closing balance on BOTH rows instead of revealing the intermediate overdraft!", "Drops 7009", "Divides by 2"], 1, "Omitting `txn_id` and `ROWS` triggers default RANGE peer grouping, potentially masking intraday overdraft dips!"),
    q("advanced", "How do you identify the EARLIEST date an account went negative across `balances`?", ["Filter `WHERE running_balance < 0` inside `balances` directly? Wait: compute `running_balance` in CTE `balances` FIRST, THEN select `MIN(txn_date)` `WHERE running_balance < 0 GROUP BY account_id`!", "Put `WHERE running_balance < 0` inside the window OVER clause", "Use `FIRST_VALUE(txn_date) WHERE amount < 0`", "Check `LAG(amount) < 0`"], 0, "Compute the complete cumulative timeline cleanly first, then filter `< 0` in the outer SELECT/aggregation."),
    q("advanced", "Why does `SELECT COUNT(*) AS dups_removed FROM ...` NOT need full `ROW_NUMBER()` when checking ledger health upfront?", ["`COUNT(*) - COUNT(DISTINCT txn_id)` computes duplicate row count in a single linear aggregate pass!", "COUNT(DISTINCT) runs faster than ORDER BY", "ROW_NUMBER ignores ties", "Only Oracle counts DISTINCT"], 0, "Direct `COUNT(*) - COUNT(DISTINCT natural_key)` reconciles duplicate volume cleanly before and after ETL runs."),
    q("advanced", "In PostgreSQL 14+, how do MySQL `DATE_SUB(d, INTERVAL ROW_NUMBER() ... DAY)` vs PostgreSQL `d - (ROW_NUMBER() ...)::int` behave when `d` is `TIMESTAMP` instead of `DATE`?", ["Wait: `DATE - int` subtracts integer DAYS in PostgreSQL cleanly, whereas `TIMESTAMP - int` FAILS (`INTERVAL` required)! Cast `d::date` first or subtract `rn * INTERVAL '1 day'`!", "Identical on TIMESTAMP", "MySQL DATE_SUB fails on DATE", "PostgreSQL rejects ::int"], 0, "Always cast timestamps cleanly to DATE (`CAST(event_time AS DATE)` / `::date`) before integer-day subtraction or deduplicating daily streaks!"),
  ],
  takeaways: [
    "Always match NTILE sort directions intentionally (DESC for recency_days, ASC for freq & spend).",
    "Split multi-window pipelines (`LAG -> SUM`, `ROW_NUMBER -> SUM`) across clean sequential CTEs.",
  ],
  next: {
    id: "m14-reading-explain-plans",
    connection: "Move into Module 12—the final module—to tune slow queries with EXPLAIN plans and B-tree indexes.",
  },
});
