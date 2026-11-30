import { makeSqlPage, part, ul, sql } from "./_kit.js";

export default makeSqlPage({
  id: "m11-p08",
  number: 16,
  module: 11,
  kind: "project",
  eyebrow: "Module 11 · Project 16",
  title: "Project 16: Customer deciles and Pareto 80/20 analysis",
  subtitle: "Bucket customers into 10 deciles and compute each decile's share of revenue.",
  minutes: 15,
  introduction: "Strategy wants to see how much revenue comes from the top 10% of customers.",
  objectives: ["Use NTILE(10) OVER (ORDER BY revenue DESC)", "Compute share of total revenue per decile"],
  sections: [
    part("brief", "Brief", "1. Requirements", [ul(["Columns: decile, customers, revenue, revenue_share_pct", "Ordered by decile 1..10"])]),
    part("solution", "Solution", "2. Worked solution", [
      sql("WITH cust AS (SELECT customer_id, SUM(order_total) AS revenue FROM orders GROUP BY customer_id),\ndec AS (SELECT customer_id, revenue, NTILE(10) OVER (ORDER BY revenue DESC) AS decile FROM cust)\nSELECT decile, COUNT(*) AS customers, SUM(revenue) AS revenue,\n       ROUND(100.0 * SUM(revenue) / SUM(SUM(revenue)) OVER (), 2) AS revenue_share_pct\nFROM dec\nGROUP BY decile\nORDER BY decile;"),
    ]),
  ],
  takeaways: ["Congratulations—you have completed Level 2: Intermediate SQL!"],
  next: { id: "m11-overview", label: "Back to Module 11 overview", connection: "Level 3: Advanced SQL & Tuning is next." },
});
