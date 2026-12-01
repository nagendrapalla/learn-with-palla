import { lesson, part, p, sql, sqlTabs, table, under, warn, h3, ex } from "./_kit.js";

export default lesson({
  id: "m12-cohort-assignment",
  number: 38,
  module: 10,
  title: "Cohort assignment",
  subtitle: "Pinning each customer to a deterministic acquisition month using MIN(order_date) across dialects.",
  minutes: 15,
  introduction:
    "Cohort analysis asks whether December 2024 buyers stick around longer than February 2025 buyers. Step 1 of every retention pipeline gives each buyer exactly ONE acquisition cohort_month—truncated cleanly to the first of their earliest valid order month.",
  objectives: [
    "Assign one unique cohort_month per customer using GROUP BY customer_id and MIN(order_date)",
    "Truncate MIN(order_date) reliably in PostgreSQL, MySQL, and Oracle",
    "Exclude cancelled orders consistently before picking first valid purchase date",
  ],
  parts: [
    part("cohort-grain", "First-order cohorts", "1. Assigning 1 row per buyer cleanly", [
      p(
        "Truncate MIN(order_date) so cohort keys align on 'YYYY-MM-01' dates across months. Watch customer 118 (Omar Patel): his very first order 5009 on Jan 22 was cancelled! Filtering WHERE status <> 'cancelled' shifts Omar cleanly into his first completed order cohort ('2025-02-01'):",
      ),
      table(
        ["Cohort truncation expression", "Sorting stability"],
        ["PostgreSQL", "DATE_TRUNC('month', MIN(order_date))::date", "Real DATE type"],
        ["MySQL 8.0+", "DATE_FORMAT(MIN(order_date), '%Y-%m-01')", "Chronological ISO string / STR_TO_DATE"],
        ["Oracle 19c/23ai", "TRUNC(MIN(order_date), 'MM')", "Real Oracle DATE floored to day 1"],
      ),
      sqlTabs(
        sql(
          `WITH cohorts AS (
  SELECT customer_id,
         DATE_TRUNC('month', MIN(order_date))::date AS cohort_month
  FROM orders
  WHERE status <> 'cancelled'
  GROUP BY customer_id
)
SELECT cohort_month, COUNT(*) AS cohort_size
FROM cohorts
GROUP BY cohort_month
ORDER BY cohort_month;`,
          {
            output: `cohort_month | cohort_size
-------------+------------
2024-12-01   |           3
2025-01-01   |           1
2025-02-01   |           3
2025-03-01   |           1`,
          },
        ),
        sql(
          `WITH cohorts AS (
  SELECT customer_id,
         DATE_FORMAT(MIN(order_date), '%Y-%m-01') AS cohort_month
  FROM orders
  WHERE status <> 'cancelled'
  GROUP BY customer_id
)
SELECT cohort_month, COUNT(*) AS cohort_size
FROM cohorts
GROUP BY cohort_month
ORDER BY cohort_month;`,
        ),
        sql(
          `WITH cohorts AS (
  SELECT customer_id,
         TRUNC(MIN(order_date), 'MM') AS cohort_month
  FROM orders
  WHERE status <> 'cancelled'
  GROUP BY customer_id
)
SELECT cohort_month, COUNT(*) AS cohort_size
FROM cohorts
GROUP BY cohort_month
ORDER BY cohort_month;`,
        ),
      ),
      under("Notice what happens if you forget GROUP BY customer_id", [
        p(
          "If a CTE puts DISTINCT DATE_TRUNC('month', order_date) without MIN, a buyer active in both Dec 2024 and Jan 2025 enters TWO cohorts at once—breaking Month-0 cohort denominators completely!",
        ),
      ]),
    ]),
  ],
  mistakes: [
    h3("Common mistakes at this stage"),
    warn(
      "Letting a customer belong to multiple cohorts",
      "Verify cohort_assignments grain first: COUNT(*) MUST equal COUNT(DISTINCT customer_id).",
    ),
    warn(
      "Ignoring status = 'cancelled' when assigning first order",
      "If customer 118 cancels in January and buys for real in February, counting cancelled checkout abandons puts him in the January cohort where his Month 0 has $0 revenue.",
    ),
  ],
  exercises: [
    ex(
      "m12-l2-ex1",
      "predict",
      "Cohort table row grain check",
      "When grouping ShopNova orders by customer_id to assign MIN(order_date) AS first_order, how many rows are emitted—and does it match active buyer count (8)?",
      "WITH cohorts AS (\n  SELECT customer_id, MIN(order_date) AS first_order\n  FROM orders\n  GROUP BY customer_id\n)\nSELECT COUNT(*) AS rows_in_cohorts, COUNT(DISTINCT customer_id) AS distinct_buyers FROM cohorts;",
      `rows_in_cohorts | distinct_buyers
----------------+----------------
              8 |               8`,
      ["GROUP BY customer_id guarantees strictly 1 row per buyer (8 = 8)."],
      "WITH cohorts AS (\n  SELECT customer_id, MIN(order_date) AS first_order\n  FROM orders\n  GROUP BY customer_id\n)\nSELECT COUNT(*) AS rows_in_cohorts, COUNT(DISTINCT customer_id) AS distinct_buyers FROM cohorts;",
      "Exact 1-to-1 grain (rows = distinct buyers) prevents downstream cohort retention joins from multiplying customers.",
    ),
    ex(
      "m12-l2-ex2",
      "fix",
      "Truncate MIN(order_date) to cohort month",
      "Grouping by exact MIN(order_date) creates 8 separate day cohorts instead of monthly cohorts! Truncate to the first day of the month using DATE_TRUNC('month', ...).",
      "SELECT customer_id, MIN(order_date) AS cohort_month\nFROM orders\nGROUP BY customer_id\nORDER BY customer_id;",
      `customer_id | cohort_month
------------+-------------
        101 | 2024-12-01  
        102 | 2024-12-01  
        104 | 2024-12-01  
        105 | 2025-01-01  
        108 | 2025-02-01  
        112 | 2025-03-01  
        115 | 2025-02-01  
        118 | 2025-01-01  `,
      ["Wrap MIN(order_date) inside DATE_TRUNC('month', MIN(order_date))."],
      "SELECT customer_id, DATE_TRUNC('month', MIN(order_date))::date AS cohort_month\nFROM orders\nGROUP BY customer_id\nORDER BY customer_id;",
      "Customers 101, 102, and 104 now align onto '2024-12-01' cleanly.",
    ),
    ex(
      "m12-l2-ex3",
      "complete",
      "Compute cohort sizes across all buyers",
      "Complete the outer aggregation to count cohort_size for each cohort_month (including all 8 buyers regardless of status).",
      "WITH cohorts AS (\n  SELECT customer_id, DATE_TRUNC('month', MIN(order_date))::date AS cohort_month\n  FROM orders\n  GROUP BY customer_id\n)\nSELECT cohort_month, ___\nFROM cohorts\nGROUP BY cohort_month\nORDER BY cohort_month;",
      `cohort_month | cohort_size
-------------+------------
2024-12-01   |           3
2025-01-01   |           2
2025-02-01   |           2
2025-03-01   |           1`,
      ["Count COUNT(*) AS cohort_size per cohort_month."],
      "WITH cohorts AS (\n  SELECT customer_id, DATE_TRUNC('month', MIN(order_date))::date AS cohort_month\n  FROM orders\n  GROUP BY customer_id\n)\nSELECT cohort_month, COUNT(*) AS cohort_size\nFROM cohorts\nGROUP BY cohort_month\nORDER BY cohort_month;",
      "Counts 3 + 2 + 2 + 1 = 8 active buyers across 4 monthly acquisition cohorts.",
    ),
    ex(
      "m12-l2-ex4",
      "build",
      "Oracle TRUNC cohort assignment",
      "Write the Oracle cohort assignment query using TRUNC(..., 'MM') returning cohort_month and cohort_size, sorted chronologically.",
      "WITH cohorts AS (\n  SELECT customer_id, ___ AS cohort_month\n  FROM orders\n  GROUP BY customer_id\n)\nSELECT cohort_month, COUNT(*) AS cohort_size\nFROM cohorts\nGROUP BY cohort_month\nORDER BY cohort_month;",
      `cohort_month | cohort_size
-------------+------------
2024-12-01   |           3
2025-01-01   |           2
2025-02-01   |           2
2025-03-01   |           1`,
      ["Use TRUNC(MIN(order_date), 'MM')."],
      "WITH cohorts AS (\n  SELECT customer_id, TRUNC(MIN(order_date), 'MM') AS cohort_month\n  FROM orders\n  GROUP BY customer_id\n)\nSELECT cohort_month, COUNT(*) AS cohort_size\nFROM cohorts\nGROUP BY cohort_month\nORDER BY cohort_month;",
      "TRUNC(date_val, 'MM') floors MIN(order_date) to day 1 of the month in Oracle SQL.",
    ),
    ex(
      "m12-l2-ex5",
      "build",
      "MySQL DATE_FORMAT cohort assignment",
      "Write the MySQL 8.0 equivalent assigning cohort_month using DATE_FORMAT(..., '%Y-%m-01') and counting cohort_size.",
      "WITH cohorts AS (\n  SELECT customer_id, ___ AS cohort_month\n  FROM orders\n  GROUP BY customer_id\n)\nSELECT cohort_month, COUNT(*) AS cohort_size\nFROM cohorts\nGROUP BY cohort_month\nORDER BY cohort_month;",
      `cohort_month | cohort_size
-------------+------------
2024-12-01   |           3
2025-01-01   |           2
2025-02-01   |           2
2025-03-01   |           1`,
      ["Use DATE_FORMAT(MIN(order_date), '%Y-%m-01')."],
      "WITH cohorts AS (\n  SELECT customer_id, DATE_FORMAT(MIN(order_date), '%Y-%m-01') AS cohort_month\n  FROM orders\n  GROUP BY customer_id\n)\nSELECT cohort_month, COUNT(*) AS cohort_size\nFROM cohorts\nGROUP BY cohort_month\nORDER BY cohort_month;",
      "Using '%Y-%m-01' preserves sortable ISO dates inside MySQL.",
    ),
    ex(
      "m12-l2-ex6",
      "challenge",
      "Exclude cancelled orders cleanly from acquisition",
      "Re-compute customer_id and cohort_month EXCLUDING cancelled orders (status <> 'cancelled'), and observe how customer 118 (Omar Patel) moves from January to February!",
      "SELECT customer_id, DATE_TRUNC('month', MIN(order_date))::date AS cohort_month\nFROM orders\nWHERE ___\nGROUP BY customer_id\nORDER BY customer_id;",
      `customer_id | cohort_month
------------+-------------
        101 | 2024-12-01  
        102 | 2024-12-01  
        104 | 2024-12-01  
        105 | 2025-01-01  
        108 | 2025-02-01  
        112 | 2025-03-01  
        115 | 2025-02-01  
        118 | 2025-02-01  `,
      ["Filter WHERE status <> 'cancelled' (note: match same rule when joining orders back in Lesson 39 retention!)."],
      "SELECT customer_id, DATE_TRUNC('month', MIN(order_date))::date AS cohort_month\nFROM orders\nWHERE status <> 'cancelled'\nGROUP BY customer_id\nORDER BY customer_id;",
      "Filtering cancelled orders shifts Omar Patel's acquisition date cleanly to his first shipped purchase in February 2025.",
    ),
  ],
  takeaways: [
    "Always group by customer_id once with MIN(order_date) before truncating to month so each buyer has strictly one cohort.",
    "Apply the exact same valid-order filter (such as status <> 'cancelled') in both cohort assignment and retention activity!",
  ],
  references: [
    {
      title: "PostgreSQL Date Truncation for Cohorts",
      author: "PostgreSQL Global Development Group",
      url: "https://www.postgresql.org/docs/16/functions-datetime.html",
      note: "DATE_TRUNC month grouping patterns.",
    },
    {
      title: "Oracle TRUNC(date) Format Models",
      author: "Oracle Corporation",
      url: "https://docs.oracle.com/en/database/oracle/oracle-database/23/sqlrf/TRUNC-date.html",
      note: "Month truncation with 'MM'.",
    },
  ],
  next: {
    id: "m12-cohort-retention",
    connection: "Compute month-by-month retention percentages and Cohort Month-0 = 100% tables.",
  },
});
