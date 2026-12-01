import { lesson, part, p, sql, sqlTabs, table, under, warn, h3, ex } from "./_kit.js";

export default lesson({
  id: "m02-dates-and-time",
  number: 7,
  module: 2,
  title: "Dates, truncation, and date arithmetic",
  subtitle: "Bucket dates by week or month and subtract timestamps safely across PostgreSQL, MySQL, and Oracle.",
  minutes: 15,
  introduction:
    "Weekly KPI charts, month-over-month retention, and shipping SLA audits all rely on truncating dates cleanly to period starts and subtracting timestamps. This is the single area where PostgreSQL, MySQL, and Oracle diverge most.",
  objectives: [
    "Truncate order dates to month or Monday-start weeks in PostgreSQL, MySQL, and Oracle",
    "Compute differences in days between ship_date and order_date without argument-order bugs",
    "Flag corrupted date records like order 5012 where ship_date < order_date",
  ],
  parts: [
    part("date-trunc", "Month & week truncation", "1. Truncating to month or week across dialects", [
      p(
        "Truncating keeps the date column typed or sortable in chronological order instead of turning '2025-02' into text without day context:",
      ),
      table(
        ["Month start", "Day difference (ship - order)"],
        ["PostgreSQL", "DATE_TRUNC('month', order_date)::date", "(ship_date - order_date)"],
        ["MySQL 8.0+", "DATE_FORMAT(order_date, '%Y-%m-01')", "DATEDIFF(ship_date, order_date)"],
        ["Oracle 19c/23ai", "TRUNC(order_date, 'MM')", "ship_date - order_date"],
      ),
      sqlTabs(
        sql(
          `SELECT DATE_TRUNC('month', order_date) AS order_month,
       COUNT(*) AS orders,
       SUM(order_total) AS revenue
FROM orders
GROUP BY 1
ORDER BY 1;`,
          {
            output: `order_month | orders | revenue
------------+--------+--------
2024-12-01  |      3 |    1928
2025-01-01  |      7 |    2263
2025-02-01  |      4 |    1521
2025-03-01  |      4 |     678`,
          },
        ),
        sql(
          `SELECT DATE_FORMAT(order_date, '%Y-%m-01') AS order_month,
       COUNT(*) AS orders,
       SUM(order_total) AS revenue
FROM orders
GROUP BY 1
ORDER BY 1;`,
        ),
        sql(
          `SELECT TRUNC(order_date, 'MM') AS order_month,
       COUNT(*) AS orders,
       SUM(order_total) AS revenue
FROM orders
GROUP BY TRUNC(order_date, 'MM')
ORDER BY order_month;`,
        ),
      ),
    ]),
    part("date-diff", "Date arithmetic & QA", "2. Subtracting dates and auditing impossible rows", [
      p(
        "Inspect ShopNova order 5012: order_date is 2025-02-10, while ship_date is 2025-02-08 (-2 days!). Auditing data quality before computing average shipping days saves your KPI from negative distortions.",
      ),
      sql(
        `SELECT order_id,
       order_date,
       ship_date,
       DATEDIFF(ship_date, order_date) AS ship_days
FROM orders
WHERE ship_date IS NOT NULL
ORDER BY ship_days ASC, order_id ASC
LIMIT 6;`,
        {
          output: `order_id | order_date | ship_date  | ship_days
---------+------------+------------+----------
    5012 | 2025-02-10 | 2025-02-08 |        -2
    5001 | 2024-12-03 | 2024-12-05 |         2
    5002 | 2024-12-11 | 2024-12-13 |         2
    5003 | 2024-12-18 | 2024-12-20 |         2
    5004 | 2025-01-04 | 2025-01-06 |         2
    5005 | 2025-01-10 | 2025-01-12 |         2`,
        },
      ),
      under("TRUNC vs GROUP BY 1 in Oracle", [
        p(
          "PostgreSQL and MySQL allow GROUP BY 1 positional aliases. Oracle traditionally forbids positional numbers and column aliases inside GROUP BY—repeat TRUNC(order_date, 'MM') in GROUP BY (Oracle 23ai recently added GROUP BY alias support, though repeating the expression stays safest).",
        ),
      ]),
    ]),
  ],
  mistakes: [
    h3("Common mistakes at this stage"),
    warn(
      "Swapping DATEDIFF(a, b) argument order in MySQL",
      "MySQL DATEDIFF(a, b) computes a - b (end date first, start date second!). PostgreSQL has no DATEDIFF(end, start) function for plain dates—use end_date - start_date instead.",
    ),
    warn(
      "Grouping only by EXTRACT(MONTH FROM order_date)",
      "Extracting month integers (1..12) merges December 2024 with December 2025! Always include the year via month truncation ('2024-12-01' vs '2025-12-01').",
    ),
    warn(
      "Wrapping indexed date columns in functions inside WHERE",
      "Writing WHERE DATE_TRUNC('month', order_date) = '2025-01-01' prevents an index on order_date from being used. Prefer range predicates (>= '2025-01-01' AND < '2025-02-01').",
    ),
  ],
  exercises: [
    ex(
      "m02-l3-ex1",
      "predict",
      "DATEDIFF argument order",
      "In MySQL, DATEDIFF(end_date, start_date) returns end_date minus start_date. What integer does SELECT DATEDIFF('2025-01-05', '2025-01-01') return?",
      "SELECT DATEDIFF('2025-01-05', '2025-01-01') AS days_diff;",
      `days_diff
---------
        4`,
      ["MySQL DATEDIFF calculates first_arg - second_arg."],
      "SELECT DATEDIFF('2025-01-05', '2025-01-01') AS days_diff;",
      "MySQL subtracts the second date from the first, returning +4 days.",
    ),
    ex(
      "m02-l3-ex2",
      "fix",
      "Oracle month truncation",
      "Fix this PostgreSQL DATE_TRUNC query so it runs on Oracle 19c/23ai, grouping orders by month.",
      "SELECT DATE_TRUNC('month', order_date) AS month, COUNT(*) AS orders\nFROM orders\nGROUP BY DATE_TRUNC('month', order_date)\nORDER BY 1;",
      `month      | orders
-----------+-------
2024-12-01 |      3
2025-01-01 |      7
2025-02-01 |      4
2025-03-01 |      4`,
      ["In Oracle, replace DATE_TRUNC('month', col) with TRUNC(col, 'MM')."],
      "SELECT TRUNC(order_date, 'MM') AS month, COUNT(*) AS orders\nFROM orders\nGROUP BY TRUNC(order_date, 'MM')\nORDER BY month;",
      "Oracle uses TRUNC(date_col, 'MM') to snap dates to the first of the month.",
    ),
    ex(
      "m02-l3-ex3",
      "complete",
      "PostgreSQL weekly buckets",
      "Complete the PostgreSQL query to bucket orders into Monday-start weeks and count orders per week.",
      "SELECT DATE_TRUNC('___', order_date) AS week_start, COUNT(*) AS orders\nFROM orders\nWHERE order_date >= DATE '2025-02-01'\nGROUP BY 1\nORDER BY 1;",
      `week_start | orders
-----------+-------
2025-02-03 |      1
2025-02-10 |      2
2025-02-17 |      1
2025-02-24 |      1
2025-03-03 |      1
2025-03-10 |      1
2025-03-24 |      1`,
      ["Pass 'week' as the first argument to DATE_TRUNC."],
      "SELECT DATE_TRUNC('week', order_date) AS week_start, COUNT(*) AS orders\nFROM orders\nWHERE order_date >= DATE '2025-02-01'\nGROUP BY 1\nORDER BY 1;",
      "DATE_TRUNC('week', ...) snaps any date back to Monday of that week in PostgreSQL.",
    ),
    ex(
      "m02-l3-ex4",
      "build",
      "MySQL monthly revenue",
      "Write a MySQL query using DATE_FORMAT to show month ('YYYY-MM-01') and SUM(order_total) AS revenue.",
      "SELECT ___ AS month, SUM(order_total) AS revenue\nFROM orders\nGROUP BY 1\nORDER BY 1;",
      `month      | revenue
-----------+--------
2024-12-01 |    1928
2025-01-01 |    2263
2025-02-01 |    1521
2025-03-01 |     678`,
      ["Format the date with DATE_FORMAT(order_date, '%Y-%m-01')."],
      "SELECT DATE_FORMAT(order_date, '%Y-%m-01') AS month, SUM(order_total) AS revenue\nFROM orders\nGROUP BY 1\nORDER BY 1;",
      "Mapping every day in a month to '%Y-%m-01' lets you group and sort chronologically.",
    ),
    ex(
      "m02-l3-ex5",
      "build",
      "Flag invalid ship dates",
      "List orders whose ship_date is earlier than order_date using CASE WHEN ... THEN 1 ELSE 0 END AS is_invalid, or return only the corrupted rows using a flag.",
      "SELECT order_id, order_date, ship_date,\n       CASE WHEN ___ THEN 1 ELSE 0 END AS is_invalid\nFROM orders\nWHERE ship_date < order_date;",
      `order_id | order_date | ship_date  | is_invalid
---------+------------+------------+-----------
    5012 | 2025-02-10 | 2025-02-08 |          1`,
      ["Test ship_date < order_date inside CASE."],
      "SELECT order_id, order_date, ship_date,\n       CASE WHEN ship_date < order_date THEN 1 ELSE 0 END AS is_invalid\nFROM orders\nWHERE ship_date < order_date;",
      "Order 5012 has ship_date 2025-02-08 before order_date 2025-02-10—an impossible record caught before averaging SLAs.",
    ),
    ex(
      "m02-l3-ex6",
      "challenge",
      "Average valid shipping days",
      "Compute the average valid shipping duration (DATEDIFF(ship_date, order_date) in MySQL, or ship_date - order_date in PostgreSQL/Oracle) rounded to 2 decimals, excluding corrupted rows (ship_date < order_date).",
      "SELECT ROUND(AVG(___), 2) AS avg_days\nFROM orders\nWHERE ___;",
      `avg_days
--------
    2.21`,
      ["Exclude invalid rows with WHERE ship_date >= order_date (this automatically drops NULL ship_dates too!).", "Compute DATEDIFF(ship_date, order_date) (MySQL) or (ship_date - order_date) (PG/Oracle)."],
      "SELECT ROUND(AVG(DATEDIFF(ship_date, order_date)), 2) AS avg_days\nFROM orders\nWHERE ship_date >= order_date;",
      "14 valid shipped/delivered orders average 2.21 days; leaving in order 5012 (-2 days) would drag the metric down artificially.",
    ),
  ],
  takeaways: [
    "Truncate dates with DATE_TRUNC (PG), DATE_FORMAT '%Y-%m-01' (MySQL), or TRUNC(..., 'MM') (Oracle).",
    "Audit date order (ship_date >= order_date) before averaging turnaround durations.",
  ],
  references: [
    {
      title: "PostgreSQL Date/Time Functions (DATE_TRUNC)",
      author: "PostgreSQL Global Development Group",
      url: "https://www.postgresql.org/docs/16/functions-datetime.html",
      note: "Interval arithmetic and precision truncation.",
    },
    {
      title: "MySQL 8.0 Date and Time Functions",
      author: "Oracle Corporation",
      url: "https://dev.mysql.com/doc/refman/8.0/en/date-and-time-functions.html",
      note: "DATE_FORMAT, DATEDIFF, and TIMESTAMPDIFF.",
    },
  ],
  next: {
    id: "m02-casting-and-rounding",
    connection: "Eliminate PostgreSQL integer truncation bugs, cast cleanly, and protect division with NULLIF.",
  },
});
