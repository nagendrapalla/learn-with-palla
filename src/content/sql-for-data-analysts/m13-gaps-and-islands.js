import { lesson, part, p, sqlTabs, warn, ex } from "./_kit.js";

export default lesson({
  id: "m13-gaps-and-islands",
  number: 59,
  module: 13,
  title: "Consecutive-day streaks (Gaps & Islands)",
  subtitle: "Finding longest consecutive-day runs using date - ROW_NUMBER().",
  minutes: 15,
  introduction: "If a customer orders on Jan 1, Jan 2, Jan 3, then skips to Jan 6, Jan 7, how do you find their longest streak? Deduplicate to 1 row per (customer_id, order_date), then subtract ROW_NUMBER() from the date—consecutive days produce the exact same anchor date!",
  objectives: ["Deduplicate to distinct dates per customer", "Group consecutive dates with date - ROW_NUMBER()"],
  parts: [
    part("gaps", "Gaps & Islands", "1. Consecutive-day streaks across dialects", [
      p("Subtracting ROW_NUMBER() from consecutive dates yields a constant island key:"),
      sqlTabs(
        { type: "code", lang: "sql", code: "WITH days AS (\n  SELECT DISTINCT customer_id, order_date::date AS d FROM orders\n),\nislands AS (\n  SELECT customer_id, d,\n         d - (ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY d))::int AS grp\n  FROM days\n)\nSELECT customer_id, MAX(streak) AS longest_streak\nFROM (SELECT customer_id, grp, COUNT(*) AS streak FROM islands GROUP BY customer_id, grp) s\nGROUP BY customer_id;" },
        { type: "code", lang: "sql", code: "WITH days AS (\n  SELECT DISTINCT customer_id, DATE(order_date) AS d FROM orders\n),\nislands AS (\n  SELECT customer_id, d,\n         DATE_SUB(d, INTERVAL ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY d) DAY) AS grp\n  FROM days\n)\nSELECT customer_id, MAX(streak) AS longest_streak\nFROM (SELECT customer_id, grp, COUNT(*) AS streak FROM islands GROUP BY customer_id, grp) s\nGROUP BY customer_id;" },
        { type: "code", lang: "sql", code: "WITH days AS (\n  SELECT DISTINCT customer_id, TRUNC(order_date) AS d FROM orders\n),\nislands AS (\n  SELECT customer_id, d,\n         d - ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY d) AS grp\n  FROM days\n)\nSELECT customer_id, MAX(streak) AS longest_streak\nFROM (SELECT customer_id, grp, COUNT(*) AS streak FROM islands GROUP BY customer_id, grp) s\nGROUP BY customer_id;" },
      ),
    ]),
  ],
  mistakes: [warn("Multiple orders on the same day", "If you don't SELECT DISTINCT customer_id, order_date first, two orders on the same day will increment ROW_NUMBER() twice and break the streak.")],
  exercises: [
    ex("m13-l3-ex1", "predict", "Why DISTINCT dates?", "Why must we deduplicate (customer_id, order_date) before ROW_NUMBER()?", "SELECT DISTINCT customer_id, order_date", "Two orders on the same day would increment ROW_NUMBER() by 2 and split the island.", ["1 row per day per customer."], "SELECT DISTINCT customer_id, order_date", "Essential first step."),
    ex("m13-l3-ex2", "fix", "MySQL date subtraction", "Fix d - ROW_NUMBER() for MySQL.", "d - ROW_NUMBER() OVER (...)", "DATE_SUB(d, INTERVAL ROW_NUMBER() OVER (...) DAY)", ["Use DATE_SUB in MySQL."], "DATE_SUB(d, INTERVAL ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY d) DAY)", "Subtracts N days in MySQL."),
    ex("m13-l3-ex3", "complete", "Streak length", "Count days in each island.", "SELECT customer_id, grp, ___(*) AS streak FROM islands GROUP BY customer_id, grp", "COUNT", ["Use COUNT(*)."], "SELECT customer_id, grp, COUNT(*) AS streak FROM islands GROUP BY customer_id, grp", "Each island's row count is its streak length."),
    ex("m13-l3-ex4", "build", "Longest streak", "Take MAX(streak) per customer_id.", "SELECT customer_id, MAX(streak) AS longest_streak FROM streaks GROUP BY customer_id;", "Longest streak", ["MAX(streak) per customer."], "SELECT customer_id, MAX(streak) AS longest_streak FROM streaks GROUP BY customer_id;", "Finds each customer's best streak."),
    ex("m13-l3-ex5", "build", "Streak start and end", "Return MIN(d) AS streak_start, MAX(d) AS streak_end per island.", "SELECT customer_id, MIN(d) AS streak_start, MAX(d) AS streak_end, COUNT(*) AS streak FROM islands GROUP BY customer_id, grp;", "Streak dates", ["MIN(d) and MAX(d) per island."], "SELECT customer_id, MIN(d) AS streak_start, MAX(d) AS streak_end, COUNT(*) AS streak FROM islands GROUP BY customer_id, grp;", "Shows exact streak dates."),
    ex("m13-l3-ex6", "challenge", "Verify on sample", "For dates Jan 1, Jan 2, Jan 3, Jan 5, what are the grp values?", "d - ROW_NUMBER()", "Dec 31, Dec 31, Dec 31, Jan 1 (two islands: length 3 and length 1).", ["Consecutive dates share the same grp."], "Dec 31 (x3), Jan 1 (x1)", "Cleanly separates islands."),
  ],
  takeaways: ["Always deduplicate dates first, then group by date - ROW_NUMBER()."],
  next: { id: "m13-dedupe-and-running-balance", label: "Lesson 4: Transaction deduplication and running balance", connection: "Handle TrustBank retries and overdrafts." },
});
