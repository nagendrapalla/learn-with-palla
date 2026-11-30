import { lesson, part, p, sql, warn, ex } from "./_kit.js";

export default lesson({
  id: "m10-lag-lead-growth",
  number: 42,
  module: 10,
  title: "LAG, LEAD, and period-over-period growth",
  subtitle: "Comparing each row to the previous or next row.",
  minutes: 15,
  introduction: "LAG() looks backward to the previous row (great for month-over-month growth); LEAD() looks forward to the next row (great for days until next order).",
  objectives: ["Compute MoM % growth with LAG()", "Compute days until next order with LEAD()"],
  parts: [
    part("lag-lead", "LAG & LEAD", "1. Month-over-month growth", [
      p("Always guard the previous-period denominator with NULLIF(prev_rev, 0):"),
      sql("WITH monthly AS (\n  SELECT DATE_TRUNC('month', order_date) AS month,\n         SUM(order_total) AS revenue\n  FROM orders\n  GROUP BY 1\n)\nSELECT month,\n       revenue,\n       LAG(revenue) OVER (ORDER BY month) AS prev_revenue,\n       ROUND(100.0 * (revenue - LAG(revenue) OVER (ORDER BY month)) / NULLIF(LAG(revenue) OVER (ORDER BY month), 0), 2) AS pct_change\nFROM monthly\nORDER BY month;"),
    ]),
  ],
  mistakes: [warn("Missing PARTITION BY in LEAD", "When computing days until next order per customer, always include PARTITION BY customer_id so one customer's last order doesn't compare to another customer's first order.")],
  exercises: [
    ex("m10-l2-ex1", "predict", "First row of LAG", "What does LAG(revenue) OVER (ORDER BY month) return for the very first month?", "LAG(revenue) OVER (ORDER BY month)", "NULL.", ["There is no previous row."], "LAG(revenue, 1, 0)", "Returns NULL unless a 3rd default argument is provided."),
    ex("m10-l2-ex2", "fix", "Add PARTITION BY", "Fix this LEAD query so it doesn't compare across different customers.", "SELECT customer_id, order_date, LEAD(order_date) OVER (ORDER BY order_date) AS next_order FROM orders;", "PARTITION BY customer_id", ["Add PARTITION BY customer_id."], "SELECT customer_id, order_date, LEAD(order_date) OVER (PARTITION BY customer_id ORDER BY order_date) AS next_order FROM orders;", "Keeps LEAD within each customer."),
    ex("m10-l2-ex3", "complete", "MoM growth", "Complete the MoM % change formula.", "ROUND(100.0 * (rev - ___(rev) OVER (ORDER BY month)) / NULLIF(___(rev) OVER (ORDER BY month), 0), 2)", "LAG", ["Use LAG(rev)."], "ROUND(100.0 * (rev - LAG(rev) OVER (ORDER BY month)) / NULLIF(LAG(rev) OVER (ORDER BY month), 0), 2)", "Computes % change safely."),
    ex("m10-l2-ex4", "build", "Days until next order", "In PostgreSQL/Oracle, compute LEAD(order_date) - order_date per customer.", "SELECT customer_id, order_date, ___ - order_date AS days_to_next FROM orders;", "LEAD(order_date) OVER (PARTITION BY customer_id ORDER BY order_date)", ["Subtract order_date from LEAD(order_date)."], "SELECT customer_id, order_date, LEAD(order_date) OVER (PARTITION BY customer_id ORDER BY order_date) - order_date AS days_to_next FROM orders;", "Last order per customer is NULL."),
    ex("m10-l2-ex5", "build", "2-period LAG", "Compare current month revenue to 2 months ago.", "SELECT month, revenue, LAG(revenue, ___) OVER (ORDER BY month) AS two_months_ago FROM monthly;", "2", ["Pass 2 as the offset."], "SELECT month, revenue, LAG(revenue, 2) OVER (ORDER BY month) AS two_months_ago FROM monthly;", "Offset 2 looks back 2 rows."),
    ex("m10-l2-ex6", "challenge", "Default 0 in LAG", "Pass 0 as the default when LAG has no previous row.", "LAG(revenue, 1, ___) OVER (ORDER BY month)", "0", ["3rd argument is the default value."], "LAG(revenue, 1, 0) OVER (ORDER BY month)", "Replaces NULL with 0 on the first row."),
  ],
  takeaways: ["Use LAG() for previous-row comparisons and LEAD() for next-row lookaheads."],
  next: { id: "m10-moving-averages-frames", label: "Lesson 3: Moving averages and ROWS vs RANGE", connection: "Smooth noisy daily metrics with a 7-day moving average." },
});
