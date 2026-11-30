import { lesson, part, p, sql, warn, ex } from "./_kit.js";

export default lesson({
  id: "m10-running-totals",
  number: 41,
  module: 10,
  title: "Running totals and cumulative revenue",
  subtitle: "Using SUM() OVER (ORDER BY ...) for cumulative metrics.",
  minutes: 15,
  introduction: "Adding ORDER BY inside OVER() turns an aggregate into a running calculation. Use ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW so tied dates don't double-count.",
  objectives: ["Compute cumulative daily revenue", "Use ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW"],
  parts: [
    part("running", "Running sum", "1. Cumulative daily revenue", [
      p("Standard SQL across PostgreSQL, MySQL 8.0+, and Oracle:"),
      sql("WITH daily AS (\n  SELECT order_date AS day, SUM(order_total) AS revenue\n  FROM orders\n  GROUP BY order_date\n)\nSELECT day,\n       revenue,\n       SUM(revenue) OVER (ORDER BY day ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS running_revenue\nFROM daily\nORDER BY day;"),
    ]),
  ],
  mistakes: [warn("Default RANGE frame on ties", "Without ROWS BETWEEN, SQL defaults to RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW, which groups tied ORDER BY values together.")],
  exercises: [
    ex("m10-l1-ex1", "predict", "Final running total", "What does the last row's running_revenue equal?", "SUM(revenue) OVER (ORDER BY day ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW)", "Total revenue across all days.", ["Cumulative sum reaches the grand total on the final row."], "SUM(revenue) OVER (...)", "Reconciles to SUM(order_total)."),
    ex("m10-l1-ex2", "fix", "Avoid tie double-counting", "Fix this running total so tied dates don't get the same cumulative sum.", "SUM(amount) OVER (ORDER BY txn_date)", "ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW", ["Add ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW and a tie-breaker."], "SUM(amount) OVER (ORDER BY txn_date, txn_id ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW)", "ROWS counts row-by-row."),
    ex("m10-l1-ex3", "complete", "Partitioned running balance", "Compute running balance per account_id.", "SUM(signed_amount) OVER (___ account_id ORDER BY txn_date, txn_id ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW)", "PARTITION BY", ["Partition by account_id."], "SUM(signed_amount) OVER (PARTITION BY account_id ORDER BY txn_date, txn_id ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW)", "Resets running balance for each account."),
    ex("m10-l1-ex4", "build", "Cumulative orders", "Compute running order count by day.", "SELECT day, daily_orders, SUM(daily_orders) OVER (ORDER BY day ___) AS running_orders FROM daily;", "ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW", ["Use ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW."], "SELECT day, daily_orders, SUM(daily_orders) OVER (ORDER BY day ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS running_orders FROM daily;", "Tracks cumulative orders."),
    ex("m10-l1-ex5", "build", "Cumulative share (Pareto)", "Divide running_revenue by SUM(revenue) OVER () for cumulative share.", "ROUND(SUM(revenue) OVER (ORDER BY revenue DESC ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) / SUM(revenue) OVER (), 4) AS cum_share", "cum_share", ["Order by revenue DESC for Pareto."], "SELECT product_name, revenue, ROUND(SUM(revenue) OVER (ORDER BY revenue DESC ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) / SUM(revenue) OVER (), 4) AS cum_share FROM prod_rev;", "Shows 80/20 Pareto curve."),
    ex("m10-l1-ex6", "challenge", "Reconcile running balance", "How do you verify a running balance query on TrustBank transactions?", "Compare final running_balance to accounts.balance", "The last running_balance per account must equal accounts.balance.", ["Reconcile against the source-of-truth balance."], "WHERE rn = 1", "Always reconcile."),
  ],
  takeaways: ["Use ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW for running totals."],
  next: { id: "m10-lag-lead-growth", label: "Lesson 2: LAG, LEAD, and period-over-period growth", connection: "Compute MoM growth and days between orders." },
});
