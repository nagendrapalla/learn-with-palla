import { makeSqlPage, part, ul, sql } from "./_kit.js";

export default makeSqlPage({
  id: "m05-p07",
  number: 23,
  module: 5,
  kind: "project",
  eyebrow: "Module 5 · Project 7",
  title: "Project 7: Order-size segmentation report",
  subtitle: "Segment orders into Small, Medium, and Large and summarise each bucket.",
  minutes: 15,
  introduction: "Marketing wants to know how many orders fall into Small (< 50), Medium (50–199.99), and Large (>= 200), and how much revenue each tier drives.",
  objectives: ["Use CASE to segment orders", "Aggregate orders and revenue per tier"],
  sections: [
    part("brief", "Brief", "1. Requirements", [
      ul(["Columns: order_size, orders, revenue", "Every order has a label; totals reconcile to orders"]),
    ]),
    part("solution", "Solution", "2. Worked solution", [
      sql(
`SELECT CASE
         WHEN order_total < 50 THEN 'Small'
         WHEN order_total < 200 THEN 'Medium'
         ELSE 'Large'
       END AS order_size,
       COUNT(*) AS orders,
       SUM(order_total) AS revenue
FROM orders
GROUP BY CASE
           WHEN order_total < 50 THEN 'Small'
           WHEN order_total < 200 THEN 'Medium'
           ELSE 'Large'
         END
ORDER BY revenue DESC;`,
      ),
    ]),
  ],
  takeaways: ["Repeating the CASE expression in GROUP BY works in PostgreSQL, MySQL, and Oracle."],
  next: { id: "m05-p08", label: "Project 8: Win-back list of customers with zero orders", connection: "Finish Level 1 with Project 8." },
});
