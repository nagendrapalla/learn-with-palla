import { lesson, part, p, sql, warn, ex } from "./_kit.js";

export default lesson({
  id: "m09-ntile-deciles",
  number: 32,
  module: 9,
  title: "NTILE and customer deciles",
  subtitle: "Bucketing customers into quartiles, quintiles, and deciles.",
  minutes: 15,
  introduction: "NTILE(N) divides an ordered partition into N roughly equal-sized buckets—ideal for customer deciles (NTILE(10)) or RFM 1–5 scoring (NTILE(5)).",
  objectives: ["Bucket rows with NTILE(N)", "Compute revenue share of the top decile"],
  parts: [
    part("ntile", "NTILE", "1. Customer revenue deciles", [
      p("Standard SQL across PostgreSQL, MySQL 8.0+, and Oracle:"),
      sql("WITH cust AS (\n  SELECT customer_id, SUM(order_total) AS revenue\n  FROM orders\n  GROUP BY customer_id\n),\ndeciles AS (\n  SELECT customer_id,\n         revenue,\n         NTILE(10) OVER (ORDER BY revenue DESC) AS decile\n  FROM cust\n)\nSELECT decile,\n       COUNT(*) AS customers,\n       SUM(revenue) AS revenue\nFROM deciles\nGROUP BY decile\nORDER BY decile;"),
    ]),
  ],
  mistakes: [warn("NTILE splits ties arbitrarily", "If many customers have the exact same revenue at a bucket boundary, NTILE may place tied customers in adjacent buckets.")],
  exercises: [
    ex("m09-l4-ex1", "predict", "NTILE(4) on 10 rows", "How does NTILE(4) distribute 10 rows?", "NTILE(4) OVER (ORDER BY x)", "3, 3, 2, 2 (earlier buckets get the extra rows).", ["10 / 4 = 2 remainder 2."], "3, 3, 2, 2", "Remainder rows go to the first buckets."),
    ex("m09-l4-ex2", "fix", "Order inside NTILE", "Fix this NTILE so decile 1 is the highest-spending customers.", "NTILE(10) OVER (ORDER BY revenue ASC)", "ORDER BY revenue DESC", ["Use DESC for top spenders in decile 1."], "NTILE(10) OVER (ORDER BY revenue DESC)", "Decile 1 = top 10% spenders."),
    ex("m09-l4-ex3", "complete", "Quartiles", "Divide products into 4 price quartiles.", "SELECT product_name, list_price, ___(4) OVER (ORDER BY list_price) AS quartile FROM products;", "NTILE", ["Use NTILE(4)."], "SELECT product_name, list_price, NTILE(4) OVER (ORDER BY list_price) AS quartile FROM products;", "Creates 4 price quartiles."),
    ex("m09-l4-ex4", "build", "RFM 1-5 bucket", "Score customers 1–5 on frequency (order count), 5 = highest.", "NTILE(5) OVER (ORDER BY orders ___)", "ASC", ["ORDER BY orders ASC puts lowest in 1 and highest in 5."], "NTILE(5) OVER (ORDER BY orders ASC) AS f_score", "5 = most frequent."),
    ex("m09-l4-ex5", "build", "Top decile revenue", "Filter deciles to decile = 1.", "SELECT SUM(revenue) FROM deciles WHERE ___;", "decile = 1", ["Filter decile = 1."], "SELECT SUM(revenue) AS top_decile_rev FROM deciles WHERE decile = 1;", "Measures top-10% revenue."),
    ex("m09-l4-ex6", "challenge", "Decile share of total", "Compute each decile's share of total revenue.", "SUM(revenue) / SUM(SUM(revenue)) OVER ()", "Share per decile", ["Divide decile sum by grand total window."], "SELECT decile, SUM(revenue) AS rev, ROUND(100.0 * SUM(revenue) / SUM(SUM(revenue)) OVER (), 2) AS pct FROM deciles GROUP BY decile ORDER BY decile;", "Shows revenue concentration."),
  ],
  takeaways: ["NTILE(N) creates N equal-sized buckets for deciles and RFM scoring."],
  next: { id: "m09-review", label: "Module 9 review", connection: "Recap Module 9 and take the 15-question quiz." },
});
