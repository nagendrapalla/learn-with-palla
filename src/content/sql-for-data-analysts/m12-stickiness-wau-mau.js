import { lesson, part, p, sql, warn, ex } from "./_kit.js";

export default lesson({
  id: "m12-stickiness-wau-mau",
  number: 40,
  module: 12,
  title: "Repeat rate and WAU/MAU stickiness",
  subtitle: "Measuring repeat-purchase rate by channel and weekly-to-monthly active ratio.",
  minutes: 15,
  introduction: "Growth teams measure stickiness with WAU/MAU (0 to 1) and acquisition quality with repeat-purchase rate by channel.",
  objectives: ["Compute repeat-purchase rate by channel", "Compute WAU/MAU stickiness ratio"],
  parts: [
    part("repeat", "Repeat rate", "1. Repeat-purchase rate by channel", [
      p("Define 'repeat buyer' clearly as customers with 2+ orders:"),
      sql("WITH cust_orders AS (\n  SELECT c.channel, c.customer_id, COUNT(o.order_id) AS orders\n  FROM customers c\n  JOIN orders o ON o.customer_id = c.customer_id\n  GROUP BY c.channel, c.customer_id\n)\nSELECT channel,\n       COUNT(*) AS buyers,\n       SUM(CASE WHEN orders >= 2 THEN 1 ELSE 0 END) AS repeat_buyers,\n       ROUND(100.0 * SUM(CASE WHEN orders >= 2 THEN 1 ELSE 0 END) / NULLIF(COUNT(*), 0), 2) AS repeat_rate_pct\nFROM cust_orders\nGROUP BY channel\nORDER BY repeat_rate_pct DESC;"),
    ]),
  ],
  mistakes: [warn("Unstated definition", "Always state whether repeat_rate = repeat_buyers / buyers or repeat_buyers / all_signups.")],
  exercises: [
    ex("m12-l4-ex1", "predict", "WAU/MAU bounds", "What range must WAU / MAU fall into?", "wau_avg / mau", "Between 0 and 1.", ["Weekly actives cannot exceed monthly actives."], "0 <= wau_avg / mau <= 1", "Bounded between 0 and 1."),
    ex("m12-l4-ex2", "fix", "Repeat buyer threshold", "Fix this so only customers with 2+ orders count as repeat buyers.", "SUM(CASE WHEN orders >= 1 THEN 1 ELSE 0 END)", "orders >= 2", ["1 order is a first-time buyer, not repeat."], "SUM(CASE WHEN orders >= 2 THEN 1 ELSE 0 END)", "2+ orders = repeat buyer."),
    ex("m12-l4-ex3", "complete", "Safe stickiness ratio", "Compute wau_avg / mau safely.", "ROUND(1.0 * wau_avg / ___(mau, 0), 3) AS stickiness", "NULLIF", ["Guard mau with NULLIF(mau, 0)."], "ROUND(1.0 * wau_avg / NULLIF(mau, 0), 3) AS stickiness", "Safe division."),
    ex("m12-l4-ex4", "build", "Monthly active users (MAU)", "Count distinct customer_id per month.", "SELECT DATE_TRUNC('month', order_date)::date AS month, COUNT(DISTINCT customer_id) AS mau FROM orders GROUP BY 1;", "MAU", ["Use COUNT(DISTINCT customer_id)."], "SELECT DATE_TRUNC('month', order_date)::date AS month, COUNT(DISTINCT customer_id) AS mau FROM orders GROUP BY 1;", "Monthly active buyers."),
    ex("m12-l4-ex5", "build", "Weekly active users (WAU)", "Count distinct customer_id per week.", "SELECT DATE_TRUNC('week', order_date)::date AS week, COUNT(DISTINCT customer_id) AS wau FROM orders GROUP BY 1;", "WAU", ["Truncate to week."], "SELECT DATE_TRUNC('week', order_date)::date AS week, COUNT(DISTINCT customer_id) AS wau FROM orders GROUP BY 1;", "Weekly active buyers."),
    ex("m12-l4-ex6", "challenge", "Avg WAU per month", "Join weekly WAU to monthly MAU and compute AVG(wau) / mau.", "WITH w AS (...), m AS (...) SELECT m.month, ROUND(AVG(w.wau) / NULLIF(m.mau, 0), 3) AS stickiness FROM m JOIN w ON DATE_TRUNC('month', w.week) = m.month GROUP BY m.month, m.mau;", "Stickiness", ["Average weekly WAU within each month."], "WITH w AS (SELECT DATE_TRUNC('week', order_date)::date AS week, COUNT(DISTINCT customer_id) AS wau FROM orders GROUP BY 1), m AS (SELECT DATE_TRUNC('month', order_date)::date AS month, COUNT(DISTINCT customer_id) AS mau FROM orders GROUP BY 1) SELECT m.month, ROUND(AVG(w.wau) / NULLIF(m.mau, 0), 3) AS stickiness FROM m JOIN w ON DATE_TRUNC('month', w.week) = m.month GROUP BY m.month, m.mau ORDER BY m.month;", "Computes WAU/MAU stickiness."),
  ],
  takeaways: ["State metric definitions clearly and guard ratios with NULLIF(..., 0)."],
  next: { id: "m12-review", label: "Module 12 review", connection: "Recap Module 12 and take the 15-question quiz." },
});
