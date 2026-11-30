import { makeSqlPage, part, ul, sql } from "./_kit.js";

export default makeSqlPage({
  id: "m15-p10",
  number: 10,
  module: 15,
  kind: "project",
  eyebrow: "Module 15 · Project 10",
  title: "Project 10: Execution-plan audit and index tuning",
  subtitle: "Fix a non-sargable date filter and add a composite index.",
  minutes: 15,
  introduction: "A slow dashboard query wraps order_date in YEAR(order_date) = 2025. Make it sargable and add the right composite index.",
  objectives: ["Rewrite to a half-open date range", "Create a composite index (customer_id, order_date)"],
  sections: [
    part("brief", "Brief", "1. Requirements", [ul(["Rewrite YEAR(order_date) = 2025 to be sargable", "Create index (customer_id, order_date)"])]),
    part("solution", "Solution", "2. Worked solution", [
      sql(
`CREATE INDEX idx_orders_cust_date ON orders (customer_id, order_date);

SELECT order_id, order_total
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
