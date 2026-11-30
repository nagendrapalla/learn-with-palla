import { makeSqlPage, part, ul, sqlTabs } from "./_kit.js";

export default makeSqlPage({
  id: "m11-p07",
  number: 15,
  module: 11,
  kind: "project",
  eyebrow: "Module 11 · Project 15",
  title: "Project 15: Month-over-month revenue growth report",
  subtitle: "Compute monthly revenue and MoM percentage change with LAG.",
  minutes: 15,
  introduction: "Finance wants monthly revenue and month-over-month growth %.",
  objectives: ["Truncate to month in your dialect", "Use LAG() and NULLIF(..., 0)"],
  sections: [
    part("brief", "Brief", "1. Requirements", [ul(["Columns: month, revenue, prev_revenue, pct_change", "First month pct_change is NULL"])]),
    part("solution", "Solution", "2. Worked solution", [
      sqlTabs(
        { type: "code", lang: "sql", code: "WITH m AS (SELECT DATE_TRUNC('month', order_date)::date AS month, SUM(order_total) AS revenue FROM orders GROUP BY 1)\nSELECT month, revenue, LAG(revenue) OVER (ORDER BY month) AS prev_revenue,\n       ROUND(100.0 * (revenue - LAG(revenue) OVER (ORDER BY month)) / NULLIF(LAG(revenue) OVER (ORDER BY month), 0), 2) AS pct_change\nFROM m ORDER BY month;" },
        { type: "code", lang: "sql", code: "WITH m AS (SELECT DATE_FORMAT(order_date, '%Y-%m-01') AS month, SUM(order_total) AS revenue FROM orders GROUP BY 1)\nSELECT month, revenue, LAG(revenue) OVER (ORDER BY month) AS prev_revenue,\n       ROUND(100.0 * (revenue - LAG(revenue) OVER (ORDER BY month)) / NULLIF(LAG(revenue) OVER (ORDER BY month), 0), 2) AS pct_change\nFROM m ORDER BY month;" },
        { type: "code", lang: "sql", code: "WITH m AS (SELECT TRUNC(order_date, 'MM') AS month, SUM(order_total) AS revenue FROM orders GROUP BY TRUNC(order_date, 'MM'))\nSELECT month, revenue, LAG(revenue) OVER (ORDER BY month) AS prev_revenue,\n       ROUND(100 * (revenue - LAG(revenue) OVER (ORDER BY month)) / NULLIF(LAG(revenue) OVER (ORDER BY month), 0), 2) AS pct_change\nFROM m ORDER BY month;" },
      ),
    ]),
  ],
  takeaways: ["Guard LAG() denominators with NULLIF(..., 0)."],
  next: { id: "m11-p08", label: "Project 8: Customer deciles and Pareto 80/20 analysis", connection: "Finish Level 2 with Project 8." },
});
