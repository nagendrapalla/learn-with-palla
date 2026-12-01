import { review, q, qScenario } from "./_kit.js";

export default review({
  id: "m02-review",
  module: 2,
  title: "Module 2 review: Cleaning Text, Dates, and Numbers",
  subtitle: "Recap, mini project, real-world case study, and 15-question quiz.",
  minutes: 20,
  introduction:
    "You have mastered CASE buckets, NULLIF + COALESCE cleanup, dialect string splitting, date truncation, and division guards. Test those habits on a clean monthly KPI query and 15 mixed scenarios.",
  objectives: [
    "Recall CASE short-circuiting, TRIM/LOWER cleansing, date truncation, and safe division rules",
    "Build a clean ShopNova monthly order audit query across PostgreSQL, MySQL, and Oracle",
    "Spot silent PostgreSQL integer-division and MySQL DATEDIFF argument bugs cleanly",
  ],
  ids: [
    "m02-case-coalesce-nullif",
    "m02-text-cleaning",
    "m02-dates-and-time",
    "m02-casting-and-rounding",
  ],
  notes: [
    "Put narrower CASE branches first, always provide ELSE, and pair COALESCE(NULLIF(col, 'NONE'), 'No code').",
    "Normalise messy states/statuses in BOTH SELECT and GROUP BY with LOWER/UPPER(TRIM(col)), and extract email domains per dialect.",
    "Truncate dates with DATE_TRUNC (PG), DATE_FORMAT '%Y-%m-01' (MySQL), or TRUNC(..., 'MM') (Oracle) after checking invalid dates.",
    "Multiply by 1.0 or CAST before dividing in integer-division engines and guard every denominator with NULLIF(denom, 0).",
  ],
  project: {
    short: "Clean monthly order health summary",
    block: {
      title: "Build a clean ShopNova monthly health report",
      goal: "Aggregate orders by month with normalised discount codes, corrupted-date flagging, and safe shipped share %.",
      requirements: [
        "Truncate order_date cleanly to the first of the month (DATE_TRUNC in PG, DATE_FORMAT in MySQL, TRUNC in Oracle)",
        "Count total orders and total valid shipments (where ship_date >= order_date)",
        "Compute valid_shipped_pct safely using 100.0 *, NULLIF(..., 0), and ROUND(..., 1)",
        "Count orders missing or carrying 'NONE' discount_code using COALESCE(NULLIF(discount_code, 'NONE'), 'No code')",
      ],
      steps: [
        "Pick your dialect's month truncation function for SELECT and GROUP BY.",
        "Filter or conditionally sum valid ship dates (`ship_date >= order_date`) so order 5012 does not distort average turnaround.",
        "Calculate safe shipped share percentage with NULLIF guarding total orders.",
      ],
      starter: {
        filename: "m02_monthly_clean.sql",
        code: `SELECT ___ AS order_month,
       COUNT(*) AS total_orders,
       SUM(CASE WHEN ship_date >= order_date THEN 1 ELSE 0 END) AS valid_shipped,
       ROUND(___, 1) AS valid_ship_pct
FROM orders
GROUP BY ___
ORDER BY order_month;`,
      },
      stretch: [
        "Exclude order 5012 (-2 days) when reporting average valid shipping days per month alongside the rate.",
        "Replace NULL/NONE discount counts inside the same query using CASE.",
      ],
      solution: {
        filename: "m02_monthly_clean.sql",
        code: `SELECT DATE_TRUNC('month', order_date) AS order_month,
       COUNT(*) AS total_orders,
       SUM(CASE WHEN ship_date >= order_date THEN 1 ELSE 0 END) AS valid_shipped,
       ROUND(100.0 * SUM(CASE WHEN ship_date >= order_date THEN 1 ELSE 0 END) / NULLIF(COUNT(*), 0), 1) AS valid_ship_pct
FROM orders
GROUP BY DATE_TRUNC('month', order_date)
ORDER BY order_month;`,
        output: `order_month | total_orders | valid_shipped | valid_ship_pct
------------+--------------+---------------+---------------
2024-12-01  |            3 |             3 |            100
2025-01-01  |            7 |             6 |           85.7
2025-02-01  |            4 |             3 |             75
2025-03-01  |            4 |             2 |             50`,
      },
      solutionNote:
        "Notice Feb 2025 hits 75.0% instead of 100% because order 5012 has ship_date earlier than order_date! Swap DATE_TRUNC for DATE_FORMAT(order_date, '%Y-%m-01') in MySQL or TRUNC(order_date, 'MM') in Oracle.",
    },
  },
  real: {
    lead: "Dirty placeholder strings and quiet integer-division truncation account for more flawed dashboards than syntax errors.",
    helpsTitle: "Why cleaning in SQL stops bad metrics early",
    helps: [
      { title: "Canonical state codes", text: "Wrapping UPPER(TRIM(state)) collapses ' ca ' and 'CA' cleanly without asking engineering to backfill legacy tables first." },
      { title: "Cross-engine ratios", text: "Putting 100.0 * in front of integer columns stops PostgreSQL/SQLite reports from printing 0% across an entire board deck." },
      { title: "Crash-proof pipelines", text: "One zero-traffic holiday in daily_summary aborts an entire scheduled refresh unless division uses NULLIF(total_orders, 0)." },
    ],
    title: "When 0.98 conversion silently rendered as 0",
    text: [
      "An analytics team migrated weekly conversion dashboards from MySQL to PostgreSQL. MySQL evaluated `converted_users / total_users` as decimal `0.1840`, while PostgreSQL evaluated the exact same SQL as integer division -> `0`.",
      "Every conversion chart flattened to zero until someone spotted the missing `1.0 *` / `::numeric` promotion before the `/` operator.",
    ],
    takeaway: "Never trust integer / integer division without multiplying by 1.0 or casting BEFORE dividing.",
    tryIt: [
      "Run SELECT 3 / 4 vs SELECT 1.0 * 3 / 4 in your terminal.",
      "Compare COUNT(*) across raw orders.status vs LOWER(TRIM(status)) on order 5008.",
    ],
  },
  quiz: [
    q("concept", "What does NULLIF('NONE', 'NONE') return?", ["'NONE'", "'' (empty string)", "NULL", "0"], 2, "NULLIF(a, b) returns NULL whenever a = b, cleanly neutralising sentinel strings."),
    q("concept", "What does COALESCE(NULL, NULL, 'direct', 'email') return?", ["NULL", "'direct'", "'email'", "An error"], 1, "COALESCE walks arguments left to right and returns the very first non-NULL expression."),
    q("concept", "In MySQL, what does DATEDIFF('2025-01-10', '2025-01-01') return?", ["-9", "9", "10", "'9 days'"], 1, "MySQL DATEDIFF computes arg1 - arg2 (end date minus start date)."),
    q("concept", "In PostgreSQL, what does SELECT 3 / 4 return?", ["0.75", "1", "0", "Error"], 2, "Both operands are integers, so PostgreSQL performs integer division dropping any fractional part."),
    q("concept", "Which PostgreSQL function extracts 'gmail.com' from 'ava@gmail.com'?", ["SUBSTRING_INDEX(email, '@', -1)", "SPLIT_PART(email, '@', 2)", "INSTR(email, '@')", "LEFT(email, '@')"], 1, "PostgreSQL uses SPLIT_PART(str, delim, field_index) (1-based)."),
    q("concept", "Which MySQL expression returns everything after the final '@' in email?", ["SPLIT_PART(email, '@', 2)", "SUBSTRING_INDEX(email, '@', -1)", "SUBSTR_SPLIT(email, '@')", "INSTR_TAIL(email, '@')"], 1, "Negative count (-1) tells SUBSTRING_INDEX to slice everything right of the final delimiter."),
    q("concept", "How do you truncate a date col to month start in Oracle 19c/23ai?", ["DATE_TRUNC('month', col)", "TRUNC(col, 'MM')", "MONTH_START(col)", "DATE_FORMAT(col, '%Y-%m-01')"], 1, "Oracle uses TRUNC(date_col, 'MM') for first-of-month truncation."),
    qScenario("Priya Nair's state is ' ca ' while Maya Lin's is 'CA'. You write SELECT UPPER(TRIM(state)) AS st, COUNT(*) FROM customers GROUP BY state.", "What happens in PostgreSQL and Oracle?", ["Both combine into CA = 2", "'CA' and ' ca ' still produce two separate rows labelled CA", "TRIM strips interior spaces", "The query fails to compile"], 1, "GROUP BY runs on raw state BEFORE SELECT applies UPPER(TRIM(state)); wrap UPPER(TRIM(state)) in GROUP BY too!"),
    qScenario("ShopNova daily_summary records total_orders = 0 on 2025-01-12. A script runs shipped_orders / total_orders.", "Which wrapper returns NULL safely on 2025-01-12 without aborting the batch?", ["COALESCE(total_orders, 0)", "NULLIF(total_orders, 0)", "CASE WHEN NULLIF(total_orders, 1)", "ABS(total_orders)"], 1, "NULLIF(0, 0) turns zero denominator into NULL, making division return NULL safely."),
    qScenario("A metric dashboard shows order_date - ship_date = -2 days on order 5012.", "How should you prevent corrupted logistics logs from dragging down SLA averages?", ["Use ABS(ship_date - order_date)", "Filter WHERE ship_date >= order_date before averaging", "Set NULLIF(ship_date, order_date)", "Use COALESCE(ship_date, '2099-01-01')"], 1, "ABS() turns a bug into +2 days falsely! Filtering or excluding ship_date < order_date keeps SLA metrics truthful."),
    qScenario("An engineer writes CASE WHEN order_total >= 100 THEN 'Medium' WHEN order_total >= 500 THEN 'Large' ELSE 'Small' END.", "What tier does a $1,299 laptop mistakenly receive?", ["Large", "Medium", "Small", "NULL"], 1, "CASE short-circuits on the FIRST true branch: 1299 >= 100 matches 'Medium' before reaching >= 500."),
    qScenario("You group orders by EXTRACT(MONTH FROM order_date) across two years (2024 and 2025).", "What dangerous bug occurs?", ["Month 12 sums December 2024 and December 2025 into a single row!", "Oracle rejects EXTRACT", "NULL months crash SUM", "Orders are deduplicated"], 0, "Calendar month integers 1..12 strip the year—always use month truncation ('YYYY-MM-01')."),
    q("advanced", "Why does ROUND(shipped / NULLIF(total, 0), 2) still yield 0.00 in PostgreSQL when shipped < total?", ["ROUND truncates integers", "NULLIF casts numerator to TEXT", "Integer / integer division finishes FIRST inside ROUND (= 0), leaving nothing fractional left to round", "Because decimals require FLOAT"], 2, "Promote numerator FIRST (`1.0 * shipped`) before `/` executes."),
    q("advanced", "In Oracle, how does standard COALESCE(a, b) improve upon legacy NVL(a, b)?", ["NVL throws error on numbers", "COALESCE accepts 2+ args and short-circuits; NVL eagerly evaluates b even when a IS NOT NULL", "NVL is ANSI standard", "COALESCE casts string to NUMBER automatically"], 1, "Beyond portability, Oracle's NVL always evaluates its second expression—dangerous if b is a subquery or divide operation!"),
    q("advanced", "In PostgreSQL & Oracle, what problem hits WHERE TRIM(status) = 'delivered' on a 20M-row table indexed only on (status)?", ["TRIM swaps spaces for NULLs", "Wrapping an indexed column in TRIM() disables plain B-tree index seeks cleanly (non-sargable)", "It duplicates rows", "It ignores lowercase"], 1, "Functions on indexed WHERE columns prevent plain B-tree seeks unless cleaned at ingestion or backed by an expression index."),
  ],
  takeaways: [
    "Always clean strings identically in SELECT, WHERE, and GROUP BY.",
    "Standard safe ratio recipe: COALESCE(ROUND(100.0 * num / NULLIF(denom, 0), 1), 0).",
  ],
  next: {
    id: "m03-count-sum-avg",
    connection: "Move into Module 3 to master COUNT(*), COUNT(col), GROUP BY, HAVING, conditional pivots, and ROLLUP.",
  },
});
