import { makeSqlPage, part, ul, sqlTabs } from "./_kit.js";

export default makeSqlPage({
  id: "m15-p03",
  number: 61,
  module: 15,
  kind: "project",
  eyebrow: "Module 15 · Project 13",
  title: "Project 13: ShopNova cohort retention matrix",
  subtitle: "Build a Month-0 to Month-N cohort retention table.",
  minutes: 15,
  introduction: "Product wants to see monthly retention rates by first-order cohort.",
  objectives: ["Assign cohort_month, compute month_n, and divide by Month-0 size"],
  sections: [
    part("brief", "Brief", "1. Requirements", [ul(["Columns: cohort_month, month_n, customers, retention_pct", "Month 0 = 100.0%"])]),
    part("solution", "Solution", "2. Worked solution", [
      sqlTabs(
        { type: "code", lang: "sql", code: "WITH cohorts AS (SELECT customer_id, DATE_TRUNC('month', MIN(order_date))::date AS cohort_month FROM orders GROUP BY customer_id),\nact AS (SELECT c.cohort_month, (EXTRACT(YEAR FROM o.order_date) - EXTRACT(YEAR FROM c.cohort_month))*12 + (EXTRACT(MONTH FROM o.order_date) - EXTRACT(MONTH FROM c.cohort_month)) AS month_n, COUNT(DISTINCT o.customer_id) AS customers FROM orders o JOIN cohorts c ON c.customer_id = o.customer_id GROUP BY 1, 2)\nSELECT cohort_month, month_n, customers, ROUND(100.0 * customers / FIRST_VALUE(customers) OVER (PARTITION BY cohort_month ORDER BY month_n), 1) AS retention_pct FROM act ORDER BY 1, 2;" },
        { type: "code", lang: "sql", code: "WITH cohorts AS (SELECT customer_id, DATE_FORMAT(MIN(order_date), '%Y-%m-01') AS cohort_month FROM orders GROUP BY customer_id),\nact AS (SELECT c.cohort_month, TIMESTAMPDIFF(MONTH, c.cohort_month, DATE_FORMAT(o.order_date, '%Y-%m-01')) AS month_n, COUNT(DISTINCT o.customer_id) AS customers FROM orders o JOIN cohorts c ON c.customer_id = o.customer_id GROUP BY 1, 2)\nSELECT cohort_month, month_n, customers, ROUND(100.0 * customers / FIRST_VALUE(customers) OVER (PARTITION BY cohort_month ORDER BY month_n), 1) AS retention_pct FROM act ORDER BY 1, 2;" },
        { type: "code", lang: "sql", code: "WITH cohorts AS (SELECT customer_id, TRUNC(MIN(order_date), 'MM') AS cohort_month FROM orders GROUP BY customer_id),\nact AS (SELECT c.cohort_month, MONTHS_BETWEEN(TRUNC(o.order_date, 'MM'), c.cohort_month) AS month_n, COUNT(DISTINCT o.customer_id) AS customers FROM orders o JOIN cohorts c ON c.customer_id = o.customer_id GROUP BY c.cohort_month, MONTHS_BETWEEN(TRUNC(o.order_date, 'MM'), c.cohort_month))\nSELECT cohort_month, month_n, customers, ROUND(100 * customers / FIRST_VALUE(customers) OVER (PARTITION BY cohort_month ORDER BY month_n), 1) AS retention_pct FROM act ORDER BY 1, 2;" },
      ),
    ]),
  ],
  takeaways: ["Month 0 must always equal 100.0%."],
  next: { id: "m15-p04", label: "Project 4: Repeat-purchase rate by acquisition channel", connection: "Move on to Project 4." },
});
