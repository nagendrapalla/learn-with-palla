import { makeSqlPage, part, ul, sqlTabs } from "./_kit.js";

export default makeSqlPage({
  id: "m05-p05",
  number: 21,
  module: 5,
  kind: "project",
  eyebrow: "Module 5 · Project 5",
  title: "Project 5: Monthly revenue and order KPIs",
  subtitle: "Build a monthly KPI table with orders, unique customers, revenue, and AOV.",
  minutes: 15,
  introduction: "Leadership wants a monthly trend table showing order volume, unique customers, total revenue, and average order value.",
  objectives: ["Truncate order_date to month in your dialect", "Use COUNT(DISTINCT customer_id) and safe AOV division"],
  sections: [
    part("brief", "Brief", "1. Requirements", [
      ul(["Columns: month, orders, unique_customers, revenue, aov", "AOV rounded to 2 decimals, safe against 0 orders", "Ordered by month ascending"]),
    ]),
    part("solution", "Solution", "2. Worked solution", [
      sqlTabs(
        { type: "code", lang: "sql", code: "SELECT DATE_TRUNC('month', order_date)::date AS month,\n       COUNT(*) AS orders,\n       COUNT(DISTINCT customer_id) AS unique_customers,\n       SUM(order_total) AS revenue,\n       ROUND(SUM(order_total) / NULLIF(COUNT(*), 0), 2) AS aov\nFROM orders\nGROUP BY 1\nORDER BY 1;" },
        { type: "code", lang: "sql", code: "SELECT DATE_FORMAT(order_date, '%Y-%m-01') AS month,\n       COUNT(*) AS orders,\n       COUNT(DISTINCT customer_id) AS unique_customers,\n       SUM(order_total) AS revenue,\n       ROUND(SUM(order_total) / NULLIF(COUNT(*), 0), 2) AS aov\nFROM orders\nGROUP BY 1\nORDER BY 1;" },
        { type: "code", lang: "sql", code: "SELECT TRUNC(order_date, 'MM') AS month,\n       COUNT(*) AS orders,\n       COUNT(DISTINCT customer_id) AS unique_customers,\n       SUM(order_total) AS revenue,\n       ROUND(SUM(order_total) / NULLIF(COUNT(*), 0), 2) AS aov\nFROM orders\nGROUP BY TRUNC(order_date, 'MM')\nORDER BY 1;" },
      ),
    ]),
  ],
  takeaways: ["COUNT(DISTINCT customer_id) differs from COUNT(*) whenever customers place repeat orders."],
  next: { id: "m05-p06", label: "Project 6: Category and subcategory revenue breakdown", connection: "Move on to Project 6." },
});
