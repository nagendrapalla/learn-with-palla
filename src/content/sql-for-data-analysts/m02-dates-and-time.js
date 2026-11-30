import { lesson, part, p, sqlTabs, warn, ex } from "./_kit.js";

export default lesson({
  id: "m02-dates-and-time",
  number: 3,
  module: 2,
  title: "Dates, truncation, and date arithmetic",
  subtitle: "Bucketing by month/week and calculating shipping delays across dialects.",
  minutes: 15,
  introduction: "Time-series reports require truncating dates to weeks or months and subtracting dates to measure shipping delays. Date functions are one of the biggest dialect differences in SQL.",
  objectives: [
    "Truncate dates to month or week in PostgreSQL, MySQL, and Oracle",
    "Calculate days between two dates in all three dialects",
    "Flag impossible dates (ship_date < order_date) before averaging",
  ],
  parts: [
    part("date-trunc", "Month & week", "1. Truncating dates to month", [
      p("PostgreSQL uses DATE_TRUNC, MySQL uses DATE_FORMAT (or STR_TO_DATE), and Oracle uses TRUNC(date, 'MM'):"),
      sqlTabs(
        { type: "code", lang: "sql", code: "SELECT DATE_TRUNC('month', order_date)::date AS month, COUNT(*) AS orders\nFROM orders\nGROUP BY 1\nORDER BY 1;" },
        { type: "code", lang: "sql", code: "SELECT DATE_FORMAT(order_date, '%Y-%m-01') AS month, COUNT(*) AS orders\nFROM orders\nGROUP BY 1\nORDER BY 1;" },
        { type: "code", lang: "sql", code: "SELECT TRUNC(order_date, 'MM') AS month, COUNT(*) AS orders\nFROM orders\nGROUP BY TRUNC(order_date, 'MM')\nORDER BY 1;" },
      ),
    ]),
    part("date-diff", "Date difference", "2. Days between order_date and ship_date", [
      p("Subtracting two DATEs returns days directly in PostgreSQL and Oracle, while MySQL uses DATEDIFF(end, start):"),
      sqlTabs(
        { type: "code", lang: "sql", code: "SELECT order_id, (ship_date - order_date) AS days_to_ship,\n       (ship_date < order_date) AS is_invalid\nFROM orders;" },
        { type: "code", lang: "sql", code: "SELECT order_id, DATEDIFF(ship_date, order_date) AS days_to_ship,\n       (ship_date < order_date) AS is_invalid\nFROM orders;" },
        { type: "code", lang: "sql", code: "SELECT order_id, (ship_date - order_date) AS days_to_ship,\n       CASE WHEN ship_date < order_date THEN 1 ELSE 0 END AS is_invalid\nFROM orders;" },
      ),
    ]),
  ],
  mistakes: [
    warn("Averaging bad dates", "If dirty data has ship_date < order_date, negative days will pull down your average shipping time. Always flag or filter out invalid dates first."),
  ],
  exercises: [
    ex("m02-l3-ex1", "predict", "DATEDIFF argument order", "In MySQL, what does DATEDIFF('2025-01-05', '2025-01-01') return?", "SELECT DATEDIFF('2025-01-05', '2025-01-01');", "4", ["MySQL DATEDIFF(expr1, expr2) computes expr1 - expr2."], "SELECT DATEDIFF('2025-01-05', '2025-01-01');", "DATEDIFF subtracts the second date from the first."),
    ex("m02-l3-ex2", "fix", "Oracle month truncation", "Fix this PostgreSQL DATE_TRUNC query for Oracle.", "SELECT DATE_TRUNC('month', order_date) FROM orders;", "TRUNC(order_date, 'MM')", ["Oracle uses TRUNC(date, 'MM')."], "SELECT TRUNC(order_date, 'MM') AS month FROM orders;", "TRUNC(order_date, 'MM') truncates to the first day of the month."),
    ex("m02-l3-ex3", "complete", "PostgreSQL week", "Truncate order_date to the start of the week in PostgreSQL.", "SELECT DATE_TRUNC('___', order_date) AS week FROM orders;", "week", ["Pass 'week' to DATE_TRUNC."], "SELECT DATE_TRUNC('week', order_date) AS week FROM orders;", "DATE_TRUNC('week', ...) aligns to Monday."),
    ex("m02-l3-ex4", "build", "MySQL monthly orders", "Count orders per month in MySQL using DATE_FORMAT.", "SELECT ___ AS month, COUNT(*) AS orders FROM orders GROUP BY 1;", "DATE_FORMAT(order_date, '%Y-%m-01')", ["Format as '%Y-%m-01'."], "SELECT DATE_FORMAT(order_date, '%Y-%m-01') AS month, COUNT(*) AS orders FROM orders GROUP BY 1;", "Produces YYYY-MM-01 strings for clean sorting."),
    ex("m02-l3-ex5", "build", "Flag invalid ship dates", "Return order_id and a flag is_invalid where ship_date < order_date.", "SELECT order_id, CASE WHEN ___ THEN 1 ELSE 0 END AS is_invalid FROM orders;", "ship_date < order_date", ["Compare ship_date < order_date."], "SELECT order_id, CASE WHEN ship_date < order_date THEN 1 ELSE 0 END AS is_invalid FROM orders;", "Flags impossible rows where shipping predates ordering."),
    ex("m02-l3-ex6", "challenge", "Average valid shipping days", "Compute average days_to_ship in PostgreSQL/Oracle excluding rows where ship_date < order_date.", "SELECT AVG(ship_date - order_date) FROM orders WHERE ___;", "ship_date >= order_date", ["Filter out invalid rows in WHERE."], "SELECT AVG(ship_date - order_date) AS avg_days FROM orders WHERE ship_date >= order_date;", "Excludes corrupted negative-delay rows from the average."),
  ],
  takeaways: [
    "Use DATE_TRUNC (PostgreSQL), DATE_FORMAT (MySQL), and TRUNC(d, 'MM') (Oracle) for time buckets.",
    "Always flag or exclude ship_date < order_date before averaging.",
  ],
  next: { id: "m02-casting-and-rounding", label: "Lesson 4: Casting, rounding, and safe division", connection: "Avoid integer division bugs and divide-by-zero errors." },
});
