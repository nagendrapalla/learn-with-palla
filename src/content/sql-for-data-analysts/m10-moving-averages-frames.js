import { lesson, part, p, sql, warn, ex } from "./_kit.js";

export default lesson({
  id: "m10-moving-averages-frames",
  number: 43,
  module: 10,
  title: "Moving averages and ROWS vs RANGE",
  subtitle: "7-day moving averages and understanding frame clauses.",
  minutes: 15,
  introduction: "Daily order counts are noisy. A 7-day moving average smooths them out using ROWS BETWEEN 6 PRECEDING AND CURRENT ROW.",
  objectives: ["Write a 7-day moving average", "Distinguish ROWS (physical rows) from RANGE (logical value range)"],
  parts: [
    part("ma7", "Moving average", "1. Seven-day moving average", [
      p("6 preceding rows + 1 current row = 7 days:"),
      sql("SELECT day,\n       daily_orders,\n       ROUND(AVG(daily_orders) OVER (ORDER BY day ROWS BETWEEN 6 PRECEDING AND CURRENT ROW), 2) AS ma7\nFROM daily_orders\nORDER BY day;"),
    ]),
  ],
  mistakes: [warn("7 PRECEDING instead of 6 PRECEDING", "ROWS BETWEEN 7 PRECEDING AND CURRENT ROW averages 8 rows, not 7!")],
  exercises: [
    ex("m10-l3-ex1", "predict", "Window size", "How many rows are in ROWS BETWEEN 6 PRECEDING AND CURRENT ROW?", "ROWS BETWEEN 6 PRECEDING AND CURRENT ROW", "7 rows (6 before + current).", ["Always count CURRENT ROW."], "ROWS BETWEEN 6 PRECEDING AND CURRENT ROW", "6 + 1 = 7."),
    ex("m10-l3-ex2", "fix", "Fix 7-day window", "Fix this 8-day window to be 7 days.", "AVG(orders) OVER (ORDER BY day ROWS BETWEEN 7 PRECEDING AND CURRENT ROW)", "6 PRECEDING", ["Change 7 PRECEDING to 6 PRECEDING."], "AVG(orders) OVER (ORDER BY day ROWS BETWEEN 6 PRECEDING AND CURRENT ROW)", "6 preceding + current = 7 days."),
    ex("m10-l3-ex3", "complete", "30-day moving average", "Complete the 30-day moving average.", "AVG(revenue) OVER (ORDER BY day ROWS BETWEEN ___ PRECEDING AND CURRENT ROW)", "29", ["29 + 1 = 30."], "AVG(revenue) OVER (ORDER BY day ROWS BETWEEN 29 PRECEDING AND CURRENT ROW)", "Averages 30 days."),
    ex("m10-l3-ex4", "build", "Centered 3-day average", "Average 1 preceding, current, and 1 following row.", "AVG(orders) OVER (ORDER BY day ROWS BETWEEN ___)", "1 PRECEDING AND 1 FOLLOWING", ["Use 1 PRECEDING AND 1 FOLLOWING."], "AVG(orders) OVER (ORDER BY day ROWS BETWEEN 1 PRECEDING AND 1 FOLLOWING)", "Centered 3-day window."),
    ex("m10-l3-ex5", "build", "Require full 7 days", "Use CASE WHEN ROW_NUMBER() OVER (ORDER BY day) >= 7 THEN ma7 ELSE NULL END.", "CASE WHEN COUNT(*) OVER (ORDER BY day ROWS BETWEEN 6 PRECEDING AND CURRENT ROW) = 7 THEN ma7 END", "Full 7-day window only", ["Check window count = 7."], "CASE WHEN COUNT(*) OVER (ORDER BY day ROWS BETWEEN 6 PRECEDING AND CURRENT ROW) = 7 THEN AVG(daily_orders) OVER (ORDER BY day ROWS BETWEEN 6 PRECEDING AND CURRENT ROW) END AS ma7", "Returns NULL for the first 6 days."),
    ex("m10-l3-ex6", "challenge", "ROWS vs RANGE", "When do ROWS and RANGE produce different results?", "ORDER BY day", "When there are duplicate (tied) values in the ORDER BY column, or when using INTERVALs in RANGE.", ["RANGE groups all tied values together."], "ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW", "ROWS is predictable row-by-row."),
  ],
  takeaways: ["Use N-1 PRECEDING AND CURRENT ROW for an N-row moving average."],
  next: { id: "m10-last-value-trap", label: "Lesson 4: FIRST_VALUE and the LAST_VALUE trap", connection: "Avoid the #1 window-frame gotcha." },
});
