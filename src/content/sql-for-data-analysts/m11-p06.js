import { makeSqlPage, part, ul, sql } from "./_kit.js";

export default makeSqlPage({
  id: "m11-p06",
  number: 50,
  module: 11,
  kind: "project",
  eyebrow: "Module 11 · Project 14",
  title: "Project 14: Cumulative daily revenue and 7-day moving average",
  subtitle: "Compute running revenue and a 7-day moving average in one query.",
  minutes: 15,
  introduction: "Leadership wants daily revenue alongside cumulative revenue and a 7-day moving average.",
  objectives: ["Use ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW", "Use ROWS BETWEEN 6 PRECEDING AND CURRENT ROW"],
  sections: [
    part("brief", "Brief", "1. Requirements", [ul(["Columns: day, revenue, running_revenue, ma7"])]),
    part("solution", "Solution", "2. Worked solution", [
      sql("WITH daily AS (\n  SELECT order_date AS day, SUM(order_total) AS revenue\n  FROM orders\n  GROUP BY order_date\n)\nSELECT day,\n       revenue,\n       SUM(revenue) OVER (ORDER BY day ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS running_revenue,\n       ROUND(AVG(revenue) OVER (ORDER BY day ROWS BETWEEN 6 PRECEDING AND CURRENT ROW), 2) AS ma7\nFROM daily\nORDER BY day;"),
    ]),
  ],
  takeaways: ["Always use ROWS BETWEEN for running sums and moving averages."],
  next: { id: "m11-p07", label: "Project 7: Month-over-month revenue growth report", connection: "Move on to Project 7." },
});
