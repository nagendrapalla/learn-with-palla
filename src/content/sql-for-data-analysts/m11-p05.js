import { makeSqlPage, part, ul, sql } from "./_kit.js";

export default makeSqlPage({
  id: "m11-p05",
  number: 13,
  module: 11,
  kind: "project",
  eyebrow: "Module 11 · Project 13",
  title: "Project 13: Top 3 products per category with tie handling",
  subtitle: "Rank products within each category using DENSE_RANK.",
  minutes: 15,
  introduction: "Merchandising wants the top 3 revenue-generating products per category, including ties.",
  objectives: ["Aggregate product revenue, then apply DENSE_RANK() OVER (PARTITION BY category ORDER BY revenue DESC)"],
  sections: [
    part("brief", "Brief", "1. Requirements", [ul(["Columns: category, product_name, revenue, rank", "Include tied 3rd-place products"])]),
    part("solution", "Solution", "2. Worked solution", [
      sql("WITH prod_rev AS (\n  SELECT p.category, p.product_name, SUM(oi.line_total) AS revenue,\n         DENSE_RANK() OVER (PARTITION BY p.category ORDER BY SUM(oi.line_total) DESC) AS rnk\n  FROM order_items oi\n  JOIN products p ON p.product_id = oi.product_id\n  GROUP BY p.category, p.product_name\n)\nSELECT category, product_name, revenue, rnk\nFROM prod_rev\nWHERE rnk <= 3\nORDER BY category, rnk;"),
    ]),
  ],
  takeaways: ["DENSE_RANK() includes all ties without skipping ranks."],
  next: { id: "m11-p06", label: "Project 6: Cumulative daily revenue and 7-day moving average", connection: "Move on to Project 6." },
});
