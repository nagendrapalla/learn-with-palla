import { lesson, part, p, sql, under, warn, h3, ex } from "./_kit.js";

export default lesson({
  id: "m09-row-number-dedupe",
  number: 30,
  module: 8,
  title: "ROW_NUMBER() and deduplication",
  subtitle: "Assigning unique sequential integers inside partitions to keep only the latest or earliest record cleanly.",
  minutes: 15,
  introduction:
    "TrustBank transactions has two rows for txn_id 7002 (a retry 5 seconds later: event_seq 2 at 10:00:00 and event_seq 3 at 10:00:05). Ordering by updated_at DESC, event_seq DESC inside ROW_NUMBER() and keeping rn = 1 removes every duplicate deterministically.",
  objectives: [
    "Guarantee unique row numbers 1, 2, 3... per partition using ROW_NUMBER()",
    "Add unique tie-breakers in ORDER BY so duplicate timestamps keep a predictable winner",
    "Filter rn = 1 cleanly via a CTE and measure exact duplicate counts removed",
  ],
  parts: [
    part("row-num-dedupe", "Deterministic deduplication", "1. Keeping one surviving record per key with ROW_NUMBER()", [
      p(
        "Notice TrustBank's transactions table: row 2 and row 3 share txn_id = 7002, with updated_at 10:00:00 vs 10:00:05. ROW_NUMBER() numbers every partition row sequentially starting at 1—never assigning ties—so WHERE rn = 1 always selects strictly one survivor per txn_id:",
      ),
      sql(
        `WITH ranked AS (
  SELECT event_seq,
         txn_id,
         account_id,
         txn_type,
         amount,
         updated_at,
         ROW_NUMBER() OVER (
           PARTITION BY txn_id
           ORDER BY updated_at DESC, event_seq DESC
         ) AS rn
  FROM transactions
)
SELECT event_seq, txn_id, account_id, txn_type, amount, updated_at
FROM ranked
WHERE rn = 1
ORDER BY event_seq;`,
        {
          output: `event_seq | txn_id | account_id | txn_type | amount | updated_at         
----------+--------+------------+----------+--------+--------------------
        1 |   7001 |         10 | credit   |    500 | 2025-02-01 09:00:00
        3 |   7002 |         10 | debit    |    200 | 2025-02-03 10:00:05
        4 |   7003 |         10 | debit    |    450 | 2025-02-05 11:00:00
        5 |   7004 |         10 | credit   |    300 | 2025-02-08 12:00:00
        6 |   7005 |         20 | credit   |   1000 | 2025-02-02 08:30:00
        7 |   7006 |         20 | debit    |    250 | 2025-02-06 15:20:00`,
        },
      ),
      under("How ROW_NUMBER breaks even exact timestamp ties", [
        p(
          "Unlike RANK(), ROW_NUMBER() NEVER emits two rows with rn = 1 in the same partition. However, if two retries arrived in the exact same millisecond (`updated_at`), leaving `event_seq DESC` off lets the storage engine pick arbitrarily between retries—always append the primary key (`event_seq DESC`, `order_id DESC`) as your final tie-breaker.",
        ),
      ]),
    ]),
  ],
  mistakes: [
    h3("Common mistakes at this stage"),
    warn(
      "Putting SELECT DISTINCT * to fix duplicate webhook retries",
      "Since event_seq (2 vs 3) and updated_at (10:00:00 vs 10:00:05) differ, SELECT DISTINCT keeps BOTH rows! Only ROW_NUMBER() partitioned by the natural key txn_id resolves updated versions.",
    ),
    warn(
      "Using SELECT * FROM ranked WHERE rn = 1 in production tables",
      "SELECT * exposes the helper rn column in final dashboards—project explicit columns cleanly in the final SELECT.",
    ),
  ],
  exercises: [
    ex(
      "m09-l2-ex1",
      "predict",
      "Does ROW_NUMBER ever assign ties?",
      "In products, Mechanical Keyboard (#4) and Wireless Dock (#5) both cost 149. What distinct rn values does ROW_NUMBER() OVER (ORDER BY list_price DESC, product_id ASC) assign to rows 6 and 7?",
      "SELECT product_id, product_name, list_price,\n       ROW_NUMBER() OVER (ORDER BY list_price DESC, product_id ASC) AS rn\nFROM products\nWHERE list_price = 149\nORDER BY rn;",
      `product_id | product_name        | list_price | rn
-----------+---------------------+------------+---
         4 | Mechanical Keyboard |        149 |  1
         5 | Wireless Dock       |        149 |  2`,
      ["ROW_NUMBER always generates consecutive unique integers (1, 2, 3...) per partition—even on equal sort values."],
      "SELECT product_id, product_name, list_price,\n       ROW_NUMBER() OVER (ORDER BY list_price DESC, product_id ASC) AS rn\nFROM products\nWHERE list_price = 149\nORDER BY rn;",
      "ROW_NUMBER never produces duplicate rank numbers; adding product_id ASC decides deterministically which tied row gets 1 vs 2.",
    ),
    ex(
      "m09-l2-ex2",
      "fix",
      "Filter rn = 1 via CTE instead of WHERE",
      "Filtering ROW_NUMBER() directly inside WHERE throws a syntax error. Lift ROW_NUMBER() into a CTE to keep only each buyer's latest order sorted by customer_id.",
      "SELECT order_id, customer_id, order_date\nFROM orders\nWHERE ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY order_date DESC, order_id DESC) = 1\nORDER BY customer_id;",
      `customer_id | order_id | order_date
------------+----------+-----------
        101 |     5013 | 2025-02-14
        102 |     5010 | 2025-01-29
        104 |     5017 | 2025-03-15
        105 |     5016 | 2025-03-08
        108 |     5011 | 2025-02-03
        112 |     5015 | 2025-03-02
        115 |     5012 | 2025-02-10
        118 |     5018 | 2025-03-29`,
      ["Compute rn = ROW_NUMBER() ... inside WITH ranked AS (...) then SELECT ... WHERE rn = 1."],
      "WITH ranked AS (\n  SELECT customer_id, order_id, order_date,\n         ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY order_date DESC, order_id DESC) AS rn\n  FROM orders\n)\nSELECT customer_id, order_id, order_date\nFROM ranked\nWHERE rn = 1\nORDER BY customer_id;",
      "Wrapping ROW_NUMBER() inside ranked lets WHERE rn = 1 pull 1 latest order per buyer cleanly.",
    ),
    ex(
      "m09-l2-ex3",
      "complete",
      "Deduplicate TrustBank retries",
      "Complete the OVER clause to deduplicate transactions by txn_id, keeping the newest updated_at (tie-broken by event_seq DESC).",
      "WITH dedup AS (\n  SELECT event_seq, txn_id, amount, updated_at,\n         ROW_NUMBER() OVER (___) AS rn\n  FROM transactions\n)\nSELECT event_seq, txn_id, amount, updated_at\nFROM dedup\nWHERE rn = 1\nORDER BY event_seq;",
      `event_seq | txn_id | amount | updated_at         
----------+--------+--------+--------------------
        1 |   7001 |    500 | 2025-02-01 09:00:00
        3 |   7002 |    200 | 2025-02-03 10:00:05
        4 |   7003 |    450 | 2025-02-05 11:00:00
        5 |   7004 |    300 | 2025-02-08 12:00:00
        6 |   7005 |   1000 | 2025-02-02 08:30:00
        7 |   7006 |    250 | 2025-02-06 15:20:00`,
      ["Partition by txn_id and order by updated_at DESC, event_seq DESC."],
      "WITH dedup AS (\n  SELECT event_seq, txn_id, amount, updated_at,\n         ROW_NUMBER() OVER (PARTITION BY txn_id ORDER BY updated_at DESC, event_seq DESC) AS rn\n  FROM transactions\n)\nSELECT event_seq, txn_id, amount, updated_at\nFROM dedup\nWHERE rn = 1\nORDER BY event_seq;",
      "Drops stale retry event_seq 2 while retaining newer event_seq 3 (10:00:05).",
    ),
    ex(
      "m09-l2-ex4",
      "build",
      "Earliest signup per normalised email domain",
      "Return the single earliest-registered customer for each lowercase email domain (gmail.com, yahoo.com, company.io, outlook.com) using ROW_NUMBER() + LOWER/domain parsing, sorted by domain.",
      "WITH domain_users AS (\n  SELECT customer_id, name, LOWER(SUBSTR(email, INSTR(email, '@') + 1)) AS domain, signup_date\n  FROM customers\n),\nranked AS (\n  SELECT customer_id, name, domain, signup_date,\n         ___ AS rn\n  FROM domain_users\n)\nSELECT domain, customer_id, name, signup_date\nFROM ranked\nWHERE rn = 1\nORDER BY domain;",
      `domain      | customer_id | name        | signup_date
------------+-------------+-------------+------------
company.io  |         105 | Noah Diaz   | 2024-02-14 
gmail.com   |         101 | Ava Chen    | 2024-01-05 
outlook.com |         121 | Lucas Meyer | 2024-04-15 
yahoo.com   |         102 | Liam Brooks | 2024-01-09 `,
      ["Partition by domain and sort ORDER BY signup_date ASC, customer_id ASC."],
      "WITH domain_users AS (\n  SELECT customer_id, name, LOWER(SUBSTR(email, INSTR(email, '@') + 1)) AS domain, signup_date\n  FROM customers\n),\nranked AS (\n  SELECT customer_id, name, domain, signup_date,\n         ROW_NUMBER() OVER (PARTITION BY domain ORDER BY signup_date ASC, customer_id ASC) AS rn\n  FROM domain_users\n)\nSELECT domain, customer_id, name, signup_date\nFROM ranked\nWHERE rn = 1\nORDER BY domain;",
      "Partitioning by normalised email domain picks the pioneering account per provider cleanly.",
    ),
    ex(
      "m09-l2-ex5",
      "build",
      "First order per customer",
      "Return customer_id, first order_id, and first_order_date for every buyer using ROW_NUMBER() sorted ASC.",
      "WITH r AS (\n  SELECT customer_id, order_id, order_date,\n         ___ AS rn\n  FROM orders\n)\nSELECT customer_id, order_id, order_date\nFROM r\nWHERE rn = 1\nORDER BY customer_id;",
      `customer_id | order_id | order_date
------------+----------+-----------
        101 |     5001 | 2024-12-03
        102 |     5002 | 2024-12-11
        104 |     5003 | 2024-12-18
        105 |     5008 | 2025-01-15
        108 |     5011 | 2025-02-03
        112 |     5015 | 2025-03-02
        115 |     5012 | 2025-02-10
        118 |     5009 | 2025-01-22`,
      ["PARTITION BY customer_id ORDER BY order_date ASC, order_id ASC."],
      "WITH r AS (\n  SELECT customer_id, order_id, order_date,\n         ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY order_date ASC, order_id ASC) AS rn\n  FROM orders\n)\nSELECT customer_id, order_id, order_date\nFROM r\nWHERE rn = 1\nORDER BY customer_id;",
      "Ordering ASC finds each customer's acquisition order—essential before building retention cohorts.",
    ),
    ex(
      "m09-l2-ex6",
      "challenge",
      "Audit duplicate rows removed",
      "Write one reconciliation query on TrustBank transactions showing raw_rows, unique_txns, and duplicates_removed.",
      "SELECT COUNT(*) AS raw_rows,\n       COUNT(DISTINCT txn_id) AS unique_txns,\n       ___ AS duplicates_removed\nFROM transactions;",
      `raw_rows | unique_txns | duplicates_removed
---------+-------------+-------------------
       7 |           6 |                  1`,
      ["Subtract COUNT(DISTINCT txn_id) from COUNT(*)."],
      "SELECT COUNT(*) AS raw_rows,\n       COUNT(DISTINCT txn_id) AS unique_txns,\n       COUNT(*) - COUNT(DISTINCT txn_id) AS duplicates_removed\nFROM transactions;",
      "7 raw rows - 6 unique txn_ids = 1 duplicate row (event_seq 2 vs 3 for txn_id 7002), matching deduped row count 6.",
    ),
  ],
  takeaways: [
    "ROW_NUMBER() gives consecutive 1, 2, 3... integers per partition—pair with a primary-key tie-breaker.",
    "Always audit COUNT(*) - COUNT(DISTINCT key) when ingesting retry-prone tables.",
  ],
  references: [
    {
      title: "PostgreSQL ROW_NUMBER and Window Ranking Functions",
      author: "PostgreSQL Global Development Group",
      url: "https://www.postgresql.org/docs/16/functions-window.html",
      note: "Exact semantics of ROW_NUMBER, RANK, and DENSE_RANK.",
    },
    {
      title: "MySQL 8.0 Window Functions: ROW_NUMBER()",
      author: "Oracle Corporation",
      url: "https://dev.mysql.com/doc/refman/8.0/en/window-function-descriptions.html",
      note: "Filtering deduplicated rows cleanly with WITH CTEs.",
    },
  ],
  next: {
    id: "m09-rank-dense-rank",
    connection: "Keep tied top-N winners accurately per category or region using RANK() vs DENSE_RANK().",
  },
});
