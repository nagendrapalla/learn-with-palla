import { review, p, ul, sqlTabs, q } from "./_kit.js";

export default review({
  id: "m03-review",
  module: 3,
  title: "Module 3 review",
  subtitle: "Recap, mini project, and 15-question quiz.",
  minutes: 15,
  introduction: "You can now compute headline KPIs, group and filter with GROUP BY and HAVING, pivot metrics with FILTER/CASE, and add subtotals with ROLLUP.",
  objectives: [
    "Review aggregates, GROUP BY, HAVING, conditional aggregation, and ROLLUP",
    "Complete the Weekly KPI Table mini project across all 3 dialects",
    "Pass the 15-question Module 3 quiz",
  ],
  sections: [
    {
      id: "recap",
      short: "Recap",
      title: "1. What you covered",
      blocks: [
        ul([
          "COUNT(*), COUNT(col), COUNT(DISTINCT col), SUM, AVG, MIN, MAX",
          "WHERE (row filter) vs HAVING (group filter)",
          "FILTER (WHERE ...) in PostgreSQL vs SUM(CASE WHEN ... THEN val ELSE 0 END) in MySQL/Oracle",
          "ROLLUP(a, b) in PostgreSQL/Oracle vs WITH ROLLUP in MySQL",
        ]),
      ],
    },
    {
      id: "mini-project",
      short: "Mini project",
      title: "2. Mini project: Weekly KPI table",
      blocks: [
        p("Compute weekly orders, revenue, and AOV (rounded to 2 decimals):"),
        sqlTabs(
          { type: "code", lang: "sql", code: "SELECT DATE_TRUNC('week', order_date)::date AS week,\n       COUNT(*) AS orders,\n       SUM(order_total) AS revenue,\n       ROUND(SUM(order_total) / NULLIF(COUNT(*), 0), 2) AS aov\nFROM orders\nGROUP BY 1\nORDER BY 1;" },
          { type: "code", lang: "sql", code: "SELECT DATE_SUB(order_date, INTERVAL WEEKDAY(order_date) DAY) AS week,\n       COUNT(*) AS orders,\n       SUM(order_total) AS revenue,\n       ROUND(SUM(order_total) / NULLIF(COUNT(*), 0), 2) AS aov\nFROM orders\nGROUP BY 1\nORDER BY 1;" },
          { type: "code", lang: "sql", code: "SELECT TRUNC(order_date, 'IW') AS week,\n       COUNT(*) AS orders,\n       SUM(order_total) AS revenue,\n       ROUND(SUM(order_total) / NULLIF(COUNT(*), 0), 2) AS aov\nFROM orders\nGROUP BY TRUNC(order_date, 'IW')\nORDER BY 1;" },
        ),
      ],
    },
  ],
  quiz: [
    q("Which function counts all rows including NULLs?", ["COUNT(col)", "COUNT(*)", "COUNT(DISTINCT col)", "SUM(1)"], 1, "COUNT(*) counts every row regardless of NULLs."),
    q("Which clause filters groups after GROUP BY?", ["WHERE", "HAVING", "ORDER BY", "LIMIT"], 1, "HAVING filters aggregated groups."),
    q("Does AVG(col) include NULL values in the denominator?", ["Yes", "No", "Only in MySQL", "Only in Oracle"], 1, "AVG ignores NULLs."),
    q("Which syntax is PostgreSQL-only for conditional aggregation?", ["CASE WHEN", "FILTER (WHERE ...)", "SUM(...)", "GROUP BY"], 1, "FILTER (WHERE ...) is PostgreSQL/standard SQL, not supported in MySQL/Oracle."),
    q("How do you write conditional COUNT safely with CASE?", ["COUNT(CASE WHEN ... THEN 1 ELSE 0 END)", "SUM(CASE WHEN ... THEN 1 ELSE 0 END)", "AVG(CASE ...)", "MIN(CASE ...)"], 1, "SUM(CASE WHEN ... THEN 1 ELSE 0 END) avoids counting 0s."),
    q("Which MySQL syntax adds subtotals and a grand total?", ["ROLLUP(a, b)", "GROUP BY a, b WITH ROLLUP", "SUBTOTAL(a, b)", "CUBE(a, b)"], 1, "MySQL uses WITH ROLLUP."),
    q("What does COUNT(DISTINCT customer_id) return?", ["Total rows", "Non-NULL rows", "Unique non-NULL customer_ids", "NULL count"], 2, "COUNT(DISTINCT ...) counts unique non-NULL values."),
    q("Why does WHERE COUNT(*) > 5 fail?", ["COUNT(*) is invalid", "WHERE runs before GROUP BY", "5 is too small", "Missing ORDER BY"], 1, "Aggregates are not computed yet when WHERE runs."),
    q("In GROUP BY a, b, what must appear in GROUP BY?", ["All columns in the table", "All non-aggregated columns in SELECT", "Only a", "Only b"], 1, "Every non-aggregated SELECT column must be in GROUP BY."),
    q("How many grouping sets does ROLLUP(a, b) produce?", ["2", "3", "4", "1"], 1, "(a, b), (a), and () = 3 levels."),
    q("In Oracle, how do you truncate a date to ISO week?", ["DATE_TRUNC('week', d)", "TRUNC(d, 'IW')", "WEEK(d)", "DATE_FORMAT(d, '%W')"], 1, "Oracle uses TRUNC(d, 'IW') for ISO week."),
    q("What placeholder does ROLLUP put in rolled-up columns?", ["'ALL'", "0", "NULL", "''"], 2, "ROLLUP uses NULL for rolled-up dimensions."),
    q("Can you reference a SELECT alias in HAVING in PostgreSQL/Oracle?", ["Yes", "No", "Only for COUNT", "Only in Oracle"], 1, "HAVING is evaluated before SELECT."),
    q("What does SUM(order_total) return if all values are NULL?", ["0", "NULL", "Error", "-1"], 1, "SUM returns NULL when there are no non-NULL inputs."),
    q("Which function turns NULL into 0 before AVG?", ["NULLIF(col, 0)", "COALESCE(col, 0)", "TRIM(col)", "CAST(col AS INT)"], 1, "COALESCE(col, 0) replaces NULL with 0."),
  ],
  takeaways: [
    "You are ready for Module 3 interview questions and Module 4 (Joining Tables).",
  ],
  next: { id: "m03-interview", label: "Module 3 interview questions", connection: "Review common SQL interview questions for Module 3." },
});
