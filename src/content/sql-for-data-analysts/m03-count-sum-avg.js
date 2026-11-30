import { lesson, part, p, sql, warn, ex } from "./_kit.js";

export default lesson({
  id: "m03-count-sum-avg",
  number: 9,
  module: 3,
  title: "COUNT, SUM, AVG, and NULLs",
  subtitle: "Headline KPIs, COUNT(*) vs COUNT(col), and COUNT(DISTINCT).",
  minutes: 15,
  introduction: "Leadership asks for total orders, total revenue, and unique customers. Standard aggregates work identically across PostgreSQL, MySQL, and Oracle—but NULLs can silently skew COUNT and AVG.",
  objectives: [
    "Distinguish COUNT(*) from COUNT(column) and COUNT(DISTINCT column)",
    "Compute SUM, AVG, MIN, and MAX",
    "Understand why AVG ignores NULLs",
  ],
  parts: [
    part("aggregates", "Aggregates", "1. Headline KPIs", [
      p("COUNT(*) counts every row; COUNT(col) skips NULLs; COUNT(DISTINCT col) counts unique non-NULL values:"),
      sql(
`SELECT COUNT(*) AS total_orders,
       COUNT(discount_code) AS orders_with_code,
       COUNT(DISTINCT customer_id) AS unique_customers,
       SUM(order_total) AS revenue,
       ROUND(AVG(order_total), 2) AS avg_order_value
FROM orders;`,
      ),
    ]),
  ],
  mistakes: [
    warn("AVG skips NULLs", "AVG(discount_amount) divides by the count of non-NULL rows, not total rows. If NULL means 0, wrap it in COALESCE(discount_amount, 0) before averaging."),
  ],
  exercises: [
    ex("m03-l1-ex1", "predict", "COUNT(*) vs COUNT(col)", "If orders has 100 rows and 40 have NULL discount_code, what does COUNT(discount_code) return?", "SELECT COUNT(discount_code) FROM orders;", "60", ["COUNT(col) skips NULLs."], "SELECT COUNT(discount_code) FROM orders;", "Only the 60 non-NULL rows are counted."),
    ex("m03-l1-ex2", "fix", "Unique customers", "Fix this query so it counts unique customers instead of total orders.", "SELECT COUNT(customer_id) AS unique_customers FROM orders;", "COUNT(DISTINCT customer_id)", ["Add DISTINCT inside COUNT(...)."], "SELECT COUNT(DISTINCT customer_id) AS unique_customers FROM orders;", "COUNT(DISTINCT ...) counts each customer once."),
    ex("m03-l1-ex3", "complete", "Total revenue", "Complete the query to return order count and total revenue.", "SELECT COUNT(*) AS orders, ___(order_total) AS revenue FROM orders;", "SUM", ["Use SUM(order_total)."], "SELECT COUNT(*) AS orders, SUM(order_total) AS revenue FROM orders;", "SUM adds all non-NULL order_total values."),
    ex("m03-l1-ex4", "build", "Min and max price", "Return the lowest and highest list_price in products.", "SELECT ___ FROM products;", "MIN(list_price), MAX(list_price)", ["Use MIN and MAX."], "SELECT MIN(list_price) AS min_price, MAX(list_price) AS max_price FROM products;", "Returns the price range."),
    ex("m03-l1-ex5", "build", "Average including NULLs as 0", "Compute average discount_amount treating NULLs as 0.", "SELECT AVG(___) FROM orders;", "COALESCE(discount_amount, 0)", ["Wrap discount_amount in COALESCE(..., 0)."], "SELECT AVG(COALESCE(discount_amount, 0)) AS avg_discount FROM orders;", "COALESCE ensures NULLs count as 0 in the average."),
    ex("m03-l1-ex6", "challenge", "Reconcile AOV", "Compute AOV as SUM(order_total) / NULLIF(COUNT(*), 0) rounded to 2 decimals.", "SELECT ___ AS aov FROM orders;", "ROUND(SUM(order_total) / NULLIF(COUNT(*), 0), 2)", ["Guard COUNT(*) with NULLIF(..., 0)."], "SELECT ROUND(SUM(order_total) / NULLIF(COUNT(*), 0), 2) AS aov FROM orders;", "Safe against empty tables."),
  ],
  takeaways: [
    "COUNT(*) counts rows; COUNT(col) skips NULLs; COUNT(DISTINCT col) counts unique values.",
    "Use COALESCE(col, 0) inside AVG when NULL represents zero.",
  ],
  next: { id: "m03-group-by-having", label: "Lesson 2: GROUP BY and HAVING", connection: "Break metrics down by category and filter aggregated groups." },
});
