import { lesson, part, p, sql, sqlTabs, table, under, warn, h3, ex } from "./_kit.js";

export default lesson({
  id: "m10-lag-lead-growth",
  number: 34,
  module: 9,
  title: "LAG, LEAD, and period-over-period growth",
  subtitle: "Fetching previous and next rows cleanly to compute % growth and time between customer purchases.",
  minutes: 15,
  introduction:
    "Analysts measure daily revenue deltas, month-over-month % growth, and days elapsed until a customer's next order. LAG() peeks backward and LEAD() peeks forward within the same partition—eliminating brittle date self-joins.",
  objectives: [
    "Retrieve prior or future values reliably using LAG(col, offset, default) and LEAD(col, offset, default)",
    "Compute safe period-over-period percentage growth with NULLIF guarding zero prior revenue",
    "Compute days between consecutive orders per buyer cleanly using PARTITION BY customer_id",
  ],
  parts: [
    part("lag-lead", "LAG & LEAD", "1. Period-over-period deltas without self-joins", [
      p(
        "LAG(expr, N, default) reaches N rows backward inside the partition, and LEAD(expr, N, default) reaches N rows forward. Leaving out the 3rd default argument returns NULL on boundary rows:",
      ),
      table(
        ["Default offset", "Boundary row without 3rd arg"],
        ["LAG(col, 1, 0)", "Looks 1 row earlier", "0 (instead of NULL)"],
        ["LEAD(col)", "Looks 1 row ahead", "NULL (no next row exists)"],
      ),
      sql(
        `SELECT day,
       revenue,
       LAG(revenue) OVER (ORDER BY day) AS prev_day_rev,
       ROUND(
         100.0 * (revenue - LAG(revenue) OVER (ORDER BY day))
         / NULLIF(LAG(revenue) OVER (ORDER BY day), 0),
         1
       ) AS dod_growth_pct
FROM daily_orders
ORDER BY day;`,
        {
          output: `day        | revenue | prev_day_rev | dod_growth_pct
-----------+---------+--------------+---------------
2025-01-01 |    1200 | NULL         | NULL          
2025-01-02 |    1680 |         1200 |             40
2025-01-03 |    1440 |         1680 |          -14.3
2025-01-04 |    2160 |         1440 |             50
2025-01-05 |    1920 |         2160 |          -11.1
2025-01-06 |    2400 |         1920 |             25
2025-01-07 |    2640 |         2400 |             10
2025-01-08 |    2040 |         2640 |          -22.7`,
        },
      ),
      p("Look closely at how calculating days until a buyer's next order varies on date subtraction:"),
      sqlTabs(
        sql(
          `SELECT customer_id, order_date,
       LEAD(order_date) OVER (PARTITION BY customer_id ORDER BY order_date, order_id) - order_date AS days_to_next
FROM orders
WHERE customer_id = 104
ORDER BY order_date, order_id;`,
        ),
        sql(
          `SELECT customer_id, order_date,
       DATEDIFF(LEAD(order_date) OVER (PARTITION BY customer_id ORDER BY order_date, order_id), order_date) AS days_to_next
FROM orders
WHERE customer_id = 104
ORDER BY order_date, order_id;`,
          {
            output: `customer_id | order_date | days_to_next
------------+------------+-------------
        104 | 2024-12-18 |           23
        104 | 2025-01-10 |            1
        104 | 2025-01-11 |            1
        104 | 2025-01-12 |           62
        104 | 2025-03-15 | NULL        `,
          },
        ),
        sql(
          `SELECT customer_id, order_date,
       LEAD(order_date) OVER (PARTITION BY customer_id ORDER BY order_date, order_id) - order_date AS days_to_next
FROM orders
WHERE customer_id = 104
ORDER BY order_date, order_id;`,
        ),
      ),
      under("Careful with missing calendar days when using LAG(revenue, 1)", [
        p(
          "LAG(col, 1) looks back one PRESENT ROW, NOT strictly one calendar day! If ShopNova had zero orders on Sunday, LAG(rev, 1) on Monday pulls Saturday's revenue instead—which is why pairing LAG with a Module 5 calendar spine matters on sparse datasets.",
        ),
      ]),
    ]),
  ],
  mistakes: [
    h3("Common mistakes at this stage"),
    warn(
      "Leaving out PARTITION BY customer_id on per-user sequences",
      "Without PARTITION BY customer_id, Buyer A's final order compares straight against Buyer B's first order!",
    ),
    warn(
      "Setting LAG default = 0 before dividing for growth rate",
      "If Jan 1 passes default 0 into the denominator (rev - 0) / 0, omitting NULLIF crashes the query! Leave the default as NULL (or guard with NULLIF(..., 0)) so Day 1 reports NULL % growth cleanly.",
    ),
  ],
  exercises: [
    ex(
      "m10-l2-ex1",
      "predict",
      "First row behavior of LAG",
      "In daily_orders, what does LAG(revenue) OVER (ORDER BY day) return on the very first day (2025-01-01) when no 3rd default argument is provided vs with default 0?",
      "SELECT day, revenue,\n       LAG(revenue) OVER (ORDER BY day) AS lag_null,\n       LAG(revenue, 1, 0) OVER (ORDER BY day) AS lag_zero\nFROM daily_orders\nORDER BY day\nLIMIT 2;",
      `day        | revenue | lag_null | lag_zero
-----------+---------+----------+---------
2025-01-01 |    1200 | NULL     |        0
2025-01-02 |    1680 |     1200 |     1200`,
      ["Omitting the 3rd argument returns NULL on row 1; passing 0 substitutes 0 cleanly."],
      "SELECT day, revenue,\n       LAG(revenue) OVER (ORDER BY day) AS lag_null,\n       LAG(revenue, 1, 0) OVER (ORDER BY day) AS lag_zero\nFROM daily_orders\nORDER BY day\nLIMIT 2;",
      "Boundary rows return NULL by default—pass explicit defaults only when downstream math expects 0 instead of N/A.",
    ),
    ex(
      "m10-l2-ex2",
      "fix",
      "Add PARTITION BY customer_id to LEAD",
      "Right now LEAD(order_date) leaks across different buyers (customer 101's final order peaks into customer 102's first order!). Add PARTITION BY customer_id cleanly.",
      "SELECT customer_id, order_id, order_date,\n       LEAD(order_date) OVER (ORDER BY customer_id, order_date, order_id) AS next_order\nFROM orders\nWHERE customer_id IN (101, 102)\nORDER BY customer_id, order_date, order_id;",
      `customer_id | order_id | order_date | next_order
------------+----------+------------+-----------
        101 |     5001 | 2024-12-03 | 2025-01-04
        101 |     5004 | 2025-01-04 | 2025-02-14
        101 |     5013 | 2025-02-14 | NULL      
        102 |     5002 | 2024-12-11 | 2025-01-29
        102 |     5010 | 2025-01-29 | NULL      `,
      ["Partition by customer_id and order solely by order_date, order_id."],
      "SELECT customer_id, order_id, order_date,\n       LEAD(order_date) OVER (PARTITION BY customer_id ORDER BY order_date, order_id) AS next_order\nFROM orders\nWHERE customer_id IN (101, 102)\nORDER BY customer_id, order_date, order_id;",
      "With PARTITION BY customer_id, order 5013 cleanly shows next_order = NULL instead of jumping to customer 102.",
    ),
    ex(
      "m10-l2-ex3",
      "complete",
      "Safe day-over-day growth formula",
      "Complete the day-over-day growth percentage formula on daily_orders guarding against zero prior revenue with NULLIF.",
      "SELECT day, revenue,\n       ROUND(\n         100.0 * (revenue - LAG(revenue) OVER (ORDER BY day))\n         / ___(LAG(revenue) OVER (ORDER BY day), 0),\n         1\n       ) AS dod_pct\nFROM daily_orders\nORDER BY day;",
      `day        | revenue | dod_pct
-----------+---------+--------
2025-01-01 |    1200 | NULL   
2025-01-02 |    1680 |      40
2025-01-03 |    1440 |   -14.3
2025-01-04 |    2160 |      50
2025-01-05 |    1920 |   -11.1
2025-01-06 |    2400 |      25
2025-01-07 |    2640 |      10
2025-01-08 |    2040 |   -22.7`,
      ["Wrap the denominator LAG(revenue) OVER (...) in NULLIF(..., 0)."],
      "SELECT day, revenue,\n       ROUND(\n         100.0 * (revenue - LAG(revenue) OVER (ORDER BY day))\n         / NULLIF(LAG(revenue) OVER (ORDER BY day), 0),\n         1\n       ) AS dod_pct\nFROM daily_orders\nORDER BY day;",
      "Putting NULLIF in the denominator prevents 0-revenue days from crashing daily growth dashboards.",
    ),
    ex(
      "m10-l2-ex4",
      "build",
      "Days until buyer's next purchase",
      "For customer 104 (Maya Lin), return order_id, order_date, and days_to_next computed via DATEDIFF(LEAD(order_date) OVER (...), order_date) (or LEAD - order_date in PostgreSQL/Oracle).",
      "SELECT order_id, order_date,\n       DATEDIFF(___, order_date) AS days_to_next\nFROM orders\nWHERE customer_id = 104\nORDER BY order_date, order_id;",
      `order_id | order_date | days_to_next
---------+------------+-------------
    5003 | 2024-12-18 |           23
    5005 | 2025-01-10 |            1
    5006 | 2025-01-11 |            1
    5007 | 2025-01-12 |           62
    5017 | 2025-03-15 | NULL        `,
      ["Pass LEAD(order_date) OVER (PARTITION BY customer_id ORDER BY order_date, order_id) as first argument to DATEDIFF."],
      "SELECT order_id, order_date,\n       DATEDIFF(LEAD(order_date) OVER (PARTITION BY customer_id ORDER BY order_date, order_id), order_date) AS days_to_next\nFROM orders\nWHERE customer_id = 104\nORDER BY order_date, order_id;",
      "Notice Maya Lin ordered 3 days in a row (Jan 10, 11, 12 -> 1-day gaps), a key input for streak detection!",
    ),
    ex(
      "m10-l2-ex5",
      "build",
      "Look back 2 periods in daily_orders",
      "Compare daily_orders revenue against revenue from TWO days earlier (`LAG(revenue, 2)`), showing diff_2d.",
      "SELECT day, revenue,\n       ___ AS rev_2d_ago,\n       revenue - ___ AS diff_2d\nFROM daily_orders\nORDER BY day;",
      `day        | revenue | rev_2d_ago | diff_2d
-----------+---------+------------+--------
2025-01-01 |    1200 | NULL       | NULL   
2025-01-02 |    1680 | NULL       | NULL   
2025-01-03 |    1440 |       1200 |     240
2025-01-04 |    2160 |       1680 |     480
2025-01-05 |    1920 |       1440 |     480
2025-01-06 |    2400 |       2160 |     240
2025-01-07 |    2640 |       1920 |     720
2025-01-08 |    2040 |       2400 |    -360`,
      ["Use LAG(revenue, 2) OVER (ORDER BY day)."],
      "SELECT day, revenue,\n       LAG(revenue, 2) OVER (ORDER BY day) AS rev_2d_ago,\n       revenue - LAG(revenue, 2) OVER (ORDER BY day) AS diff_2d\nFROM daily_orders\nORDER BY day;",
      "LAG accepts any positive integer offset N (2 days, 7 days week-over-week, 12 months YoY).",
    ),
    ex(
      "m10-l2-ex6",
      "challenge",
      "Month-over-month ShopNova revenue growth",
      "Aggregate ShopNova orders to monthly revenue first (`DATE_TRUNC('month', order_date)`), then attach prior-month revenue defaulting to 0 (`LAG(rev, 1, 0)`) and MoM diff.",
      "WITH monthly AS (\n  SELECT DATE_TRUNC('month', order_date) AS month_start,\n         SUM(order_total) AS rev\n  FROM orders\n  GROUP BY 1\n)\nSELECT month_start, rev,\n       ___ AS prev_rev,\n       rev - COALESCE(LAG(rev) OVER (ORDER BY month_start), 0) AS mom_delta\nFROM monthly\nORDER BY month_start;",
      `month_start | rev  | prev_rev | mom_delta
------------+------+----------+----------
2024-12-01  | 1928 |        0 |      1928
2025-01-01  | 2263 |     1928 |       335
2025-02-01  | 1521 |     2263 |      -742
2025-03-01  |  678 |     1521 |      -843`,
      ["Write LAG(rev, 1, 0) OVER (ORDER BY month_start)."],
      "WITH monthly AS (\n  SELECT DATE_TRUNC('month', order_date) AS month_start,\n         SUM(order_total) AS rev\n  FROM orders\n  GROUP BY 1\n)\nSELECT month_start, rev,\n       LAG(rev, 1, 0) OVER (ORDER BY month_start) AS prev_rev,\n       rev - LAG(rev, 1, 0) OVER (ORDER BY month_start) AS mom_delta\nFROM monthly\nORDER BY month_start;",
      "Rolling orders to monthly grain inside a CTE lets LAG compute clean MoM changes across PostgreSQL, MySQL, and Oracle.",
    ),
  ],
  takeaways: [
    "Always specify PARTITION BY entity inside LAG/LEAD so adjacent accounts never bleed together.",
    "Guard period-over-period growth denominators with NULLIF(LAG(...), 0).",
  ],
  references: [
    {
      title: "PostgreSQL Window Functions: LAG and LEAD",
      author: "PostgreSQL Global Development Group",
      url: "https://www.postgresql.org/docs/16/functions-window.html",
      note: "Offset and default arguments in value window functions.",
    },
    {
      title: "MySQL 8.0 Window Functions: LAG & LEAD",
      author: "Oracle Corporation",
      url: "https://dev.mysql.com/doc/refman/8.0/en/window-function-descriptions.html",
      note: "Syntax and partition boundary behaviour.",
    },
  ],
  next: {
    id: "m10-moving-averages-frames",
    connection: "Smooth volatile daily telemetry cleanly using explicit ROWS moving-average frames.",
  },
});
