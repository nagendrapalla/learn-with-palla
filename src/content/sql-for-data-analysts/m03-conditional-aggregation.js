import { lesson, part, p, sqlTabs, warn, ex } from "./_kit.js";

export default lesson({
  id: "m03-conditional-aggregation",
  number: 11,
  module: 3,
  title: "Conditional aggregation and pivoting",
  subtitle: "FILTER (WHERE ...) in PostgreSQL vs CASE WHEN in MySQL and Oracle.",
  minutes: 15,
  introduction: "Finance wants delivered revenue and cancelled revenue side-by-side in one row, or payment methods pivoted into columns. PostgreSQL offers FILTER (WHERE ...), while MySQL and Oracle use CASE WHEN inside SUM/COUNT.",
  objectives: [
    "Compute conditional sums and counts in one pass",
    "Use FILTER (WHERE ...) in PostgreSQL and CASE WHEN in MySQL/Oracle",
    "Pivot categorical values into columns",
  ],
  parts: [
    part("cond-agg", "Conditional agg", "1. Delivered vs cancelled revenue", [
      p("Conditional aggregation avoids scanning the table twice:"),
      sqlTabs(
        { type: "code", lang: "sql", code: "SELECT SUM(order_total) FILTER (WHERE status = 'delivered') AS delivered_revenue,\n       SUM(order_total) FILTER (WHERE status = 'cancelled') AS cancelled_revenue\nFROM orders;" },
        { type: "code", lang: "sql", code: "SELECT SUM(CASE WHEN status = 'delivered' THEN order_total ELSE 0 END) AS delivered_revenue,\n       SUM(CASE WHEN status = 'cancelled' THEN order_total ELSE 0 END) AS cancelled_revenue\nFROM orders;" },
        { type: "code", lang: "sql", code: "SELECT SUM(CASE WHEN status = 'delivered' THEN order_total ELSE 0 END) AS delivered_revenue,\n       SUM(CASE WHEN status = 'cancelled' THEN order_total ELSE 0 END) AS cancelled_revenue\nFROM orders;" },
      ),
    ]),
  ],
  mistakes: [
    warn("COUNT(CASE WHEN ... THEN 1 ELSE 0 END)", "COUNT counts 0! For conditional COUNT with CASE, omit ELSE (so non-matching rows are NULL and skipped) or use SUM(CASE WHEN ... THEN 1 ELSE 0 END)."),
  ],
  exercises: [
    ex("m03-l3-ex1", "predict", "COUNT with ELSE 0", "What is wrong with COUNT(CASE WHEN status = 'shipped' THEN 1 ELSE 0 END)?", "SELECT COUNT(CASE WHEN status = 'shipped' THEN 1 ELSE 0 END) FROM orders;", "COUNT counts 0 as a non-NULL value, so it counts every row.", ["Use SUM(...) or omit ELSE 0."], "SELECT SUM(CASE WHEN status = 'shipped' THEN 1 ELSE 0 END) FROM orders;", "SUM adds 1s and 0s; COUNT skips only NULLs."),
    ex("m03-l3-ex2", "fix", "Portable conditional sum", "Rewrite this PostgreSQL FILTER query so it works in MySQL and Oracle too.", "SELECT SUM(order_total) FILTER (WHERE status = 'delivered') FROM orders;", "SUM(CASE WHEN status = 'delivered' THEN order_total ELSE 0 END)", ["Use CASE WHEN inside SUM."], "SELECT SUM(CASE WHEN status = 'delivered' THEN order_total ELSE 0 END) AS delivered_revenue FROM orders;", "CASE inside SUM works in PostgreSQL, MySQL, and Oracle."),
    ex("m03-l3-ex3", "complete", "PostgreSQL FILTER", "Complete the PostgreSQL query to count shipped orders.", "SELECT COUNT(*) ___ (WHERE status = 'shipped') AS shipped_orders FROM orders;", "FILTER", ["Use FILTER (WHERE ...)."], "SELECT COUNT(*) FILTER (WHERE status = 'shipped') AS shipped_orders FROM orders;", "FILTER is clean and readable in PostgreSQL."),
    ex("m03-l3-ex4", "build", "Pivot payment methods", "Count card vs upi orders in one row using portable CASE.", "SELECT ___ AS card_orders, ___ AS upi_orders FROM orders;", "SUM(CASE WHEN payment_method = 'card' ...)", ["Use SUM(CASE WHEN payment_method = '...' THEN 1 ELSE 0 END)."], "SELECT SUM(CASE WHEN payment_method = 'card' THEN 1 ELSE 0 END) AS card_orders,\n       SUM(CASE WHEN payment_method = 'upi' THEN 1 ELSE 0 END) AS upi_orders\nFROM orders;", "Pivots payment methods into columns."),
    ex("m03-l3-ex5", "build", "Channel breakdown", "Count organic vs paid customers per state.", "SELECT state, ___ FROM customers GROUP BY state;", "SUM(CASE WHEN channel = 'organic' ...)", ["Group by state and use conditional SUM."], "SELECT state,\n       SUM(CASE WHEN channel = 'organic' THEN 1 ELSE 0 END) AS organic,\n       SUM(CASE WHEN channel = 'paid' THEN 1 ELSE 0 END) AS paid\nFROM customers\nGROUP BY state;", "Produces one row per state with channel columns."),
    ex("m03-l3-ex6", "challenge", "Delivered share of revenue", "Compute delivered_revenue / NULLIF(SUM(order_total), 0) in one pass.", "SELECT ___ AS delivered_share FROM orders;", "SUM(CASE WHEN status = 'delivered' THEN order_total ELSE 0 END) / NULLIF(SUM(order_total), 0)", ["Combine conditional SUM with NULLIF(SUM(order_total), 0)."], "SELECT ROUND(100.0 * SUM(CASE WHEN status = 'delivered' THEN order_total ELSE 0 END) / NULLIF(SUM(order_total), 0), 2) AS delivered_pct FROM orders;", "Computes the percentage in a single table scan."),
  ],
  takeaways: [
    "Use FILTER (WHERE ...) in PostgreSQL or SUM(CASE WHEN ... THEN val ELSE 0 END) everywhere.",
    "Never use ELSE 0 inside COUNT(CASE ...); use SUM instead.",
  ],
  next: { id: "m03-grouping-sets-rollup", label: "Lesson 4: Subtotals with ROLLUP", connection: "Add subtotal and grand-total rows in one query." },
});
