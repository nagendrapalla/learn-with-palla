import { lesson, part, p, sqlTabs, warn, ex } from "./_kit.js";

export default lesson({
  id: "m12-cohort-retention",
  number: 39,
  module: 12,
  title: "Cohort retention tables and rates",
  subtitle: "Computing active customers and retention % by months since first order.",
  minutes: 15,
  introduction: "Join each customer's orders to their cohort_month, compute month_n (0, 1, 2...), count distinct active customers, and divide by Month-0 cohort size.",
  objectives: ["Compute month_n = months between order_month and cohort_month", "Divide active_customers by Month-0 size for retention_pct"],
  parts: [
    part("retention", "Retention", "1. Cohort retention rates", [
      p("Month 0 must always equal 100.0%:"),
      sqlTabs(
        { type: "code", lang: "sql", code: "WITH cohorts AS (\n  SELECT customer_id, DATE_TRUNC('month', MIN(order_date))::date AS cohort_month\n  FROM orders GROUP BY customer_id\n),\nactivity AS (\n  SELECT c.cohort_month,\n         (EXTRACT(YEAR FROM o.order_date) - EXTRACT(YEAR FROM c.cohort_month)) * 12\n         + (EXTRACT(MONTH FROM o.order_date) - EXTRACT(MONTH FROM c.cohort_month)) AS month_n,\n         COUNT(DISTINCT o.customer_id) AS customers\n  FROM orders o\n  JOIN cohorts c ON c.customer_id = o.customer_id\n  GROUP BY 1, 2\n)\nSELECT cohort_month, month_n, customers,\n       ROUND(100.0 * customers / FIRST_VALUE(customers) OVER (PARTITION BY cohort_month ORDER BY month_n), 1) AS retention_pct\nFROM activity\nORDER BY cohort_month, month_n;" },
        { type: "code", lang: "sql", code: "WITH cohorts AS (\n  SELECT customer_id, DATE_FORMAT(MIN(order_date), '%Y-%m-01') AS cohort_month\n  FROM orders GROUP BY customer_id\n),\nactivity AS (\n  SELECT c.cohort_month,\n         TIMESTAMPDIFF(MONTH, c.cohort_month, DATE_FORMAT(o.order_date, '%Y-%m-01')) AS month_n,\n         COUNT(DISTINCT o.customer_id) AS customers\n  FROM orders o\n  JOIN cohorts c ON c.customer_id = o.customer_id\n  GROUP BY 1, 2\n)\nSELECT cohort_month, month_n, customers,\n       ROUND(100.0 * customers / FIRST_VALUE(customers) OVER (PARTITION BY cohort_month ORDER BY month_n), 1) AS retention_pct\nFROM activity\nORDER BY cohort_month, month_n;" },
        { type: "code", lang: "sql", code: "WITH cohorts AS (\n  SELECT customer_id, TRUNC(MIN(order_date), 'MM') AS cohort_month\n  FROM orders GROUP BY customer_id\n),\nactivity AS (\n  SELECT c.cohort_month,\n         MONTHS_BETWEEN(TRUNC(o.order_date, 'MM'), c.cohort_month) AS month_n,\n         COUNT(DISTINCT o.customer_id) AS customers\n  FROM orders o\n  JOIN cohorts c ON c.customer_id = o.customer_id\n  GROUP BY c.cohort_month, MONTHS_BETWEEN(TRUNC(o.order_date, 'MM'), c.cohort_month)\n)\nSELECT cohort_month, month_n, customers,\n       ROUND(100 * customers / FIRST_VALUE(customers) OVER (PARTITION BY cohort_month ORDER BY month_n), 1) AS retention_pct\nFROM activity\nORDER BY cohort_month, month_n;" },
      ),
    ]),
  ],
  mistakes: [warn("Month 0 != 100%", "If Month 0 is not 100%, check that you used COUNT(DISTINCT o.customer_id) and divided by Month 0's count.")],
  exercises: [
    ex("m12-l3-ex1", "predict", "Month 0 retention", "What must retention_pct equal when month_n = 0?", "month_n = 0", "100.0%", ["Every customer in the cohort ordered in Month 0."], "100.0%", "Month 0 is always 100%."),
    ex("m12-l3-ex2", "fix", "Distinct customers in activity", "Fix this query so repeat orders in the same month don't inflate retention > 100%.", "COUNT(o.customer_id) AS customers", "COUNT(DISTINCT o.customer_id)", ["Use COUNT(DISTINCT o.customer_id)."], "COUNT(DISTINCT o.customer_id) AS customers", "Counts each active customer once per month."),
    ex("m12-l3-ex3", "complete", "Cohort size denominator", "Get Month-0 size using FIRST_VALUE.", "___(customers) OVER (PARTITION BY cohort_month ORDER BY month_n)", "FIRST_VALUE", ["Use FIRST_VALUE(customers)."], "FIRST_VALUE(customers) OVER (PARTITION BY cohort_month ORDER BY month_n)", "Month 0 is the first row in each cohort."),
    ex("m12-l3-ex4", "build", "Oracle month_n", "Compute months between order_month and cohort_month in Oracle.", "___(TRUNC(o.order_date, 'MM'), c.cohort_month)", "MONTHS_BETWEEN", ["Oracle has MONTHS_BETWEEN(d1, d2)."], "MONTHS_BETWEEN(TRUNC(o.order_date, 'MM'), c.cohort_month)", "Returns exact integer months."),
    ex("m12-l3-ex5", "build", "MySQL month_n", "Compute months between cohort_month and order_month in MySQL.", "___(MONTH, c.cohort_month, DATE_FORMAT(o.order_date, '%Y-%m-01'))", "TIMESTAMPDIFF", ["MySQL uses TIMESTAMPDIFF(MONTH, start, end)."], "TIMESTAMPDIFF(MONTH, c.cohort_month, DATE_FORMAT(o.order_date, '%Y-%m-01'))", "Returns integer months."),
    ex("m12-l3-ex6", "challenge", "Spot weak cohort", "How do you find the weakest cohort at Month 1?", "WHERE month_n = 1 ORDER BY retention_pct ASC LIMIT 1", "Filter month_n = 1 and sort retention_pct ASC.", ["Compare cohorts at the same month_n."], "SELECT cohort_month, retention_pct FROM retention WHERE month_n = 1 ORDER BY retention_pct ASC;", "Apples-to-apples comparison at Month 1."),
  ],
  takeaways: ["Use COUNT(DISTINCT o.customer_id) and FIRST_VALUE(customers) for clean cohort retention."],
  next: { id: "m12-stickiness-wau-mau", label: "Lesson 4: Repeat rate and WAU/MAU stickiness", connection: "Measure repeat buyers and engagement stickiness." },
});
