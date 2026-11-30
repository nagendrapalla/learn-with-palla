import { makeSqlPage, part, ul, sql } from "./_kit.js";

export default makeSqlPage({
  id: "m15-p10",
  number: 26,
  module: 15,
  kind: "project",
  eyebrow: "Module 15 · Project 26",
  title: "Project 26: Execution-plan audit and sargable rewrite",
  subtitle: "Fix a non-sargable date filter and verify the improved plan.",
  minutes: 15,
  introduction: "A slow dashboard query wraps order_date in YEAR(order_date) = 2025. Rewrite it to be sargable so it can use the date index.",
  objectives: ["Rewrite to a half-open date range", "Verify with EXPLAIN"],
  sections: [
    part("brief", "Brief", "1. Requirements", [ul(["Rewrite YEAR(order_date) = 2025 to be sargable", "Keep customer_id = 104 bare"])]),
    part("solution", "Solution", "2. Worked solution", [
      sql(
`SELECT order_id, order_total
FROM orders
WHERE customer_id = 104
  AND order_date >= DATE '2025-01-01'
  AND order_date < DATE '2026-01-01';`,
      ),
    ]),
  ],
  takeaways: ["Congratulations—you have completed the entire SQL for Data Analysts course!"],
  next: { id: "m15-overview", label: "Back to Module 15 overview", connection: "You have completed all 15 modules!" },
});
