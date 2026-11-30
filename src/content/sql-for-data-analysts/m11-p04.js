import { makeSqlPage, part, ul, sql } from "./_kit.js";

export default makeSqlPage({
  id: "m11-p04",
  number: 48,
  module: 11,
  kind: "project",
  eyebrow: "Module 11 · Project 12",
  title: "Project 12: Latest order per customer",
  subtitle: "Return each customer's most recent order_id, order_date, and order_total.",
  minutes: 15,
  introduction: "CRM wants one row per customer showing their latest order.",
  objectives: ["Use ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY order_date DESC, order_id DESC)"],
  sections: [
    part("brief", "Brief", "1. Requirements", [ul(["One row per customer", "Deterministic tie-breaking"])]),
    part("solution", "Solution", "2. Worked solution", [
      sql("WITH ranked AS (\n  SELECT customer_id, order_id, order_date, order_total,\n         ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY order_date DESC, order_id DESC) AS rn\n  FROM orders\n)\nSELECT customer_id, order_id, order_date, order_total\nFROM ranked\nWHERE rn = 1;"),
    ]),
  ],
  takeaways: ["ROW_NUMBER() + WHERE rn = 1 is the cleanest latest-per-group pattern."],
  next: { id: "m11-p05", label: "Project 5: Top 3 products per category with tie handling", connection: "Move on to Project 5." },
});
