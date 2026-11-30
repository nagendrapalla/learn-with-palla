import { lesson, part, p, sql, warn, ex } from "./_kit.js";

export default lesson({
  id: "m13-dedupe-and-running-balance",
  number: 44,
  module: 13,
  title: "Transaction deduplication and running balance",
  subtitle: "Cleaning retry duplicates and detecting account overdrafts.",
  minutes: 15,
  introduction: "Payment gateways retry failed requests, creating duplicate `txn_id` rows. Deduplicate first with ROW_NUMBER(), then compute a signed running balance per account to catch overdrafts.",
  objectives: ["Deduplicate transactions keeping the latest status", "Compute signed running balance and find first negative date"],
  parts: [
    part("ledger", "Ledger", "1. Deduplicate then running balance", [
      p("Always deduplicate BEFORE summing:"),
      sql("WITH clean_txns AS (\n  SELECT account_id, txn_id, txn_date, txn_type, amount,\n         ROW_NUMBER() OVER (PARTITION BY txn_id ORDER BY updated_at DESC) AS rn\n  FROM transactions\n),\nbalances AS (\n  SELECT account_id, txn_date,\n         SUM(CASE WHEN txn_type = 'credit' THEN amount ELSE -amount END)\n           OVER (PARTITION BY account_id ORDER BY txn_date, txn_id ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS running_balance\n  FROM clean_txns\n  WHERE rn = 1\n)\nSELECT account_id, MIN(txn_date) AS first_negative_date\nFROM balances\nWHERE running_balance < 0\nGROUP BY account_id;"),
    ]),
  ],
  mistakes: [warn("Summing before deduplicating", "If you compute running_balance before filtering rn = 1, retry duplicates will double-count debits/credits.")],
  exercises: [
    ex("m13-l4-ex1", "predict", "Sign handling", "If txn_type = 'debit', how should amount enter the running balance?", "CASE WHEN txn_type = 'credit' THEN amount ELSE -amount END", "Negated (-amount).", ["Credits add, debits subtract."], "-amount", "Signed cashflow."),
    ex("m13-l4-ex2", "fix", "Dedupe first", "Why must clean_txns run before balances?", "WITH clean_txns AS (...), balances AS (...)", "To avoid double-counting duplicate txn_id retries.", ["Deduplicate before summing."], "WHERE rn = 1", "Clean input first."),
    ex("m13-l4-ex3", "complete", "First overdraft date", "Find the earliest date each account went negative.", "SELECT account_id, ___(txn_date) AS first_negative_date FROM balances WHERE running_balance < 0 GROUP BY account_id;", "MIN", ["Use MIN(txn_date)."], "SELECT account_id, MIN(txn_date) AS first_negative_date FROM balances WHERE running_balance < 0 GROUP BY account_id;", "Finds first overdraft."),
    ex("m13-l4-ex4", "build", "Reconcile final balance", "Verify final running_balance matches accounts.balance.", "SELECT account_id, SUM(CASE WHEN txn_type = 'credit' THEN amount ELSE -amount END) AS net FROM clean_txns WHERE rn = 1 GROUP BY account_id;", "Reconciled", ["Compare to accounts.balance."], "SELECT account_id, SUM(CASE WHEN txn_type = 'credit' THEN amount ELSE -amount END) AS net FROM clean_txns WHERE rn = 1 GROUP BY account_id;", "Reconciles ledger."),
    ex("m13-l4-ex5", "build", "Tie-breaker on same day", "Why include txn_id in ORDER BY txn_date, txn_id?", "ORDER BY txn_date, txn_id", "To keep intra-day transaction order deterministic.", ["Breaks same-day ties."], "ORDER BY txn_date, txn_id", "Deterministic ordering."),
    ex("m13-l4-ex6", "challenge", "Count removed retries", "Report how many duplicate rows were removed.", "SELECT COUNT(*) - COUNT(DISTINCT txn_id) AS removed FROM transactions;", "Removed count", ["Total minus distinct."], "SELECT COUNT(*) - COUNT(DISTINCT txn_id) AS removed FROM transactions;", "Audit metric."),
  ],
  takeaways: ["Deduplicate retry transactions before computing running balances."],
  next: { id: "m13-review", label: "Module 13 review", connection: "Recap Module 13 and take the 15-question quiz." },
});
