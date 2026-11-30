import { lesson, part, p, sql, warn, ex } from "./_kit.js";

export default lesson({
  id: "m09-rank-dense-rank",
  number: 31,
  module: 9,
  title: "RANK vs DENSE_RANK (Top-N per group)",
  subtitle: "Comparing how ROW_NUMBER, RANK, and DENSE_RANK handle ties.",
  minutes: 15,
  introduction: "When two products tie for 2nd place in a category, ROW_NUMBER gives 2 and 3; RANK gives 2, 2, then 4 (skipping 3); DENSE_RANK gives 2, 2, then 3 (no gaps).",
  objectives: ["Distinguish ROW_NUMBER, RANK, and DENSE_RANK", "Write Top-3 per category queries"],
  parts: [
    part("rank", "RANK vs DENSE_RANK", "1. Top 3 products per category", [
      p("Choose RANK or DENSE_RANK when ties should share the same rank:"),
      sql("WITH ranked AS (\n  SELECT p.category,\n         p.product_name,\n         SUM(oi.line_total) AS revenue,\n         DENSE_RANK() OVER (PARTITION BY p.category ORDER BY SUM(oi.line_total) DESC) AS dr\n  FROM order_items oi\n  JOIN products p ON p.product_id = oi.product_id\n  GROUP BY p.category, p.product_name\n)\nSELECT category, product_name, revenue, dr\nFROM ranked\nWHERE dr <= 3;"),
    ]),
  ],
  mistakes: [warn("Using ROW_NUMBER when ties matter", "ROW_NUMBER arbitrarily drops one of the tied items at the Top-N cutoff.")],
  exercises: [
    ex("m09-l3-ex1", "predict", "RANK vs DENSE_RANK", "For values [100, 90, 90, 80], what does RANK() return?", "RANK() OVER (ORDER BY val DESC)", "1, 2, 2, 4.", ["RANK leaves a gap after ties."], "1, 2, 2, 4", "Skips 3."),
    ex("m09-l3-ex2", "fix", "Include tied 2nd place", "Fix this query so tied 2nd-highest products are both returned.", "WITH r AS (SELECT *, ROW_NUMBER() OVER (PARTITION BY category ORDER BY revenue DESC) AS rn FROM cat_rev) SELECT * FROM r WHERE rn = 2;", "DENSE_RANK()", ["Use DENSE_RANK() = 2."], "WITH r AS (SELECT *, DENSE_RANK() OVER (PARTITION BY category ORDER BY revenue DESC) AS dr FROM cat_rev) SELECT * FROM r WHERE dr = 2;", "DENSE_RANK() keeps all tied 2nd-place products."),
    ex("m09-l3-ex3", "complete", "Top 3 per state", "Complete the Top-3 customers per state query.", "WITH r AS (SELECT state, customer_id, spend, ___() OVER (PARTITION BY state ORDER BY spend DESC) AS dr FROM cust_spend) SELECT * FROM r WHERE dr <= 3;", "DENSE_RANK", ["Use DENSE_RANK."], "WITH r AS (SELECT state, customer_id, spend, DENSE_RANK() OVER (PARTITION BY state ORDER BY spend DESC) AS dr FROM cust_spend) SELECT * FROM r WHERE dr <= 3;", "Keeps top 3 spend tiers per state."),
    ex("m09-l3-ex4", "build", "Second highest per category", "Return the 2nd highest revenue product per category using DENSE_RANK.", "WITH r AS (SELECT category, product_name, DENSE_RANK() OVER (PARTITION BY category ORDER BY revenue DESC) AS dr FROM prod_rev) SELECT * FROM r WHERE ___;", "dr = 2", ["Filter dr = 2."], "WITH r AS (SELECT category, product_name, DENSE_RANK() OVER (PARTITION BY category ORDER BY revenue DESC) AS dr FROM prod_rev) SELECT * FROM r WHERE dr = 2;", "Returns 2nd highest per category."),
    ex("m09-l3-ex5", "build", "Compare all 3 functions", "Select ROW_NUMBER(), RANK(), and DENSE_RANK() on list_price DESC.", "SELECT product_name, list_price, ROW_NUMBER() OVER (ORDER BY list_price DESC) AS rn, RANK() OVER (ORDER BY list_price DESC) AS rnk, DENSE_RANK() OVER (ORDER BY list_price DESC) AS dr FROM products;", "All 3 ranks", ["Run all three side by side."], "SELECT product_name, list_price, ROW_NUMBER() OVER (ORDER BY list_price DESC) AS rn, RANK() OVER (ORDER BY list_price DESC) AS rnk, DENSE_RANK() OVER (ORDER BY list_price DESC) AS dr FROM products;", "Shows tie differences clearly."),
    ex("m09-l3-ex6", "challenge", "Window after GROUP BY", "Why can we use SUM(oi.line_total) inside OVER (ORDER BY SUM(oi.line_total) DESC) in the same SELECT?", "GROUP BY p.category, p.product_name", "Window functions run after GROUP BY, so aggregates are already computed.", ["SQL order: FROM -> WHERE -> GROUP BY -> HAVING -> WINDOW -> SELECT."], "DENSE_RANK() OVER (PARTITION BY p.category ORDER BY SUM(oi.line_total) DESC)", "Aggregates are available to window functions."),
  ],
  takeaways: ["Use DENSE_RANK() for Top-N when ties should not leave gaps."],
  next: { id: "m09-ntile-deciles", label: "Lesson 4: NTILE and customer deciles", connection: "Bucket customers into equal-sized quantiles." },
});
