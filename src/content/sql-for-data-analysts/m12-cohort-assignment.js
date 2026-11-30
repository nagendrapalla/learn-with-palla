import { lesson, part, p, sqlTabs, warn, ex } from "./_kit.js";

export default lesson({
  id: "m12-cohort-assignment",
  number: 38,
  module: 12,
  title: "Cohort assignment",
  subtitle: "Assigning each customer to their first-order month.",
  minutes: 15,
  introduction: "Cohort analysis groups customers by when they started (their first order month) so you can compare retention fairly across time.",
  objectives: ["Compute MIN(order_date) per customer", "Truncate to cohort_month in PostgreSQL, MySQL, and Oracle"],
  parts: [
    part("cohort", "Cohort month", "1. First-order month per customer", [
      p("One row per customer:"),
      sqlTabs(
        { type: "code", lang: "sql", code: "SELECT customer_id,\n       DATE_TRUNC('month', MIN(order_date))::date AS cohort_month\nFROM orders\nGROUP BY customer_id;" },
        { type: "code", lang: "sql", code: "SELECT customer_id,\n       DATE_FORMAT(MIN(order_date), '%Y-%m-01') AS cohort_month\nFROM orders\nGROUP BY customer_id;" },
        { type: "code", lang: "sql", code: "SELECT customer_id,\n       TRUNC(MIN(order_date), 'MM') AS cohort_month\nFROM orders\nGROUP BY customer_id;" },
      ),
    ]),
  ],
  mistakes: [warn("Using signup_date vs first order_date", "Be explicit whether your cohort is 'signup cohort' or 'first-purchase cohort'—they answer different questions.")],
  exercises: [
    ex("m12-l2-ex1", "predict", "Cohort grain", "How many rows per customer does cohort assignment return?", "GROUP BY customer_id", "Exactly 1 row per customer.", ["Each customer has one first order."], "SELECT customer_id, MIN(order_date) FROM orders GROUP BY customer_id;", "1 row per customer."),
    ex("m12-l2-ex2", "fix", "Truncate MIN(order_date)", "Fix this query so cohort_month is the first day of the month.", "SELECT customer_id, MIN(order_date) AS cohort_month FROM orders GROUP BY customer_id;", "DATE_TRUNC('month', MIN(order_date))", ["Truncate MIN(order_date) to month."], "SELECT customer_id, DATE_TRUNC('month', MIN(order_date))::date AS cohort_month FROM orders GROUP BY customer_id;", "Truncates to month."),
    ex("m12-l2-ex3", "complete", "Cohort size", "Count how many customers belong to each cohort_month.", "WITH cohorts AS (...) SELECT cohort_month, ___(*) AS cohort_size FROM cohorts GROUP BY cohort_month;", "COUNT", ["Use COUNT(*)."], "WITH cohorts AS (SELECT customer_id, DATE_TRUNC('month', MIN(order_date))::date AS cohort_month FROM orders GROUP BY customer_id) SELECT cohort_month, COUNT(*) AS cohort_size FROM cohorts GROUP BY cohort_month ORDER BY cohort_month;", "Gives Month-0 size for each cohort."),
    ex("m12-l2-ex4", "build", "Oracle cohort", "Write cohort assignment in Oracle.", "SELECT customer_id, ___ AS cohort_month FROM orders GROUP BY customer_id;", "TRUNC(MIN(order_date), 'MM')", ["Use TRUNC(MIN(order_date), 'MM')."], "SELECT customer_id, TRUNC(MIN(order_date), 'MM') AS cohort_month FROM orders GROUP BY customer_id;", "Oracle month truncation."),
    ex("m12-l2-ex5", "build", "MySQL cohort", "Write cohort assignment in MySQL.", "SELECT customer_id, ___ AS cohort_month FROM orders GROUP BY customer_id;", "DATE_FORMAT(MIN(order_date), '%Y-%m-01')", ["Use DATE_FORMAT(..., '%Y-%m-01')."], "SELECT customer_id, DATE_FORMAT(MIN(order_date), '%Y-%m-01') AS cohort_month FROM orders GROUP BY customer_id;", "MySQL month truncation."),
    ex("m12-l2-ex6", "challenge", "Filter cancelled orders", "Should cancelled orders count when assigning first-order cohorts?", "WHERE status <> 'cancelled'", "Usually no—exclude cancelled orders before MIN(order_date).", ["Filter in WHERE."], "SELECT customer_id, DATE_TRUNC('month', MIN(order_date))::date AS cohort_month FROM orders WHERE status <> 'cancelled' GROUP BY customer_id;", "Uses first valid order."),
  ],
  takeaways: ["Truncate MIN(order_date) to month for 1-row-per-customer cohort assignment."],
  next: { id: "m12-cohort-retention", label: "Lesson 3: Cohort retention tables and rates", connection: "Build the full Month-0 to Month-N retention table." },
});
