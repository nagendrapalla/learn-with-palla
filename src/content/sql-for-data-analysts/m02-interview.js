import { interview, qa } from "./_kit.js";

export default interview({
  id: "m02-interview",
  module: 16,
  topicModule: 2,
  title: "Interview questions: Cleaning Text, Dates, and Numbers",
  about: "CASE logic, NULLIF/COALESCE hygiene, string parsing, date math, and zero division",
  introduction:
    "Data cleaning takes center stage in technical screens because sloppy string spaces, swapped DATEDIFF arguments, and PostgreSQL integer truncation break production KPIs quietly.",
  basic: [
    qa(
      "basic",
      "How do you prevent division-by-zero errors cleanly in SQL?",
      [
        "Wrap the denominator inside `NULLIF(denom, 0)`. Whenever `denom` equals 0, `NULLIF(0, 0)` evaluates to NULL—and dividing by NULL returns NULL safely instead of crashing.",
        "Wrap the outer division in `COALESCE(..., 0)` only when stakeholders want zero rather than N/A on zero-volume periods.",
      ],
      "SELECT summary_date,\n       ROUND(100.0 * shipped_orders / NULLIF(total_orders, 0), 1) AS ship_pct\nFROM daily_summary\nORDER BY summary_date;",
    ),
    qa(
      "basic",
      "How do you collapse BOTH NULL and sentinel text like `'NONE'` into `'No code'` cleanly?",
      [
        "Nest NULLIF inside COALESCE: `COALESCE(NULLIF(discount_code, 'NONE'), 'No code')`. NULLIF converts `'NONE'` into NULL first, then COALESCE replaces all NULLs in a single expression.",
      ],
      "SELECT order_id,\n       COALESCE(NULLIF(discount_code, 'NONE'), 'No code') AS clean_code\nFROM orders\nWHERE order_id <= 5005\nORDER BY order_id;",
    ),
    qa(
      "basic",
      "Does `TRIM('  shipped order  ')` strip spaces inside the middle of the string?",
      [
        "No. TRIM only strips characters at the leading and trailing edges, leaving internal whitespace intact. Use `REPLACE(col, ' ', '')` only when internal spaces must also go.",
      ],
    ),
    qa(
      "basic",
      "What happens when you omit `ELSE` inside a `CASE` expression and no `WHEN` branch matches?",
      [
        "CASE returns NULL silently by default. Always write an explicit `ELSE` bucket unless NULL is deliberately wanted (such as conditional `COUNT(CASE ... END)`).",
      ],
    ),
    qa(
      "basic",
      "What does `CASE WHEN x >= 100 THEN 'Med' WHEN x >= 500 THEN 'Large' END` return when `x = 1299`?",
      [
        "'Med'. SQL evaluates `WHEN` branches strictly top-to-bottom and short-circuits on the very first TRUE match—always order overlapping bounds tightest/smallest first or narrow upper limits.",
      ],
    ),
  ],
  intermediate: [
    qa(
      "intermediate",
      "How do you extract the lowercase domain from an email across PostgreSQL, MySQL, and Oracle?",
      [
        "PostgreSQL uses `LOWER(SPLIT_PART(email, '@', 2))`, MySQL uses `LOWER(SUBSTRING_INDEX(email, '@', -1))`, and Oracle uses `LOWER(SUBSTR(email, INSTR(email, '@') + 1))`.",
      ],
      "SELECT customer_id,\n       LOWER(SUBSTR(email, INSTR(email, '@') + 1)) AS domain\nFROM customers\nORDER BY customer_id\nLIMIT 4;",
    ),
    qa(
      "intermediate",
      "How do PostgreSQL, MySQL, and Oracle truncate dates to the first of the month?",
      [
        "PostgreSQL uses `DATE_TRUNC('month', d)::date`, MySQL formats `DATE_FORMAT(d, '%Y-%m-01')`, and Oracle uses `TRUNC(d, 'MM')`. Unlike `EXTRACT(MONTH FROM d)`, these keep the year intact so December 2024 stays separate from December 2025.",
      ],
    ),
    qa(
      "intermediate",
      "Why does `SELECT 3 / 4` return `0` in PostgreSQL while returning `0.75` in MySQL and Oracle?",
      [
        "PostgreSQL performs truncating integer division whenever both operands are integers, discarding `.75`. Always promote at least one operand FIRST (`100.0 * num / NULLIF(denom, 0)` or `CAST(num AS NUMERIC) / denom`) BEFORE `/` executes.",
      ],
      "SELECT 3 / 4 AS int_div, ROUND(1.0 * 3 / 4, 2) AS decimal_div;",
    ),
    qa(
      "intermediate",
      "Why did grouping `SELECT UPPER(TRIM(state)), COUNT(*) FROM customers GROUP BY state` still produce duplicate CA rows?",
      [
        "GROUP BY executes BEFORE SELECT in SQL logic! Unless `UPPER(TRIM(state))` also wraps the key inside `GROUP BY` (or inside an upstream CTE), `'CA'` and `' ca '` cluster into separate groups in PostgreSQL and Oracle.",
      ],
    ),
  ],
  advanced: [
    qa(
      "advanced",
      "How does MySQL's argument ordering between `DATEDIFF` and `TIMESTAMPDIFF` trip analysts up?",
      [
        "MySQL `DATEDIFF(end_date, start_date)` puts the LATER date first (returning `end - start` days), whereas `TIMESTAMPDIFF(unit, start_date, end_date)` puts the EARLIER date first (`end - start` in minutes/months)! Swapping either silently negates differences.",
      ],
    ),
    qa(
      "advanced",
      "Why is `COALESCE(a, b)` safer than Oracle's legacy `NVL(a, b)` even in an Oracle codebase?",
      [
        "Beyond ANSI cross-engine portability and accepting 2+ arguments cleanly, COALESCE short-circuits when `a` is non-NULL—whereas `NVL(a, expensive_or_div0_expr)` eagerly evaluates `b` every time!",
      ],
    ),
    qa(
      "advanced",
      "Why can `WHERE ship_date >= order_date` miss corrupted negative SLA bugs if you blindly filter `ABS(ship_date - order_date)` instead?",
      [
        "Wrapping negative shipping timestamps (like ShopNova order 5012 shipped two days before it was ordered) in `ABS()` converts bad timestamps into `+2` days, silently poisoning SLA metrics! Audit and quarantine `ship_date < order_date` explicitly first.",
      ],
    ),
  ],
  takeaways: [
    "Always pair `1.0 *` BEFORE division with `NULLIF(denom, 0)` cleanly.",
    "Remember dialect syntax for string splits (`SPLIT_PART`, `SUBSTRING_INDEX`, `SUBSTR+INSTR`) and month truncation.",
  ],
  references: [
    { title: "PostgreSQL Conditional & Type Casting Docs", author: "PostgreSQL Global Development Group", url: "https://www.postgresql.org/docs/16/functions-conditional.html", note: "CASE, COALESCE, NULLIF, and numeric arithmetic." },
    { title: "Oracle SQL Language Reference (TRUNC/NVL)", author: "Oracle Corporation", url: "https://docs.oracle.com/en/database/oracle/oracle-database/23/sqlrf/", note: "Date truncation and COALESCE short-circuit rules." },
  ],
  next: {
    id: "m03-interview",
    connection: "Move on to Module 3 interview questions covering aggregates, HAVING, conditional pivots, and ROLLUP.",
  },
});
