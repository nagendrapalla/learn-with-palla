import { makeSqlPage, part, ul, sql } from "./_kit.js";

export default makeSqlPage({
  id: "m15-p09",
  number: 73,
  module: 15,
  kind: "project",
  eyebrow: "Module 15 · Project 25",
  title: "Project 25: Account running balance and overdraft detector",
  subtitle: "Compute running balance per account and list accounts that went negative.",
  minutes: 15,
  introduction: "Risk wants to know which TrustBank accounts ever went negative and on what date.",
  objectives: ["Deduplicate first, then compute signed running balance"],
  sections: [
    part("brief", "Brief", "1. Requirements", [ul(["Columns: account_id, first_negative_date"])]),
    part("solution", "Solution", "2. Worked solution", [
      sql("WITH clean AS (SELECT account_id, txn_id, txn_date, txn_type, amount, ROW_NUMBER() OVER (PARTITION BY txn_id ORDER BY updated_at DESC) AS rn FROM transactions),\nbal AS (SELECT account_id, txn_date, SUM(CASE WHEN txn_type = 'credit' THEN amount ELSE -amount END) OVER (PARTITION BY account_id ORDER BY txn_date, txn_id ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS running_balance FROM clean WHERE rn = 1)\nSELECT account_id, MIN(txn_date) AS first_negative_date\nFROM bal\nWHERE running_balance < 0\nGROUP BY account_id;"),
    ]),
  ],
  takeaways: ["Always deduplicate before computing running balances."],
  next: { id: "m15-p10", label: "Project 10: Execution-plan audit and index tuning", connection: "Finish the course with Project 10." },
});
