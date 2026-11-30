import { makeSqlPage, part, ul, sqlTabs } from "./_kit.js";

export default makeSqlPage({
  id: "m15-p07",
  number: 23,
  module: 15,
  kind: "project",
  eyebrow: "Module 15 · Project 23",
  title: "Project 23: Customer order streak analysis",
  subtitle: "Find each customer's longest run of consecutive order days.",
  minutes: 15,
  introduction: "Engagement wants to know the longest consecutive-day ordering streak per customer.",
  objectives: ["Deduplicate dates, then group by date - ROW_NUMBER()"],
  sections: [
    part("brief", "Brief", "1. Requirements", [ul(["Columns: customer_id, longest_streak"])]),
    part("solution", "Solution", "2. Worked solution", [
      sqlTabs(
        { type: "code", lang: "sql", code: "WITH days AS (SELECT DISTINCT customer_id, order_date::date AS d FROM orders),\nislands AS (SELECT customer_id, d, d - (ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY d))::int AS grp FROM days)\nSELECT customer_id, MAX(streak) AS longest_streak FROM (SELECT customer_id, grp, COUNT(*) AS streak FROM islands GROUP BY 1, 2) s GROUP BY 1;" },
        { type: "code", lang: "sql", code: "WITH days AS (SELECT DISTINCT customer_id, DATE(order_date) AS d FROM orders),\nislands AS (SELECT customer_id, d, DATE_SUB(d, INTERVAL ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY d) DAY) AS grp FROM days)\nSELECT customer_id, MAX(streak) AS longest_streak FROM (SELECT customer_id, grp, COUNT(*) AS streak FROM islands GROUP BY 1, 2) s GROUP BY 1;" },
        { type: "code", lang: "sql", code: "WITH days AS (SELECT DISTINCT customer_id, TRUNC(order_date) AS d FROM orders),\nislands AS (SELECT customer_id, d, d - ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY d) AS grp FROM days)\nSELECT customer_id, MAX(streak) AS longest_streak FROM (SELECT customer_id, grp, COUNT(*) AS streak FROM islands GROUP BY customer_id, grp) s GROUP BY customer_id;" },
      ),
    ]),
  ],
  takeaways: ["Always deduplicate dates before ROW_NUMBER()."],
  next: { id: "m15-p08", label: "Project 8: TrustBank duplicate transaction cleanup", connection: "Move on to Project 8." },
});
