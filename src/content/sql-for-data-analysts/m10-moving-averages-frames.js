import { lesson, part, p, sql, table, under, warn, h3, ex } from "./_kit.js";

export default lesson({
  id: "m10-moving-averages-frames",
  number: 35,
  module: 9,
  title: "Moving averages and ROWS vs RANGE",
  subtitle: "Rolling N-day windows, suppressing partial startup rows, and physical ROWS vs value RANGE frames.",
  minutes: 15,
  introduction:
    "Daily traffic spikes up and down midweek. A 3-day or 7-day rolling average smooths noise so product leads see the underlying trend—as long as you size N-1 PRECEDING accurately and know ROWS vs RANGE.",
  objectives: [
    "Count exact window rows (7-day = 6 PRECEDING AND CURRENT ROW, NOT 7 PRECEDING!)",
    "Blank out incomplete warm-up windows until N full rows exist",
    "Choose cleanly between physical ROWS frames and value-interval RANGE frames",
  ],
  parts: [
    part("moving-avg", "Rolling frames", "1. Rolling N-row windows and ROWS vs RANGE", [
      p(
        "Count carefully when writing ROWS BETWEEN K PRECEDING AND CURRENT ROW: the current row ITSELF counts as 1 row, so a 3-day window uses 2 PRECEDING AND CURRENT ROW (2 + 1 = 3), and a 7-day window uses 6 PRECEDING AND CURRENT ROW:",
      ),
      table(
        ["Meaning", "When tied sort keys exist"],
        ["ROWS BETWEEN 6 PRECEDING AND CURRENT ROW", "7 rows max (current + 6 before)", "Includes strictly 7 physical rows"],
        ["RANGE BETWEEN INTERVAL '6 days' PRECEDING ...", "All rows within last 6 calendar days", "Handles skipped calendar days cleanly (PostgreSQL/Oracle)"],
      ),
      sql(
        `SELECT day,
       daily_orders,
       ROUND(
         AVG(daily_orders) OVER (ORDER BY day ROWS BETWEEN 2 PRECEDING AND CURRENT ROW),
         2
       ) AS ma3_all,
       CASE
         WHEN COUNT(*) OVER (ORDER BY day ROWS BETWEEN 2 PRECEDING AND CURRENT ROW) = 3
         THEN ROUND(AVG(daily_orders) OVER (ORDER BY day ROWS BETWEEN 2 PRECEDING AND CURRENT ROW), 2)
       END AS ma3_full_only
FROM daily_orders
ORDER BY day;`,
        {
          output: `day        | daily_orders | ma3_all | ma3_full_only
-----------+--------------+---------+--------------
2025-01-01 |           10 |      10 | NULL         
2025-01-02 |           14 |      12 | NULL         
2025-01-03 |           12 |      12 |            12
2025-01-04 |           18 |   14.67 |         14.67
2025-01-05 |           16 |   15.33 |         15.33
2025-01-06 |           20 |      18 |            18
2025-01-07 |           22 |   19.33 |         19.33
2025-01-08 |           17 |   19.67 |         19.67`,
        },
      ),
      under("Checking full-window warm-up safely", [
        p(
          "On Jan 1 and Jan 2 above, `ma3_all` averages only 1 or 2 available days—which misleads viewers into comparing a 1-day point against a 3-day average! Wrapping with `CASE WHEN COUNT(*) OVER (...) = 3` cleanly emits NULL until 3 days exist.",
        ),
      ]),
    ]),
  ],
  mistakes: [
    h3("Common mistakes at this stage"),
    warn(
      "Off-by-one 7 PRECEDING for a 7-day average",
      "ROWS BETWEEN 7 PRECEDING AND CURRENT ROW averages EIGHT rows (7 + 1 = 8)! Always subtract 1: N-day moving average uses (N - 1) PRECEDING.",
    ),
    warn(
      "Confusing ROWS 6 PRECEDING with calendar gaps",
      "If 4 weekdays had zero traffic and are missing from your table, ROWS 6 PRECEDING reaches back 10+ calendar days! Fill gaps with a calendar spine first (Module 5) or use RANGE INTERVAL '6 days' PRECEDING in PostgreSQL.",
    ),
  ],
  exercises: [
    ex(
      "m10-l3-ex1",
      "predict",
      "How many rows sit in 6 PRECEDING AND CURRENT ROW?",
      "In daily_orders (8 rows: Jan 1–8), how many days are included inside `ROWS BETWEEN 6 PRECEDING AND CURRENT ROW` on row Jan 8 vs on row Jan 2?",
      "SELECT day,\n       COUNT(*) OVER (ORDER BY day ROWS BETWEEN 6 PRECEDING AND CURRENT ROW) AS window_rows\nFROM daily_orders\nORDER BY day\nLIMIT 4;",
      `day        | window_rows
-----------+------------
2025-01-01 |           1
2025-01-02 |           2
2025-01-03 |           3
2025-01-04 |           4`,
      ["At most 7 rows (6 preceding + 1 current) fit; earlier startup rows shrink cleanly to 1, 2, 3, 4."],
      "SELECT day,\n       COUNT(*) OVER (ORDER BY day ROWS BETWEEN 6 PRECEDING AND CURRENT ROW) AS window_rows\nFROM daily_orders\nORDER BY day\nLIMIT 4;",
      "The frame shrinks at partition edges (1, 2, 3...) and reaches 7 full rows starting on Jan 7.",
    ),
    ex(
      "m10-l3-ex2",
      "fix",
      "Fix off-by-one 8-day window to 7 days",
      "Someone wrote ROWS BETWEEN 7 PRECEDING AND CURRENT ROW thinking it computes a 7-day moving average over daily_orders. Fix the off-by-one frame.",
      "SELECT day,\n       ROUND(AVG(daily_orders) OVER (ORDER BY day ROWS BETWEEN 7 PRECEDING AND CURRENT ROW), 2) AS ma7\nFROM daily_orders\nORDER BY day;",
      `day        | ma7 
-----------+-----
2025-01-01 |   10
2025-01-02 |   12
2025-01-03 |   12
2025-01-04 | 13.5
2025-01-05 |   14
2025-01-06 |   15
2025-01-07 |   16
2025-01-08 |   17`,
      ["Replace 7 PRECEDING with 6 PRECEDING so current row + 6 previous = 7 days!"],
      "SELECT day,\n       ROUND(AVG(daily_orders) OVER (ORDER BY day ROWS BETWEEN 6 PRECEDING AND CURRENT ROW), 2) AS ma7\nFROM daily_orders\nORDER BY day;",
      "On Jan 8, 6 PRECEDING averages Jan 2–8 = (14+12+18+16+20+22+17)/7 = 17.00 instead of pulling Jan 1 into an 8-day mean.",
    ),
    ex(
      "m10-l3-ex3",
      "complete",
      "Exact 5-day moving average of revenue",
      "Complete the frame for a 5-day rolling average of revenue across daily_orders.",
      "SELECT day, revenue,\n       ROUND(AVG(revenue) OVER (ORDER BY day ROWS BETWEEN ___ PRECEDING AND CURRENT ROW), 2) AS ma5_rev\nFROM daily_orders\nORDER BY day;",
      `day        | revenue | ma5_rev
-----------+---------+--------
2025-01-01 |    1200 |    1200
2025-01-02 |    1680 |    1440
2025-01-03 |    1440 |    1440
2025-01-04 |    2160 |    1620
2025-01-05 |    1920 |    1680
2025-01-06 |    2400 |    1920
2025-01-07 |    2640 |    2112
2025-01-08 |    2040 |    2232`,
      ["For a 5-row window including CURRENT ROW, look back 4 PRECEDING."],
      "SELECT day, revenue,\n       ROUND(AVG(revenue) OVER (ORDER BY day ROWS BETWEEN 4 PRECEDING AND CURRENT ROW), 2) AS ma5_rev\nFROM daily_orders\nORDER BY day;",
      "4 preceding + current row = 5 physical days cleanly.",
    ),
    ex(
      "m10-l3-ex4",
      "build",
      "Centered 3-day moving average",
      "Compute a centered 3-day rolling average (1 preceding day, current day, and 1 following day) on daily_orders rounded to 2 decimals.",
      "SELECT day, daily_orders,\n       ROUND(AVG(daily_orders) OVER (ORDER BY day ROWS BETWEEN ___), 2) AS centered_ma3\nFROM daily_orders\nORDER BY day;",
      `day        | daily_orders | centered_ma3
-----------+--------------+-------------
2025-01-01 |           10 |           12
2025-01-02 |           14 |           12
2025-01-03 |           12 |        14.67
2025-01-04 |           18 |        15.33
2025-01-05 |           16 |           18
2025-01-06 |           20 |        19.33
2025-01-07 |           22 |        19.67
2025-01-08 |           17 |         19.5`,
      ["Write 1 PRECEDING AND 1 FOLLOWING."],
      "SELECT day, daily_orders,\n       ROUND(AVG(daily_orders) OVER (ORDER BY day ROWS BETWEEN 1 PRECEDING AND 1 FOLLOWING), 2) AS centered_ma3\nFROM daily_orders\nORDER BY day;",
      "Centered frames smooth peaks without phase-lagging backward—especially useful in post-hoc historical reports.",
    ),
    ex(
      "m10-l3-ex5",
      "build",
      "Suppress partial warm-up windows (< 7 days)",
      "Return day and ma7 ONLY when all 7 days exist (`COUNT(*) OVER (...) = 7`), returning NULL for Jan 1 through Jan 6.",
      "SELECT day,\n       CASE\n         WHEN ___ = 7\n         THEN ROUND(AVG(daily_orders) OVER (ORDER BY day ROWS BETWEEN 6 PRECEDING AND CURRENT ROW), 2)\n       END AS ma7_full\nFROM daily_orders\nORDER BY day;",
      `day        | ma7_full
-----------+---------
2025-01-01 | NULL    
2025-01-02 | NULL    
2025-01-03 | NULL    
2025-01-04 | NULL    
2025-01-05 | NULL    
2025-01-06 | NULL    
2025-01-07 |       16
2025-01-08 |       17`,
      ["Check COUNT(*) OVER (ORDER BY day ROWS BETWEEN 6 PRECEDING AND CURRENT ROW) = 7."],
      "SELECT day,\n       CASE\n         WHEN COUNT(*) OVER (ORDER BY day ROWS BETWEEN 6 PRECEDING AND CURRENT ROW) = 7\n         THEN ROUND(AVG(daily_orders) OVER (ORDER BY day ROWS BETWEEN 6 PRECEDING AND CURRENT ROW), 2)\n       END AS ma7_full\nFROM daily_orders\nORDER BY day;",
      "Using COUNT(*) over the exact same window ensures Jan 7 (16.00) and Jan 8 (17.00) reflect complete 7-day samples.",
    ),
    ex(
      "m10-l3-ex6",
      "challenge",
      "ROWS vs RANGE difference on tied values",
      "Notice in ShopNova orders that orders 5005 (149), 5009 (149), and 5017 (149) all tie at order_total = 149. Compare cumulative count under default RANGE (`ORDER BY order_total`) vs explicit `ROWS` on order_total <= 150!",
      "SELECT order_id, order_total,\n       COUNT(*) OVER (ORDER BY order_total) AS range_cnt,\n       COUNT(*) OVER (ORDER BY order_total, order_id ___) AS rows_cnt\nFROM orders\nWHERE order_total <= 150\nORDER BY order_total, order_id;",
      `order_id | order_total | range_cnt | rows_cnt
---------+-------------+-----------+---------
    5012 |          48 |         1 |        1
    5006 |          75 |         2 |        2
    5018 |          99 |         3 |        3
    5005 |         149 |         6 |        4
    5009 |         149 |         6 |        5
    5017 |         149 |         6 |        6`,
      ["Use ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW for the final column."],
      "SELECT order_id, order_total,\n       COUNT(*) OVER (ORDER BY order_total) AS range_cnt,\n       COUNT(*) OVER (ORDER BY order_total, order_id ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS rows_cnt\nFROM orders\nWHERE order_total <= 150\nORDER BY order_total, order_id;",
      "Notice `range_cnt` jumps straight to 6 on ALL three 149 orders because default RANGE merges tied sort peers together!",
    ),
  ],
  takeaways: [
    "An N-row moving average needs ROWS BETWEEN (N - 1) PRECEDING AND CURRENT ROW.",
    "Guard partial warm-up windows with COUNT(*) OVER (exact same frame) = N.",
  ],
  references: [
    {
      title: "PostgreSQL Window Frames (ROWS vs RANGE vs GROUPS)",
      author: "PostgreSQL Global Development Group",
      url: "https://www.postgresql.org/docs/16/sql-expressions.html#SYNTAX-WINDOW-FUNCTIONS",
      note: "Peer groups and numeric/interval RANGE offsets.",
    },
    {
      title: "MySQL 8.0 Window Function Frame Reference",
      author: "Oracle Corporation",
      url: "https://dev.mysql.com/doc/refman/8.0/en/window-functions-frames.html",
      note: "Physical vs logical range frames.",
    },
  ],
  next: {
    id: "m10-last-value-trap",
    connection: "Avoid SQL's most infamous window bug—why LAST_VALUE ignores future rows without UNBOUNDED FOLLOWING.",
  },
});
