import { makeSqlPage, part, ul, sql } from "./_kit.js";

export default makeSqlPage({
  id: "m05-p04",
  number: 20,
  module: 5,
  kind: "project",
  eyebrow: "Module 5 · Project 4",
  title: "Project 4: Clean order-status summary",
  subtitle: "Report order counts and revenue by cleaned status.",
  minutes: 15,
  introduction: "Operations noticed duplicate status labels in dashboards ('Shipped', ' shipped '). Clean the labels and summarise orders and revenue.",
  objectives: ["Normalise status with LOWER(TRIM(status))", "Reconcile total orders against COUNT(*) FROM orders"],
  sections: [
    part("brief", "Brief", "1. Requirements", [
      ul(["Columns: status_clean, orders, revenue", "No near-duplicate statuses remain", "Order by orders DESC"]),
    ]),
    part("solution", "Solution", "2. Worked solution", [
      sql(
`SELECT LOWER(TRIM(status)) AS status_clean,
       COUNT(*) AS orders,
       SUM(order_total) AS revenue
FROM orders
GROUP BY LOWER(TRIM(status))
ORDER BY orders DESC;`,
      ),
    ]),
  ],
  takeaways: ["Always clean categorical text before GROUP BY."],
  next: { id: "m05-p05", label: "Project 5: Monthly revenue and order KPIs", connection: "Move on to Project 5." },
});
