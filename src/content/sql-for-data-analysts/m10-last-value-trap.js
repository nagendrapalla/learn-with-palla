import { lesson, part, p, sql, warn, ex } from "./_kit.js";

export default lesson({
  id: "m10-last-value-trap",
  number: 36,
  module: 10,
  title: "FIRST_VALUE and the LAST_VALUE trap",
  subtitle: "Why LAST_VALUE returns the current row by default and how to fix it.",
  minutes: 15,
  introduction: "FIRST_VALUE() works as expected out of the box, but LAST_VALUE() surprises almost everyone: because the default frame ends at CURRENT ROW, LAST_VALUE() returns the current row unless you add ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING.",
  objectives: ["Use FIRST_VALUE() to attach the first value in a partition", "Fix LAST_VALUE() with UNBOUNDED FOLLOWING"],
  parts: [
    part("last-value", "LAST_VALUE trap", "1. Fixing LAST_VALUE", [
      p("Always specify UNBOUNDED FOLLOWING for LAST_VALUE:"),
      sql("SELECT customer_id,\n       order_date,\n       order_total,\n       FIRST_VALUE(order_total) OVER (PARTITION BY customer_id ORDER BY order_date, order_id) AS first_order_total,\n       LAST_VALUE(order_total) OVER (\n         PARTITION BY customer_id\n         ORDER BY order_date, order_id\n         ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING\n       ) AS latest_order_total\nFROM orders;"),
    ]),
  ],
  mistakes: [warn("Forgetting UNBOUNDED FOLLOWING", "Without ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING, LAST_VALUE() only looks up to CURRENT ROW.")],
  exercises: [
    ex("m10-l4-ex1", "predict", "Default LAST_VALUE", "What does LAST_VALUE(order_total) OVER (ORDER BY order_date) return?", "LAST_VALUE(order_total) OVER (ORDER BY order_date)", "The current row's order_total (or last tied row).", ["Default frame ends at CURRENT ROW."], "ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING", "Add UNBOUNDED FOLLOWING."),
    ex("m10-l4-ex2", "fix", "Fix LAST_VALUE", "Fix this query so it returns the true last order_total per customer.", "LAST_VALUE(order_total) OVER (PARTITION BY customer_id ORDER BY order_date)", "ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING", ["Add the full-partition frame."], "LAST_VALUE(order_total) OVER (PARTITION BY customer_id ORDER BY order_date ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING)", "Scans to the end of the partition."),
    ex("m10-l4-ex3", "complete", "First order date", "Attach each customer's first order_date using FIRST_VALUE.", "___(order_date) OVER (PARTITION BY customer_id ORDER BY order_date) AS first_order", "FIRST_VALUE", ["Use FIRST_VALUE."], "FIRST_VALUE(order_date) OVER (PARTITION BY customer_id ORDER BY order_date) AS first_order", "Returns the earliest order_date."),
    ex("m10-l4-ex4", "build", "Compare to first order", "Show order_total - FIRST_VALUE(order_total) OVER (PARTITION BY customer_id ORDER BY order_date, order_id).", "SELECT order_id, order_total - ___ AS diff_from_first FROM orders;", "FIRST_VALUE(order_total) OVER (PARTITION BY customer_id ORDER BY order_date, order_id)", ["Subtract FIRST_VALUE."], "SELECT order_id, order_total - FIRST_VALUE(order_total) OVER (PARTITION BY customer_id ORDER BY order_date, order_id) AS diff_from_first FROM orders;", "Compares each order to the customer's first order."),
    ex("m10-l4-ex5", "build", "Latest status per customer", "Get the latest order status per customer using LAST_VALUE.", "LAST_VALUE(status) OVER (PARTITION BY customer_id ORDER BY order_date, order_id ___)", "ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING", ["Include UNBOUNDED FOLLOWING."], "LAST_VALUE(status) OVER (PARTITION BY customer_id ORDER BY order_date, order_id ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING)", "Returns the final status."),
    ex("m10-l4-ex6", "challenge", "Alternative to LAST_VALUE", "How can you get the last value using FIRST_VALUE without a frame clause?", "FIRST_VALUE(order_total) OVER (PARTITION BY customer_id ORDER BY order_date DESC, order_id DESC)", "Reverse the ORDER BY to DESC and use FIRST_VALUE().", ["FIRST_VALUE doesn't need UNBOUNDED FOLLOWING."], "FIRST_VALUE(order_total) OVER (PARTITION BY customer_id ORDER BY order_date DESC, order_id DESC)", "Clean trick."),
  ],
  takeaways: ["Always pair LAST_VALUE() with ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING."],
  next: { id: "m10-review", label: "Module 10 review", connection: "Recap Module 10 and take the 15-question quiz." },
});
