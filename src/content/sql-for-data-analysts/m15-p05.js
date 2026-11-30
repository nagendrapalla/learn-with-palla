import { makeSqlPage, part, ul, sql } from "./_kit.js";

export default makeSqlPage({
  id: "m15-p05",
  number: 63,
  module: 15,
  kind: "project",
  eyebrow: "Module 15 · Project 15",
  title: "Project 15: RFM customer segmentation table",
  subtitle: "Score every customer 1–5 on R, F, M and assign a segment.",
  minutes: 15,
  introduction: "CRM wants an RFM table for targeted email campaigns.",
  objectives: ["Compute R, F, M with NTILE(5)", "Assign Champions, At Risk, and Other segments"],
  sections: [
    part("brief", "Brief", "1. Requirements", [ul(["Columns: customer_id, r, f, m, segment"])]),
    part("solution", "Solution", "2. Worked solution", [
      sql("WITH base AS (SELECT customer_id, (DATE '2025-04-01' - MAX(order_date)) AS recency_days, COUNT(*) AS freq, SUM(order_total) AS monetary FROM orders GROUP BY customer_id),\nscored AS (SELECT customer_id, NTILE(5) OVER (ORDER BY recency_days DESC) AS r, NTILE(5) OVER (ORDER BY freq ASC) AS f, NTILE(5) OVER (ORDER BY monetary ASC) AS m FROM base)\nSELECT customer_id, r, f, m,\n       CASE WHEN r >= 4 AND f >= 4 AND m >= 4 THEN 'Champions' WHEN r <= 2 AND m >= 4 THEN 'At Risk' ELSE 'Standard' END AS segment\nFROM scored;"),
    ]),
  ],
  takeaways: ["Recency sorts DESC; Frequency and Monetary sort ASC."],
  next: { id: "m15-overview", label: "Back to Module 15 overview", connection: "You have completed all 15 SQL projects!" },
});
