import { makeSqlPage, part, ul, sql } from "./_kit.js";

export default makeSqlPage({
  id: "m11-p01",
  number: 45,
  module: 11,
  kind: "project",
  eyebrow: "Module 11 · Project 9",
  title: "Project 9: Net revenue by category",
  subtitle: "Compute gross revenue, refunds, and net revenue per category without join fan-out.",
  minutes: 15,
  introduction: "Finance wants net revenue (gross minus refunds) per product category, with zero fan-out.",
  objectives: ["Pre-aggregate order_items and returns to category grain", "Compute net = gross - COALESCE(refunds, 0)"],
  sections: [
    part("brief", "Brief", "1. Requirements", [ul(["Columns: category, gross, refunds, net", "No join fan-out"])]),
    part("solution", "Solution", "2. Worked solution", [
      sql("WITH gross_cat AS (\n  SELECT p.category, SUM(oi.line_total) AS gross\n  FROM order_items oi\n  JOIN products p ON p.product_id = oi.product_id\n  GROUP BY p.category\n),\nrefund_cat AS (\n  SELECT p.category, SUM(r.refund_amount) AS refunds\n  FROM returns r\n  JOIN order_items oi ON oi.order_id = r.order_id\n  JOIN products p ON p.product_id = oi.product_id\n  GROUP BY p.category\n)\nSELECT g.category, g.gross, COALESCE(rf.refunds, 0) AS refunds, g.gross - COALESCE(rf.refunds, 0) AS net\nFROM gross_cat g\nLEFT JOIN refund_cat rf ON rf.category = g.category\nORDER BY net DESC;"),
    ]),
  ],
  takeaways: ["Pre-aggregate both sides before joining."],
  next: { id: "m11-p02", label: "Project 2: Orphaned orders and items reconciliation", connection: "Move on to Project 2." },
});
