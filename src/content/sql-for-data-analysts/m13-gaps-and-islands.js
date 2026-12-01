import { lesson, part, p, sql, sqlTabs, table, under, warn, h3, ex } from "./_kit.js";

export default lesson({
  id: "m13-gaps-and-islands",
  number: 43,
  module: 11,
  title: "Consecutive-day streaks (Gaps & Islands)",
  subtitle: "Grouping contiguous calendar sequences using LAG-gap cumulative sums or DATE - ROW_NUMBER().",
  minutes: 15,
  introduction:
    "Product managers measure engagement streaks ('longest consecutive days ordered') using the famous Gaps & Islands pattern. On ShopNova, Maya Lin (customer 104) placed orders on Dec 18, Jan 10, Jan 11, Jan 12, and Mar 15—creating a genuine 3-day consecutive streak inside the seeded dataset!",
  objectives: [
    "Deduplicate to unique (entity, day) grain BEFORE assigning sequence numbers",
    "Understand the two interchangeable island keys: LAG(day) gap flag + cumulative SUM vs `day - ROW_NUMBER()`",
    "Roll islands up cleanly to find streak_start, streak_end, and MAX(streak_days) per customer",
  ],
  parts: [
    part("gaps-islands", "Consecutive streaks", "1. Grouping consecutive days into islands", [
      p(
        "Both classic solutions assign identical group IDs to consecutive days and bump whenever a calendar gap appears:",
      ),
      table(
        ["PostgreSQL & Oracle", "MySQL 8.0+ / Portable"],
        ["Subtract row number from date", "d - (ROW_NUMBER() OVER (...))::int", "DATE_SUB(d, INTERVAL ROW_NUMBER() ... DAY)"],
        ["Diff > 1 day via LAG + SUM", "d - LAG(d) > 1 then SUM(is_gap)", "DATEDIFF(d, LAG(d)) > 1 then SUM(is_gap)"],
      ),
      sqlTabs(
        sql(
          `WITH uniq_days AS (
  SELECT DISTINCT customer_id, order_date AS d
  FROM orders
),
islands AS (
  SELECT customer_id, d,
         d - (ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY d))::int AS grp
  FROM uniq_days
)
SELECT customer_id,
       MIN(d) AS streak_start,
       MAX(d) AS streak_end,
       COUNT(*) AS streak_days
FROM islands
GROUP BY customer_id, grp
HAVING COUNT(*) >= 2
ORDER BY streak_days DESC, customer_id;`,
        ),
        sql(
          `WITH uniq_days AS (
  SELECT DISTINCT customer_id, order_date AS d
  FROM orders
),
lagged AS (
  SELECT customer_id, d,
         LAG(d) OVER (PARTITION BY customer_id ORDER BY d) AS prev_d
  FROM uniq_days
),
flagged AS (
  SELECT customer_id, d,
         CASE WHEN prev_d IS NULL OR DATEDIFF(d, prev_d) > 1 THEN 1 ELSE 0 END AS is_new_island
  FROM lagged
),
islands AS (
  SELECT customer_id, d,
         SUM(is_new_island) OVER (PARTITION BY customer_id ORDER BY d ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS island_id
  FROM flagged
)
SELECT customer_id,
       MIN(d) AS streak_start,
       MAX(d) AS streak_end,
       COUNT(*) AS streak_days
FROM islands
GROUP BY customer_id, island_id
HAVING COUNT(*) >= 2
ORDER BY streak_days DESC, customer_id;`,
          {
            output: `customer_id | streak_start | streak_end | streak_days
------------+--------------+------------+------------
        104 | 2025-01-10   | 2025-01-12 |           3`,
          },
        ),
        sql(
          `WITH uniq_days AS (
  SELECT DISTINCT customer_id, order_date AS d
  FROM orders
),
islands AS (
  SELECT customer_id, d,
         d - ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY d) AS grp
  FROM uniq_days
)
SELECT customer_id,
       MIN(d) AS streak_start,
       MAX(d) AS streak_end,
       COUNT(*) AS streak_days
FROM islands
GROUP BY customer_id, grp
HAVING COUNT(*) >= 2
ORDER BY streak_days DESC, customer_id;`,
        ),
      ),
      under("Why date - ROW_NUMBER() anchors onto one constant date per streak", [
        p(
          "Watch the math on Jan 10, Jan 11, Jan 12 (`rn = 2, 3, 4` after Dec 18 = 1): `Jan 10 - 2 = Jan 8`, `Jan 11 - 3 = Jan 8`, `Jan 12 - 4 = Jan 8`! Both `d` AND `rn` step by +1 simultaneously, so their difference stays fixed until a skipped date jumps `d` faster than `rn`!",
        ),
      ]),
    ]),
  ],
  mistakes: [
    h3("Common mistakes at this stage"),
    warn(
      "Skipping SELECT DISTINCT (customer_id, order_date) before ROW_NUMBER()",
      "If a customer placed two orders on Jan 10, `rn` advances by +1 on the second order while `d` stays Jan 10—splitting one consecutive streak cleanly in half!",
    ),
    warn(
      "Using DATE - int subtraction directly in MySQL or SQLite",
      "SQLite converts `'2025-01-10' - 1` into integer `2024`, and MySQL breaks on plain `DATE - INT`! Use `DATE_SUB(..., INTERVAL rn DAY)` or `LAG` + `DATEDIFF(...) > 1` cleanly instead.",
    ),
  ],
  exercises: [
    ex(
      "m13-l3-ex1",
      "predict",
      "Deduplicate unique customer dates first",
      "Why does `SELECT DISTINCT customer_id, order_date` protect Gaps & Islands even when a buyer orders multiple times on the exact same date? Check how many distinct (customer_id, order_date) rows exist in ShopNova orders.",
      "SELECT COUNT(*) AS raw_orders,\n       COUNT(*) - (SELECT COUNT(*) FROM (SELECT DISTINCT customer_id, order_date FROM orders) u) AS same_day_dups\nFROM orders;",
      `raw_orders | same_day_dups
-----------+--------------
        18 |             0`,
      ["If same-day repeat purchases arrive tomorrow, DISTINCT prevents ROW_NUMBER from advancing faster than +1/day."],
      "SELECT COUNT(*) AS raw_orders,\n       COUNT(*) - (SELECT COUNT(*) FROM (SELECT DISTINCT customer_id, order_date FROM orders) u) AS same_day_dups\nFROM orders;",
      "ShopNova's 18 orders have 0 same-day duplicates today, yet including DISTINCT guarantees production safety when multiple orders happen on one date.",
    ),
    ex(
      "m13-l3-ex2",
      "fix",
      "Make streak detection work portably with DATEDIFF gap flag",
      "PostgreSQL/Oracle write d - ROW_NUMBER() directly, whereas MySQL/portable SQL uses LAG + DATEDIFF > 1 (or DATE_SUB). Complete the LAG-gap island check on daily_orders (Jan 1–8) to confirm one unbroken 8-day streak!",
      "WITH lagged AS (\n  SELECT day, LAG(day) OVER (ORDER BY day) AS prev_day FROM daily_orders\n),\nflagged AS (\n  SELECT day, CASE WHEN prev_day IS NULL OR DATEDIFF(day, prev_day) > 1 THEN 1 ELSE 0 END AS is_gap\n  FROM lagged\n),\nislands AS (\n  SELECT day, SUM(is_gap) OVER (ORDER BY day ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS grp\n  FROM flagged\n)\nSELECT grp, MIN(day) AS streak_start, MAX(day) AS streak_end, COUNT(*) AS streak_days\nFROM islands\nGROUP BY grp\nORDER BY grp;",
      `grp | streak_start | streak_end | streak_days
----+--------------+------------+------------
  1 | 2025-01-01   | 2025-01-08 |           8`,
      ["Check whether daily_orders has any missing date between Jan 1 and Jan 8 (all 8 days are contiguous!)."],
      "WITH lagged AS (\n  SELECT day, LAG(day) OVER (ORDER BY day) AS prev_day FROM daily_orders\n),\nflagged AS (\n  SELECT day, CASE WHEN prev_day IS NULL OR DATEDIFF(day, prev_day) > 1 THEN 1 ELSE 0 END AS is_gap\n  FROM lagged\n),\nislands AS (\n  SELECT day, SUM(is_gap) OVER (ORDER BY day ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS grp\n  FROM flagged\n)\nSELECT grp, MIN(day) AS streak_start, MAX(day) AS streak_end, COUNT(*) AS streak_days\nFROM islands\nGROUP BY grp\nORDER BY grp;",
      "Daily_orders runs unbroken from Jan 1 to Jan 8 (1 island of 8 days); now let's run the same pattern across gapped ShopNova customer dates!",
    ),
    ex(
      "m13-l3-ex3",
      "complete",
      "Aggregate island lengths for Maya Lin (104)",
      "Complete the GROUP BY over Maya Lin's islands CTE to count consecutive buying days (`streak`) inside each gap-separated island.",
      "WITH uniq_days AS (SELECT DISTINCT customer_id, order_date AS d FROM orders WHERE customer_id = 104),\n     lagged AS (SELECT customer_id, d, LAG(d) OVER (PARTITION BY customer_id ORDER BY d) AS prev_d FROM uniq_days),\n     flagged AS (SELECT customer_id, d, CASE WHEN prev_d IS NULL OR DATEDIFF(d, prev_d) > 1 THEN 1 ELSE 0 END AS is_new FROM lagged),\n     islands AS (SELECT customer_id, d, SUM(is_new) OVER (PARTITION BY customer_id ORDER BY d ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS grp FROM flagged)\nSELECT grp, MIN(d) AS streak_start, MAX(d) AS streak_end, COUNT(*) AS streak\nFROM islands\nGROUP BY ___\nORDER BY grp;",
      `grp | streak_start | streak_end | streak
----+--------------+------------+-------
  1 | 2024-12-18   | 2024-12-18 |      1
  2 | 2025-01-10   | 2025-01-12 |      3
  3 | 2025-03-15   | 2025-03-15 |      1`,
      ["Group by grp cleanly to collapse each island to 1 summary row."],
      "WITH uniq_days AS (SELECT DISTINCT customer_id, order_date AS d FROM orders WHERE customer_id = 104),\n     lagged AS (SELECT customer_id, d, LAG(d) OVER (PARTITION BY customer_id ORDER BY d) AS prev_d FROM uniq_days),\n     flagged AS (SELECT customer_id, d, CASE WHEN prev_d IS NULL OR DATEDIFF(d, prev_d) > 1 THEN 1 ELSE 0 END AS is_new FROM lagged),\n     islands AS (SELECT customer_id, d, SUM(is_new) OVER (PARTITION BY customer_id ORDER BY d ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS grp FROM flagged)\nSELECT grp, MIN(d) AS streak_start, MAX(d) AS streak_end, COUNT(*) AS streak\nFROM islands\nGROUP BY grp\nORDER BY grp;",
      "Island #2 neatly isolates Maya Lin's 3-day consecutive buying run (2025-01-10..2025-01-12).",
    ),
    ex(
      "m13-l3-ex4",
      "build",
      "Longest streak per active buyer",
      "Extend the ShopNova streak query across ALL customers (`customer_id`) returning each buyer's `longest_streak` sorted descending.",
      "WITH uniq_days AS (SELECT DISTINCT customer_id, order_date AS d FROM orders),\n     lagged AS (SELECT customer_id, d, LAG(d) OVER (PARTITION BY customer_id ORDER BY d) AS prev_d FROM uniq_days),\n     flagged AS (SELECT customer_id, d, CASE WHEN prev_d IS NULL OR DATEDIFF(d, prev_d) > 1 THEN 1 ELSE 0 END AS is_new FROM lagged),\n     islands AS (SELECT customer_id, d, SUM(is_new) OVER (PARTITION BY customer_id ORDER BY d ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS grp FROM flagged),\n     streaks AS (SELECT customer_id, grp, COUNT(*) AS streak FROM islands GROUP BY customer_id, grp)\nSELECT customer_id, ___ AS longest_streak\nFROM streaks\nGROUP BY customer_id\nORDER BY longest_streak DESC, customer_id ASC;",
      `customer_id | longest_streak
------------+---------------
        104 |              3
        101 |              1
        102 |              1
        105 |              1
        108 |              1
        112 |              1
        115 |              1
        118 |              1`,
      ["Take MAX(streak) AS longest_streak per customer_id."],
      "WITH uniq_days AS (SELECT DISTINCT customer_id, order_date AS d FROM orders),\n     lagged AS (SELECT customer_id, d, LAG(d) OVER (PARTITION BY customer_id ORDER BY d) AS prev_d FROM uniq_days),\n     flagged AS (SELECT customer_id, d, CASE WHEN prev_d IS NULL OR DATEDIFF(d, prev_d) > 1 THEN 1 ELSE 0 END AS is_new FROM lagged),\n     islands AS (SELECT customer_id, d, SUM(is_new) OVER (PARTITION BY customer_id ORDER BY d ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS grp FROM flagged),\n     streaks AS (SELECT customer_id, grp, COUNT(*) AS streak FROM islands GROUP BY customer_id, grp)\nSELECT customer_id, MAX(streak) AS longest_streak\nFROM streaks\nGROUP BY customer_id\nORDER BY longest_streak DESC, customer_id ASC;",
      "Maya Lin leads cleanly with a 3-day buying streak while every other buyer's orders sit > 1 day apart.",
    ),
    ex(
      "m13-l3-ex5",
      "build",
      "Calendar spans combining daily_orders and daily_summary",
      "Stack `daily_orders` (Jan 1–8) and `daily_summary` (Jan 10–13) via UNION ALL, then run Gaps & Islands to inspect the two separate active calendar islands caused by the skipped Jan 9!",
      "WITH all_days AS (\n  SELECT day AS d FROM daily_orders\n  UNION\n  SELECT summary_date AS d FROM daily_summary WHERE total_orders > 0\n),\nlagged AS (SELECT d, LAG(d) OVER (ORDER BY d) AS prev_d FROM all_days),\nflagged AS (SELECT d, CASE WHEN prev_d IS NULL OR DATEDIFF(d, prev_d) > 1 THEN 1 ELSE 0 END AS is_gap FROM lagged),\nislands AS (SELECT d, SUM(is_gap) OVER (ORDER BY d ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS grp FROM flagged)\nSELECT grp, ___ AS span_start, ___ AS span_end, COUNT(*) AS active_days\nFROM islands\nGROUP BY grp\nORDER BY grp;",
      `grp | span_start | span_end   | active_days
----+------------+------------+------------
  1 | 2025-01-01 | 2025-01-08 |           8
  2 | 2025-01-10 | 2025-01-11 |           2
  3 | 2025-01-13 | 2025-01-13 |           1`,
      ["Group by grp using MIN(d) AS span_start and MAX(d) AS span_end."],
      "WITH all_days AS (\n  SELECT day AS d FROM daily_orders\n  UNION\n  SELECT summary_date AS d FROM daily_summary WHERE total_orders > 0\n),\nlagged AS (SELECT d, LAG(d) OVER (ORDER BY d) AS prev_d FROM all_days),\nflagged AS (SELECT d, CASE WHEN prev_d IS NULL OR DATEDIFF(d, prev_d) > 1 THEN 1 ELSE 0 END AS is_gap FROM lagged),\nislands AS (SELECT d, SUM(is_gap) OVER (ORDER BY d ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS grp FROM flagged)\nSELECT grp, MIN(d) AS span_start, MAX(d) AS span_end, COUNT(*) AS active_days\nFROM islands\nGROUP BY grp\nORDER BY grp;",
      "Gaps on Jan 9 (between tables) and Jan 12 (total_orders = 0) split the combined feed cleanly into three active spans.",
    ),
    ex(
      "m13-l3-ex6",
      "challenge",
      "Verify arithmetic d - ROW_NUMBER() algebra",
      "Check how integer positions `[1, 2, 3, 5]` assign anchor keys: why do consecutive integers `[1, 2, 3]` share anchor `0` while `[5]` jumps to anchor `1`?",
      "WITH nums AS (\n  SELECT 1 AS val UNION ALL SELECT 2 UNION ALL SELECT 3 UNION ALL SELECT 5\n)\nSELECT val,\n       ROW_NUMBER() OVER (ORDER BY val) AS rn,\n       ___ AS island_anchor\nFROM nums\nORDER BY val;",
      `val | rn | island_anchor
----+----+--------------
  1 |  1 |             0
  2 |  2 |             0
  3 |  3 |             0
  5 |  4 |             1`,
      ["Subtract ROW_NUMBER() OVER (ORDER BY val) from val."],
      "WITH nums AS (\n  SELECT 1 AS val UNION ALL SELECT 2 UNION ALL SELECT 3 UNION ALL SELECT 5\n)\nSELECT val,\n       ROW_NUMBER() OVER (ORDER BY val) AS rn,\n       val - ROW_NUMBER() OVER (ORDER BY val) AS island_anchor\nFROM nums\nORDER BY val;",
      "Every step of +1 increases both val and rn identically—so val - rn jumps ONLY when a gap appears in the sequence!",
    ),
  ],
  takeaways: [
    "Always deduplicate to unique (entity, date) pairs before grouping streaks.",
    "Both LAG-diff cumulative flags and DATE - ROW_NUMBER() isolate consecutive islands accurately.",
  ],
  references: [
    {
      title: "PostgreSQL Window Functions (ROW_NUMBER & LAG)",
      author: "PostgreSQL Global Development Group",
      url: "https://www.postgresql.org/docs/16/functions-window.html",
      note: "Core building blocks of Gaps and Islands queries.",
    },
    {
      title: "MySQL 8.0 DATE_SUB for Gaps & Islands",
      author: "Oracle Corporation",
      url: "https://dev.mysql.com/doc/refman/8.0/en/date-and-time-functions.html",
      note: "Subtracting integer offsets safely from DATE values in MySQL.",
    },
  ],
  next: {
    id: "m13-dedupe-and-running-balance",
    connection: "Put deduplication, signed arithmetic, and overdraft detection together in TrustBank financial ledgers.",
  },
});
