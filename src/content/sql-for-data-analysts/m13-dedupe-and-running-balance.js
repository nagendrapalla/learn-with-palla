import { lesson, part, p, sql, under, warn, h3, ex } from "./_kit.js";

export default lesson({
  id: "m13-dedupe-and-running-balance",
  number: 44,
  module: 11,
  title: "Transaction deduplication and running balance",
  subtitle: "Combining ROW_NUMBER deduplication, credit/debit signs, running balances, and first-overdraft detection.",
  minutes: 15,
  introduction:
    "Payment retries duplicate ledger events in TrustBank transactions (txn_id 7002 logged twice 5 seconds apart). Computing running balances BEFORE deduplicating debits $200 twice and flags false overdrafts—making clean pipeline ordering critical in fintech SQL.",
  objectives: [
    "Execute deduplication (ROW_NUMBER() = 1) strictly BEFORE cumulative balance sums",
    "Flip debit amounts negative cleanly inside signed ledger expressions",
    "Pinpoint the exact first overdraft date (`MIN(txn_date) WHERE running_balance < 0`) per account",
  ],
  parts: [
    part("ledger-pipeline", "Dedupe then balance", "1. Safe two-stage financial ledger pipeline", [
      p(
        "Stage 1 deduplicates `transactions` by `txn_id` keeping newest `updated_at DESC, event_seq DESC`. Stage 2 maps debits to `-amount` and computes `SUM(signed_amt) OVER (PARTITION BY account_id ORDER BY txn_date, txn_id ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW)`:",
      ),
      sql(
        `WITH dedup AS (
  SELECT event_seq, txn_id, account_id, txn_date, txn_type, amount, updated_at,
         ROW_NUMBER() OVER (PARTITION BY txn_id ORDER BY updated_at DESC, event_seq DESC) AS rn
  FROM transactions
),
clean_ledger AS (
  SELECT account_id, txn_date, txn_id, txn_type,
         CASE WHEN txn_type = 'credit' THEN amount ELSE -amount END AS signed_amt
  FROM dedup
  WHERE rn = 1
),
balances AS (
  SELECT account_id, txn_date, txn_id, signed_amt,
         SUM(signed_amt) OVER (
           PARTITION BY account_id
           ORDER BY txn_date, txn_id
           ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
         ) AS running_balance
  FROM clean_ledger
)
SELECT account_id, txn_date, txn_id, signed_amt, running_balance
FROM balances
ORDER BY account_id, txn_date, txn_id;`,
        {
          output: `account_id | txn_date   | txn_id | signed_amt | running_balance
-----------+------------+--------+------------+----------------
        10 | 2025-02-01 |   7001 |        500 |             500
        10 | 2025-02-03 |   7002 |       -200 |             300
        10 | 2025-02-05 |   7003 |       -450 |            -150
        10 | 2025-02-08 |   7004 |        300 |             150
        20 | 2025-02-02 |   7005 |       1000 |            1000
        20 | 2025-02-06 |   7006 |       -250 |             750`,
        },
      ),
      under("Why skipping dedupe corrupts account 10's ending balance", [
        p(
          "Notice if you forgot `WHERE rn = 1`, debit `7002` (`-200`) runs twice! Account 10 drops to `100` on Feb 3, `-350` on Feb 5, and ends at `-50` instead of `+150`!",
        ),
      ]),
    ]),
  ],
  mistakes: [
    h3("Common mistakes at this stage"),
    warn(
      "Running SUM() BEFORE filtering duplicate webhooks",
      "SQL runs window functions BEFORE SELECT filtering in another branch—always isolate deduplicated rows cleanly into `WHERE rn = 1` FIRST.",
    ),
    warn(
      "Ordering same-day ledger entries only by txn_date",
      "Two transactions on the exact same calendar day merge under default RANGE or shuffle non-deterministically without `txn_date, txn_id` + `ROWS BETWEEN ...`.",
    ),
  ],
  exercises: [
    ex(
      "m13-l4-ex1",
      "predict",
      "Signed transaction amounts",
      "In TrustBank transactions, credits add to balance and debits subtract. What signed_amount does txn_id 7002 (debit, amount 200) produce when mapping debits negative?",
      "SELECT txn_id, txn_type, amount,\n       CASE WHEN txn_type = 'credit' THEN amount ELSE -amount END AS signed_amount\nFROM transactions\nWHERE event_seq <= 3\nORDER BY event_seq;",
      `txn_id | txn_type | amount | signed_amount
-------+----------+--------+--------------
  7001 | credit   |    500 |           500
  7002 | debit    |    200 |          -200
  7002 | debit    |    200 |          -200`,
      ["Debits negate amount (-amount) before summing."],
      "SELECT txn_id, txn_type, amount,\n       CASE WHEN txn_type = 'credit' THEN amount ELSE -amount END AS signed_amount\nFROM transactions\nWHERE event_seq <= 3\nORDER BY event_seq;",
      "Mapping debits to -200 prepares the stream for plain SUM(signed_amount) accumulation.",
    ),
    ex(
      "m13-l4-ex2",
      "fix",
      "Filter rn = 1 BEFORE calculating running balance",
      "This buggy pipeline sums both copies of duplicate txn_id 7002, ending Account 10 at -50 instead of +150! Add `WHERE rn = 1` inside the balance calculation.",
      "WITH ranked AS (\n  SELECT account_id, txn_date, txn_id,\n         CASE WHEN txn_type = 'credit' THEN amount ELSE -amount END AS signed_amt,\n         ROW_NUMBER() OVER (PARTITION BY txn_id ORDER BY updated_at DESC, event_seq DESC) AS rn\n  FROM transactions\n)\nSELECT account_id, txn_date, txn_id,\n       SUM(signed_amt) OVER (PARTITION BY account_id ORDER BY txn_date, txn_id ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS running_balance\nFROM ranked\nWHERE account_id = 10\nORDER BY txn_date, txn_id;",
      `account_id | txn_date   | txn_id | running_balance
-----------+------------+--------+----------------
        10 | 2025-02-01 |   7001 |             500
        10 | 2025-02-03 |   7002 |             300
        10 | 2025-02-05 |   7003 |            -150
        10 | 2025-02-08 |   7004 |             150`,
      ["Add AND rn = 1 to WHERE before SUM(...) OVER executes!"],
      "WITH ranked AS (\n  SELECT account_id, txn_date, txn_id,\n         CASE WHEN txn_type = 'credit' THEN amount ELSE -amount END AS signed_amt,\n         ROW_NUMBER() OVER (PARTITION BY txn_id ORDER BY updated_at DESC, event_seq DESC) AS rn\n  FROM transactions\n)\nSELECT account_id, txn_date, txn_id,\n       SUM(signed_amt) OVER (PARTITION BY account_id ORDER BY txn_date, txn_id ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS running_balance\nFROM ranked\nWHERE account_id = 10 AND rn = 1\nORDER BY txn_date, txn_id;",
      "Remember logical SQL execution: WHERE rn = 1 runs BEFORE window SUM() OVER (...), removing retry 7002 right before accumulating!",
    ),
    ex(
      "m13-l4-ex3",
      "complete",
      "Pinpoint first overdraft date per account",
      "Complete the final query over balances to report `MIN(txn_date)` (`first_overdraft_date`) for every account whose running balance ever dipped below 0.",
      "WITH ranked AS (\n  SELECT account_id, txn_date, txn_id,\n         CASE WHEN txn_type = 'credit' THEN amount ELSE -amount END AS signed_amt,\n         ROW_NUMBER() OVER (PARTITION BY txn_id ORDER BY updated_at DESC, event_seq DESC) AS rn\n  FROM transactions\n),\nbalances AS (\n  SELECT account_id, txn_date, txn_id,\n         SUM(signed_amt) OVER (PARTITION BY account_id ORDER BY txn_date, txn_id ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS running_balance\n  FROM ranked WHERE rn = 1\n)\nSELECT account_id, ___ AS first_overdraft_date\nFROM balances\nWHERE ___\nGROUP BY account_id\nORDER BY account_id;",
      `account_id | first_overdraft_date
-----------+---------------------
        10 | 2025-02-05          `,
      ["Use MIN(txn_date) and WHERE running_balance < 0."],
      "WITH ranked AS (\n  SELECT account_id, txn_date, txn_id,\n         CASE WHEN txn_type = 'credit' THEN amount ELSE -amount END AS signed_amt,\n         ROW_NUMBER() OVER (PARTITION BY txn_id ORDER BY updated_at DESC, event_seq DESC) AS rn\n  FROM transactions\n),\nbalances AS (\n  SELECT account_id, txn_date, txn_id,\n         SUM(signed_amt) OVER (PARTITION BY account_id ORDER BY txn_date, txn_id ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS running_balance\n  FROM ranked WHERE rn = 1\n)\nSELECT account_id, MIN(txn_date) AS first_overdraft_date\nFROM balances\nWHERE running_balance < 0\nGROUP BY account_id\nORDER BY account_id;",
      "Account 10 entered overdraft (-150) on 2025-02-05 following debit 7003 (-450); Account 20 stayed positive.",
    ),
    ex(
      "m13-l4-ex4",
      "build",
      "Reconcile net balance independently per account",
      "Compute net ledger balance per account directly via `SUM(signed_amt)` over deduplicated transactions (rn = 1) to audit running closing balances.",
      "WITH clean_txns AS (\n  SELECT account_id,\n         CASE WHEN txn_type = 'credit' THEN amount ELSE -amount END AS signed_amt,\n         ROW_NUMBER() OVER (PARTITION BY txn_id ORDER BY updated_at DESC, event_seq DESC) AS rn\n  FROM transactions\n)\nSELECT account_id, ___ AS net_balance\nFROM clean_txns\nWHERE rn = 1\nGROUP BY account_id\nORDER BY account_id;",
      `account_id | net_balance
-----------+------------
        10 |         150
        20 |         750`,
      ["Return SUM(signed_amt) AS net_balance."],
      "WITH clean_txns AS (\n  SELECT account_id,\n         CASE WHEN txn_type = 'credit' THEN amount ELSE -amount END AS signed_amt,\n         ROW_NUMBER() OVER (PARTITION BY txn_id ORDER BY updated_at DESC, event_seq DESC) AS rn\n  FROM transactions\n)\nSELECT account_id, SUM(signed_amt) AS net_balance\nFROM clean_txns\nWHERE rn = 1\nGROUP BY account_id\nORDER BY account_id;",
      "Direct GROUP BY net sums (+150 and +750) verify our running window ledger matches to the exact dollar.",
    ),
    ex(
      "m13-l4-ex5",
      "build",
      "Deterministic same-day ordering in ledgers",
      "Show TrustBank Account 10's deduplicated transactions sorted explicitly by `txn_date, txn_id` with `ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW` plus previous balance (`LAG` / running balance minus signed_amt).",
      "WITH clean_txns AS (\n  SELECT account_id, txn_date, txn_id,\n         CASE WHEN txn_type = 'credit' THEN amount ELSE -amount END AS signed_amt,\n         ROW_NUMBER() OVER (PARTITION BY txn_id ORDER BY updated_at DESC, event_seq DESC) AS rn\n  FROM transactions\n)\nSELECT txn_id, txn_date, signed_amt,\n       SUM(signed_amt) OVER (PARTITION BY account_id ORDER BY ___ ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS closing_bal\nFROM clean_txns\nWHERE account_id = 10 AND rn = 1\nORDER BY txn_date, txn_id;",
      `txn_id | txn_date   | signed_amt | closing_bal
-------+------------+------------+------------
  7001 | 2025-02-01 |        500 |         500
  7002 | 2025-02-03 |       -200 |         300
  7003 | 2025-02-05 |       -450 |        -150
  7004 | 2025-02-08 |        300 |         150`,
      ["Put txn_date, txn_id inside ORDER BY of the window specification."],
      "WITH clean_txns AS (\n  SELECT account_id, txn_date, txn_id,\n         CASE WHEN txn_type = 'credit' THEN amount ELSE -amount END AS signed_amt,\n         ROW_NUMBER() OVER (PARTITION BY txn_id ORDER BY updated_at DESC, event_seq DESC) AS rn\n  FROM transactions\n)\nSELECT txn_id, txn_date, signed_amt,\n       SUM(signed_amt) OVER (PARTITION BY account_id ORDER BY txn_date, txn_id ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS closing_bal\nFROM clean_txns\nWHERE account_id = 10 AND rn = 1\nORDER BY txn_date, txn_id;",
      "Pairing txn_date with unique txn_id ensures reproducible tie order on busy same-day posting dates.",
    ),
    ex(
      "m13-l4-ex6",
      "challenge",
      "Audit retry count removed per account",
      "Calculate raw_txns, deduped_txns (`COUNT(DISTINCT txn_id)`), and duplicate_retries removed per account_id in TrustBank transactions.",
      "SELECT account_id,\n       COUNT(*) AS raw_txns,\n       COUNT(DISTINCT txn_id) AS deduped_txns,\n       ___ AS retries_removed\nFROM transactions\nGROUP BY account_id\nORDER BY account_id;",
      `account_id | raw_txns | deduped_txns | retries_removed
-----------+----------+--------------+----------------
        10 |        5 |            4 |               1
        20 |        2 |            2 |               0`,
      ["Subtract COUNT(DISTINCT txn_id) from COUNT(*)."],
      "SELECT account_id,\n       COUNT(*) AS raw_txns,\n       COUNT(DISTINCT txn_id) AS deduped_txns,\n       COUNT(*) - COUNT(DISTINCT txn_id) AS retries_removed\nFROM transactions\nGROUP BY account_id\nORDER BY account_id;",
      "Audit check confirms Account 10 had exactly 1 retry dropped (txn 7002), while Account 20 had zero duplicates.",
    ),
  ],
  takeaways: [
    "Always finish deduplication (WHERE rn = 1) strictly before computing running sums.",
    "Include a tie-breaker key (txn_date, txn_id) and explicit ROWS frame on every ledger window.",
  ],
  references: [
    {
      title: "PostgreSQL Window Framing on Financial Ledgers",
      author: "PostgreSQL Global Development Group",
      url: "https://www.postgresql.org/docs/16/tutorial-window.html",
      note: "Combining ROW_NUMBER deduplication with cumulative balances.",
    },
    {
      title: "MySQL 8.0 Window Functions Reference",
      author: "Oracle Corporation",
      url: "https://dev.mysql.com/doc/refman/8.0/en/window-functions.html",
      note: "Deterministic running ledger accumulation.",
    },
  ],
  next: {
    id: "m13-review",
    connection: "Review Module 11 with a session/streak mini project, real-world case study, and 15-question quiz.",
  },
});
