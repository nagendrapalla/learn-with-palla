import { makeSqlPage, part, ul, sql } from "./_kit.js";

export default makeSqlPage({
  id: "m15-p08",
  number: 24,
  module: 15,
  kind: "project",
  eyebrow: "Module 15 · Project 24",
  title: "Project 24: TrustBank duplicate transaction cleanup",
  subtitle: "Deduplicate retry transactions keeping the latest row per txn_id.",
  minutes: 15,
  introduction: "TrustBank has duplicate txn_id rows from network retries. Produce a clean, unique transaction set.",
  objectives: ["Use ROW_NUMBER() OVER (PARTITION BY txn_id ORDER BY updated_at DESC)"],
  sections: [
    part("brief", "Brief", "1. Requirements", [ul(["One row per txn_id, keeping the latest updated_at"])]),
    part("solution", "Solution", "2. Worked solution", [
      sql("WITH ranked AS (\n  SELECT *, ROW_NUMBER() OVER (PARTITION BY txn_id ORDER BY updated_at DESC) AS rn\n  FROM transactions\n)\nSELECT account_id, txn_id, txn_date, txn_type, amount\nFROM ranked\nWHERE rn = 1;"),
    ]),
  ],
  takeaways: ["ROW_NUMBER() + rn = 1 is the standard deduplication pattern."],
  next: { id: "m15-p09", label: "Project 9: Account running balance and overdraft detector", connection: "Move on to Project 9." },
});
