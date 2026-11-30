import { review, p, ul, sqlTabs, q } from "./_kit.js";

export default review({
  id: "m02-review",
  module: 2,
  title: "Module 2 review",
  subtitle: "Recap, mini project, and 15-question quiz.",
  minutes: 15,
  introduction: "You can now clean messy strings, normalise NULLs and sentinel values, bucket dates, and perform safe division across PostgreSQL, MySQL, and Oracle.",
  objectives: [
    "Review CASE, COALESCE, NULLIF, text cleaning, dates, and safe division",
    "Complete the Monthly Clean Order Summary mini project",
    "Pass the 15-question Module 2 quiz",
  ],
  sections: [
    {
      id: "recap",
      short: "Recap",
      title: "1. What you covered",
      blocks: [
        ul([
          "CASE ... WHEN ... ELSE ... END for segmentation",
          "COALESCE(NULLIF(col, 'NONE'), 'Fallback') for sentinel values",
          "LOWER(TRIM(col)) and dialect string splitting (SPLIT_PART / SUBSTRING_INDEX / SUBSTR+INSTR)",
          "DATE_TRUNC / DATE_FORMAT / TRUNC(d, 'MM') and NULLIF(denom, 0) for safe division",
        ]),
      ],
    },
    {
      id: "mini-project",
      short: "Mini project",
      title: "2. Mini project: Monthly clean status summary",
      blocks: [
        p("Group orders by month and cleaned status (lowercase, trimmed):"),
        sqlTabs(
          { type: "code", lang: "sql", code: "SELECT DATE_TRUNC('month', order_date)::date AS month,\n       LOWER(TRIM(status)) AS status_clean,\n       COUNT(*) AS orders\nFROM orders\nGROUP BY 1, 2\nORDER BY 1, 2;" },
          { type: "code", lang: "sql", code: "SELECT DATE_FORMAT(order_date, '%Y-%m-01') AS month,\n       LOWER(TRIM(status)) AS status_clean,\n       COUNT(*) AS orders\nFROM orders\nGROUP BY 1, 2\nORDER BY 1, 2;" },
          { type: "code", lang: "sql", code: "SELECT TRUNC(order_date, 'MM') AS month,\n       LOWER(TRIM(status)) AS status_clean,\n       COUNT(*) AS orders\nFROM orders\nGROUP BY TRUNC(order_date, 'MM'), LOWER(TRIM(status))\nORDER BY 1, 2;" },
        ),
      ],
    },
  ],
  quiz: [
    q("What does NULLIF(a, b) return when a equals b?", ["a", "b", "NULL", "0"], 2, "NULLIF returns NULL when both arguments are equal."),
    q("What does COALESCE(NULL, 'direct', 'email') return?", ["NULL", "'direct'", "'email'", "Error"], 1, "COALESCE returns the first non-NULL argument."),
    q("Which function removes leading and trailing spaces?", ["STRIP", "TRIM", "CLEAN", "CUT"], 1, "TRIM removes leading and trailing whitespace."),
    q("Which function splits a string by delimiter in PostgreSQL?", ["SPLIT_PART", "SUBSTRING_INDEX", "STR_SPLIT", "EXPLODE"], 0, "PostgreSQL uses SPLIT_PART(str, delim, pos)."),
    q("Which function splits a string by delimiter in MySQL?", ["SPLIT_PART", "SUBSTRING_INDEX", "INSTR", "REGEXP_SPLIT"], 1, "MySQL uses SUBSTRING_INDEX(str, delim, count)."),
    q("How do you truncate a date to month in Oracle?", ["DATE_TRUNC('month', d)", "TRUNC(d, 'MM')", "DATE_FORMAT(d, '%Y-%m')", "MONTH(d)"], 1, "Oracle uses TRUNC(d, 'MM')."),
    q("How do you calculate days between two dates in MySQL?", ["d1 - d2", "DATEDIFF(d1, d2)", "DAYS_BETWEEN(d1, d2)", "AGE(d1, d2)"], 1, "MySQL uses DATEDIFF(end_date, start_date)."),
    q("What does 5 / 2 return in PostgreSQL?", ["2.5", "2", "3", "Error"], 1, "Integer division in PostgreSQL truncates to 2."),
    q("How do you prevent division by zero in SQL?", ["IFERROR(a/b, 0)", "a / NULLIF(b, 0)", "a / COALESCE(b, 0)", "SAFE_DIV(a, b)"], 1, "NULLIF(b, 0) turns 0 into NULL so division returns NULL."),
    q("What happens if a CASE expression has no ELSE and no WHEN matches?", ["Throws an error", "Returns 0", "Returns NULL", "Returns empty string"], 2, "Unmatched CASE expressions without ELSE return NULL."),
    q("Which expression normalises ' Shipped ' and 'shipped'?", ["TRIM(status)", "LOWER(TRIM(status))", "UPPER(status)", "INITCAP(status)"], 1, "LOWER(TRIM(status)) handles both spaces and casing."),
    q("In Oracle, which functions extract the domain after '@'?", ["SPLIT_PART", "SUBSTRING_INDEX", "SUBSTR + INSTR", "LEFT + RIGHT"], 2, "Oracle uses SUBSTR(email, INSTR(email, '@') + 1)."),
    q("Why flag ship_date < order_date?", ["To speed up joins", "To avoid negative shipping delays skewing averages", "Required by ORDER BY", "To convert timezones"], 1, "Dirty negative delays distort averages."),
    q("Which standard SQL function converts a value to another data type?", ["CONVERT_TO", "CAST(x AS type)", "TYPEOF", "PARSE"], 1, "CAST(x AS type) is standard across PostgreSQL, MySQL, and Oracle."),
    q("Which expression turns NULL into 0 after safe division?", ["NULLIF(..., 0)", "COALESCE(..., 0)", "TRIM(..., 0)", "CASE(..., 0)"], 1, "COALESCE(expr, 0) replaces NULL with 0."),
  ],
  takeaways: [
    "You are ready for Module 2 interview questions and Module 3 (Aggregations and Grouping).",
  ],
  next: { id: "m02-interview", label: "Module 2 interview questions", connection: "Review common SQL interview questions for Module 2." },
});
