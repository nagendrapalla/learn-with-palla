import { makeSqlPage, part, ul, sql } from "./_kit.js";

export default makeSqlPage({
  id: "m15-p04",
  number: 62,
  module: 15,
  kind: "project",
  eyebrow: "Module 15 · Project 14",
  title: "Project 14: Repeat-purchase rate by acquisition channel",
  subtitle: "Compare which channels bring 2+ order customers.",
  minutes: 15,
  introduction: "Growth wants to know which acquisition channel has the highest repeat-purchase rate.",
  objectives: ["Define repeat buyer as 2+ orders", "Compute repeat_rate_pct per channel"],
  sections: [
    part("brief", "Brief", "1. Requirements", [ul(["Columns: channel, buyers, repeat_buyers, repeat_rate_pct"])]),
    part("solution", "Solution", "2. Worked solution", [
      sql("WITH co AS (SELECT c.channel, c.customer_id, COUNT(o.order_id) AS orders FROM customers c JOIN orders o ON o.customer_id = c.customer_id GROUP BY c.channel, c.customer_id)\nSELECT channel, COUNT(*) AS buyers, SUM(CASE WHEN orders >= 2 THEN 1 ELSE 0 END) AS repeat_buyers,\n       ROUND(100.0 * SUM(CASE WHEN orders >= 2 THEN 1 ELSE 0 END) / NULLIF(COUNT(*), 0), 2) AS repeat_rate_pct\nFROM co GROUP BY channel ORDER BY repeat_rate_pct DESC;"),
    ]),
  ],
  takeaways: ["Always state your repeat-buyer definition."],
  next: { id: "m15-p05", label: "Project 5: RFM customer segmentation table", connection: "Move on to Project 5." },
});
