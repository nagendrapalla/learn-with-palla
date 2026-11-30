import { lesson, part, p, sql, warn, ex } from "./_kit.js";

export default lesson({
  id: "m09-row-number-dedupe",
  number: 38,
  module: 9,
  title: "ROW_NUMBER() and deduplication",
  subtitle: "Picking the latest order per customer and removing duplicate rows.",
  minutes: 15,
  introduction: "ROW_NUMBER() assigns 1, 2, 3... within each partition. Filtering WHERE rn = 1 in a CTE is the standard way to deduplicate or grab the latest record per customer.",
  objectives: ["Assign row numbers with ROW_NUMBER() OVER (PARTITION BY ... ORDER BY ...)", "Deduplicate tables keeping the latest row"],
  parts: [
    part("row-number", "ROW_NUMBER", "1. Latest order per customer", [
      p("Standard SQL across PostgreSQL, MySQL 8.0+, and Oracle:"),
      sql("WITH ranked AS (\n  SELECT customer_id,\n         order_id,\n         order_date,\n         ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY order_date DESC, order_id DESC) AS rn\n  FROM orders\n)\nSELECT customer_id, order_id, order_date\nFROM ranked\nWHERE rn = 1;"),
    ]),
  ],
  mistakes: [warn("Missing tie-breaker in ORDER BY", "If two rows have the same order_date, add order_id DESC so rn = 1 is deterministic.")],
  exercises: [
    ex("m09-l2-ex1", "predict", "ROW_NUMBER on ties", "Does ROW_NUMBER() ever assign the same number to two rows in the same partition?", "ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY order_date DESC)", "No, ROW_NUMBER() always assigns unique integers 1, 2, 3...", ["Even on ties, ROW_NUMBER() picks an arbitrary order unless you add a tie-breaker."], "ROW_NUMBER() OVER (...)", "Always unique within a partition."),
    ex("m09-l2-ex2", "fix", "Filter rn = 1 in CTE", "Fix this query.", "SELECT order_id FROM orders WHERE ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY order_date DESC) = 1;", "Wrap in CTE", ["Filter rn = 1 outside the CTE."], "WITH r AS (SELECT order_id, ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY order_date DESC) AS rn FROM orders) SELECT order_id FROM r WHERE rn = 1;", "Cannot filter window functions in WHERE."),
    ex("m09-l2-ex3", "complete", "Deduplicate transactions", "Keep the latest row per txn_id.", "WITH d AS (SELECT *, ROW_NUMBER() OVER (PARTITION BY txn_id ORDER BY updated_at DESC) AS rn FROM transactions) SELECT * FROM d WHERE ___;", "rn = 1", ["Filter rn = 1."], "WITH d AS (SELECT *, ROW_NUMBER() OVER (PARTITION BY txn_id ORDER BY updated_at DESC) AS rn FROM transactions) SELECT * FROM d WHERE rn = 1;", "Keeps one row per txn_id."),
    ex("m09-l2-ex4", "build", "Earliest signup per email", "Deduplicate customers by LOWER(TRIM(email)), keeping earliest signup_date.", "WITH c AS (SELECT *, ROW_NUMBER() OVER (PARTITION BY ___ ORDER BY signup_date ASC, customer_id ASC) AS rn FROM customers) SELECT * FROM c WHERE rn = 1;", "LOWER(TRIM(email))", ["Partition by normalised email."], "WITH c AS (SELECT *, ROW_NUMBER() OVER (PARTITION BY LOWER(TRIM(email)) ORDER BY signup_date ASC, customer_id ASC) AS rn FROM customers) SELECT * FROM c WHERE rn = 1;", "Keeps earliest signup per email."),
    ex("m09-l2-ex5", "build", "First order per customer", "Return each customer's first order_id and order_date.", "WITH r AS (SELECT customer_id, order_id, order_date, ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY ___) AS rn FROM orders) SELECT customer_id, order_id, order_date FROM r WHERE rn = 1;", "order_date ASC, order_id ASC", ["Sort ascending."], "WITH r AS (SELECT customer_id, order_id, order_date, ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY order_date ASC, order_id ASC) AS rn FROM orders) SELECT customer_id, order_id, order_date FROM r WHERE rn = 1;", "Picks the earliest order."),
    ex("m09-l2-ex6", "challenge", "Count duplicates removed", "How do you report how many duplicate rows were removed?", "COUNT(*) - COUNT(DISTINCT txn_id)", "Subtract distinct count from total count (or COUNT(*) WHERE rn > 1).", ["Both give the exact number of duplicates."], "SELECT COUNT(*) - COUNT(DISTINCT txn_id) AS duplicates_removed FROM transactions;", "Quick reconciliation."),
  ],
  takeaways: ["Use ROW_NUMBER() + CTE + WHERE rn = 1 for deduplication and latest-per-group."],
  next: { id: "m09-rank-dense-rank", label: "Lesson 3: RANK vs DENSE_RANK (Top-N per group)", connection: "Handle ties in Top-3 per category reports." },
});
