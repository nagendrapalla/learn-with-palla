import { lesson, part, p, sql, warn, ex } from "./_kit.js";

export default lesson({
  id: "m09-over-partition-by",
  number: 37,
  module: 9,
  title: "OVER (PARTITION BY ...) and share of total",
  subtitle: "Computing group totals alongside individual rows.",
  minutes: 15,
  introduction: "Finance wants each order's share of that customer's total spend. SUM(order_total) OVER (PARTITION BY customer_id) attaches the customer total to every order row.",
  objectives: ["Use OVER (PARTITION BY ...)", "Compute share of partition total"],
  parts: [
    part("partition", "OVER (PARTITION BY)", "1. Share of customer total", [
      p("Standard SQL across PostgreSQL, MySQL 8.0+, and Oracle:"),
      sql("SELECT order_id,\n       customer_id,\n       order_total,\n       ROUND(order_total / NULLIF(SUM(order_total) OVER (PARTITION BY customer_id), 0), 4) AS share\nFROM orders;"),
    ]),
  ],
  mistakes: [warn("Filtering window functions in WHERE", "WHERE runs before window functions. Wrap the window query in a CTE and filter in the outer SELECT.")],
  exercises: [
    ex("m09-l1-ex1", "predict", "Empty OVER()", "What does SUM(order_total) OVER () compute?", "SELECT order_id, SUM(order_total) OVER () FROM orders;", "The grand total across all rows.", ["Empty () means one partition for the whole result set."], "SELECT order_id, SUM(order_total) OVER () AS grand_total FROM orders;", "OVER () computes over the entire table."),
    ex("m09-l1-ex2", "fix", "Filter window in CTE", "Fix this query that puts a window function in WHERE.", "SELECT order_id FROM orders WHERE SUM(order_total) OVER (PARTITION BY customer_id) > 500;", "Use a CTE", ["Compute the window in a CTE, then filter."], "WITH t AS (SELECT order_id, SUM(order_total) OVER (PARTITION BY customer_id) AS cust_total FROM orders) SELECT order_id FROM t WHERE cust_total > 500;", "Window functions are evaluated after WHERE."),
    ex("m09-l1-ex3", "complete", "Partition by category", "Compute each product's share of its category's total list_price.", "SELECT product_name, list_price / SUM(list_price) OVER (___ category) AS share FROM products;", "PARTITION BY", ["Use PARTITION BY category."], "SELECT product_name, list_price / SUM(list_price) OVER (PARTITION BY category) AS share FROM products;", "Partitions by category."),
    ex("m09-l1-ex4", "build", "Order count per customer", "Attach total_orders per customer to every order row.", "SELECT order_id, customer_id, COUNT(*) OVER (___) AS total_orders FROM orders;", "PARTITION BY customer_id", ["Partition by customer_id."], "SELECT order_id, customer_id, COUNT(*) OVER (PARTITION BY customer_id) AS total_orders FROM orders;", "Counts orders per customer without collapsing rows."),
    ex("m09-l1-ex5", "build", "Difference from category avg", "Show list_price - AVG(list_price) OVER (PARTITION BY category).", "SELECT product_name, category, list_price - ___ AS diff FROM products;", "AVG(list_price) OVER (PARTITION BY category)", ["Subtract the partitioned average."], "SELECT product_name, category, ROUND(list_price - AVG(list_price) OVER (PARTITION BY category), 2) AS diff FROM products;", "Compares each product to its category average."),
    ex("m09-l1-ex6", "challenge", "Shares sum to 1", "What do the shares of all orders for one customer sum to?", "SUM(order_total / SUM(order_total) OVER (PARTITION BY customer_id))", "1.0 (100%).", ["Each order's share is part / whole."], "SUM(share) = 1", "Partition shares always sum to 1."),
  ],
  takeaways: ["OVER (PARTITION BY ...) computes aggregates without collapsing rows."],
  next: { id: "m09-row-number-dedupe", label: "Lesson 2: ROW_NUMBER() and deduplication", connection: "Pick the latest row per group and remove duplicates." },
});
