import { lesson, part, p, sql, sqlTabs, table, under, warn, h3, ex } from "./_kit.js";

export default lesson({
  id: "m02-casting-and-rounding",
  number: 8,
  module: 2,
  title: "Casting, rounding, and safe division",
  subtitle: "Preventing PostgreSQL integer truncation, casting types explicitly, and guarding against divide-by-zero.",
  minutes: 15,
  introduction:
    "In PostgreSQL and SQLite, 3 / 4 silently evaluates to 0 because dividing two integers performs floor integer division! Meanwhile, MySQL and Oracle produce 0.75—leading to painful cross-engine KPI bugs if you forget explicit numeric casting.",
  objectives: [
    "Spot and prevent silent integer division truncation in PostgreSQL",
    "Cast numbers explicitly with standard CAST(x AS NUMERIC(10, 2)) or DECIMAL",
    "Combine 100.0 * num / NULLIF(denom, 0), ROUND, and COALESCE for dashboard-ready ratios",
  ],
  parts: [
    part("int-division", "Integer division & CAST", "1. Why 3 / 4 returns 0 in PostgreSQL", [
      p(
        "Whenever both numerator and denominator are INTEGER columns (like shipped_orders and total_orders in daily_summary), PostgreSQL drops the decimal part unless one side is decimal/numeric:",
      ),
      table(
        ["SELECT 3 / 4", "Explicit decimal cast"],
        ["PostgreSQL", "0 (integer truncation!)", "CAST(x AS NUMERIC(10, 2)) or x::numeric"],
        ["MySQL 8.0+", "0.7500", "CAST(x AS DECIMAL(10, 2))"],
        ["Oracle 19c/23ai", "0.75 (all NUMBER)", "CAST(x AS NUMBER(10, 2))"],
      ),
      sqlTabs(
        sql(
          `SELECT summary_date,
       ROUND(100.0 * shipped_orders / NULLIF(total_orders, 0), 1) AS ship_rate_pct
FROM daily_summary
ORDER BY summary_date;`,
          {
            output: `summary_date | ship_rate_pct
-------------+--------------
2025-01-10   |            90
2025-01-11   |            80
2025-01-12   | NULL         
2025-01-13   |            90`,
          },
        ),
        sql(
          `SELECT summary_date,
       ROUND(100.0 * shipped_orders / NULLIF(total_orders, 0), 1) AS ship_rate_pct
FROM daily_summary
ORDER BY summary_date;`,
        ),
        sql(
          `SELECT summary_date,
       ROUND(100.0 * shipped_orders / NULLIF(total_orders, 0), 1) AS ship_rate_pct
FROM daily_summary
ORDER BY summary_date;`,
        ),
      ),
      under("Multiplying by 100.0 first vs dividing first", [
        p(
          "In integer-division engines (PostgreSQL, SQLite, SQL Server), ROUND(shipped_orders / NULLIF(total_orders, 0), 2) still produces 0.00 because shipped_orders / total_orders evaluates as integers BEFORE multiplying or rounding! Multiplying by 100.0 (or 1.0) BEFORE the slash promotes the division to decimal arithmetic immediately.",
        ),
      ]),
    ]),
  ],
  mistakes: [
    h3("Common mistakes at this stage"),
    warn(
      "Putting 1.0 * at the end: (a / b) * 100.0",
      "PostgreSQL computes (a / b) = 0 first, then 0 * 100.0 = 0.0! Always put 100.0 * or CAST(a AS NUMERIC) in the numerator BEFORE division.",
    ),
    warn(
      "PostgreSQL :: shorthand in portable scripts",
      "Syntax like col::numeric works in PostgreSQL only—use ANSI CAST(col AS DECIMAL(10, 2)) or multiply by 1.0 when queries must run across MySQL and Oracle too.",
    ),
    warn(
      "Forgetting COALESCE around dashboard percentages",
      "NULLIF(denom, 0) turns zero-denominator rows into NULL. Wrap in COALESCE(..., 0) only when business stakeholders genuinely want 0% rather than N/A.",
    ),
  ],
  exercises: [
    ex(
      "m02-l4-ex1",
      "predict",
      "Integer vs decimal division",
      "In PostgreSQL (and SQLite), what does SELECT 3 / 4 AS wrong_pct, 1.0 * 3 / 4 AS right_pct return?",
      "SELECT 3 / 4 AS wrong_pct, 1.0 * 3 / 4 AS right_pct;",
      `wrong_pct | right_pct
----------+----------
        0 |      0.75`,
      ["3 / 4 truncates toward zero, while 1.0 * 3 promotes the numerator to decimal before dividing."],
      "SELECT 3 / 4 AS wrong_pct, 1.0 * 3 / 4 AS right_pct;",
      "Plain integer / integer loses the fractional part in PostgreSQL; multiplying by 1.0 first preserves 0.75.",
    ),
    ex(
      "m02-l4-ex2",
      "fix",
      "Fix zero-division crash",
      "On 2025-01-12, daily_summary has total_orders = 0. Fix this query using NULLIF so it does not divide by zero.",
      "SELECT summary_date,\n       1.0 * shipped_orders / total_orders AS ship_ratio\nFROM daily_summary\nORDER BY summary_date;",
      `summary_date | ship_ratio
-------------+-----------
2025-01-10   |        0.9
2025-01-11   |        0.8
2025-01-12   | NULL      
2025-01-13   |        0.9`,
      ["Replace total_orders in the denominator with NULLIF(total_orders, 0)."],
      "SELECT summary_date,\n       1.0 * shipped_orders / NULLIF(total_orders, 0) AS ship_ratio\nFROM daily_summary\nORDER BY summary_date;",
      "NULLIF turns 0 into NULL cleanly, preventing runtime divide-by-zero crashes.",
    ),
    ex(
      "m02-l4-ex3",
      "complete",
      "Round average revenue per order",
      "Complete the query on daily_orders to compute average revenue per order (revenue / daily_orders), rounded to 2 decimal places.",
      "SELECT day,\n       ___(1.0 * revenue / NULLIF(daily_orders, 0), 2) AS avg_rev_per_order\nFROM daily_orders\nORDER BY day;",
      `day        | avg_rev_per_order
-----------+------------------
2025-01-01 |               120
2025-01-02 |               120
2025-01-03 |               120
2025-01-04 |               120
2025-01-05 |               120
2025-01-06 |               120
2025-01-07 |               120
2025-01-08 |               120`,
      ["Use ROUND(..., 2)."],
      "SELECT day,\n       ROUND(1.0 * revenue / NULLIF(daily_orders, 0), 2) AS avg_rev_per_order\nFROM daily_orders\nORDER BY day;",
      "ROUND(expr, 2) standardises precision across dashboards and reports.",
    ),
    ex(
      "m02-l4-ex4",
      "build",
      "Cast to NUMERIC/DECIMAL",
      "Cast daily_orders total count in daily_summary as NUMERIC(10, 2) using standard ANSI CAST.",
      "SELECT summary_date, ___ AS total_dec\nFROM daily_summary\nORDER BY summary_date;",
      `summary_date | total_dec
-------------+----------
2025-01-10   |        40
2025-01-11   |        25
2025-01-12   |         0
2025-01-13   |        30`,
      ["Write CAST(total_orders AS NUMERIC(10, 2))."],
      "SELECT summary_date,\n       CAST(total_orders AS NUMERIC(10, 2)) AS total_dec\nFROM daily_summary\nORDER BY summary_date;",
      "CAST(col AS NUMERIC(10, 2)) guarantees decimal precision before downstream division.",
    ),
    ex(
      "m02-l4-ex5",
      "build",
      "Safe signup-to-subscription rate",
      "On web_sessions, compute the percentage of sessions that subscribed (100.0 * SUM(subscribed) / NULLIF(COUNT(*), 0)) rounded to 1 decimal, grouped by channel.",
      "SELECT channel,\n       ___ AS sub_pct\nFROM web_sessions\nGROUP BY channel\nORDER BY sub_pct DESC;",
      `channel     | sub_pct
------------+--------
referral    |     100
organic     |    33.3
paid_search |      25
social      |       0`,
      ["Put 100.0 * SUM(subscribed) before / NULLIF(COUNT(*), 0).", "Wrap with ROUND(..., 1)."],
      "SELECT channel,\n       ROUND(100.0 * SUM(subscribed) / NULLIF(COUNT(*), 0), 1) AS sub_pct\nFROM web_sessions\nGROUP BY channel\nORDER BY sub_pct DESC;",
      "Combining 100.0 *, NULLIF, and ROUND produces clean percentage KPIs without zero-division risk.",
    ),
    ex(
      "m02-l4-ex6",
      "challenge",
      "Default 0 on NULL rate",
      "Compute daily_summary ship percentage rounded to 1 decimal, wrapping the safe division in COALESCE(..., 0) so 2025-01-12 displays 0 instead of NULL.",
      "SELECT summary_date,\n       ___(ROUND(100.0 * shipped_orders / NULLIF(total_orders, 0), 1), 0) AS ship_pct\nFROM daily_summary\nORDER BY summary_date;",
      `summary_date | ship_pct
-------------+---------
2025-01-10   |       90
2025-01-11   |       80
2025-01-12   |        0
2025-01-13   |       90`,
      ["Wrap the ROUND(...) expression inside COALESCE(..., 0)."],
      "SELECT summary_date,\n       COALESCE(ROUND(100.0 * shipped_orders / NULLIF(total_orders, 0), 1), 0) AS ship_pct\nFROM daily_summary\nORDER BY summary_date;",
      "NULLIF safely returns NULL on total_orders = 0, and COALESCE cleanly formats that NULL as 0 when reporting.",
    ),
  ],
  takeaways: [
    "Always multiply by 1.0 or CAST to NUMERIC before dividing integers in PostgreSQL.",
    "Standard formula for safe percentage: COALESCE(ROUND(100.0 * num / NULLIF(denom, 0), 1), 0).",
  ],
  references: [
    {
      title: "PostgreSQL Numeric Types and CAST",
      author: "PostgreSQL Global Development Group",
      url: "https://www.postgresql.org/docs/16/datatype-numeric.html",
      note: "Exact NUMERIC arithmetic vs floating point and integer division.",
    },
    {
      title: "MySQL 8.0 Cast Functions and Operators",
      author: "Oracle Corporation",
      url: "https://dev.mysql.com/doc/refman/8.0/en/cast-functions.html",
      note: "CAST(... AS DECIMAL) syntax in MySQL.",
    },
  ],
  next: {
    id: "m02-review",
    connection: "Review all of Module 2 with a ShopNova cleaning mini project, real case study, and 15-question quiz.",
  },
});
