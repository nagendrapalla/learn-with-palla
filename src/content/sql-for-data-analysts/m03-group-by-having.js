import { lesson, part, p, sql, warn, ex } from "./_kit.js";

export default lesson({
  id: "m03-group-by-having",
  number: 10,
  module: 3,
  title: "GROUP BY and HAVING",
  subtitle: "Grouping by one or more columns and filtering aggregated results.",
  minutes: 15,
  introduction: "GROUP BY collapses rows into one summary row per group. HAVING filters those groups after aggregation, whereas WHERE filters individual rows before aggregation.",
  objectives: [
    "Group by one or more columns",
    "Filter groups with HAVING vs filtering rows with WHERE",
    "Follow the ONLY_FULL_GROUP_BY rule across PostgreSQL, MySQL, and Oracle",
  ],
  parts: [
    part("group-by", "GROUP BY", "1. Grouping and HAVING", [
      p("Every non-aggregated column in SELECT must appear in GROUP BY. Use WHERE for row-level filters and HAVING for aggregate filters:"),
      sql(
`SELECT customer_id,
       COUNT(*) AS orders,
       SUM(order_total) AS total_spent
FROM orders
WHERE status = 'shipped'
GROUP BY customer_id
HAVING COUNT(*) > 5
ORDER BY total_spent DESC;`,
      ),
    ]),
  ],
  mistakes: [
    warn("Filtering aggregates in WHERE", "WHERE COUNT(*) > 5 is a syntax error in all three dialects. Row filters go in WHERE; aggregate filters go in HAVING."),
  ],
  exercises: [
    ex("m03-l2-ex1", "predict", "Execution order", "Which runs first: WHERE or HAVING?", "SELECT customer_id, COUNT(*) FROM orders WHERE status = 'shipped' GROUP BY customer_id HAVING COUNT(*) > 5;", "WHERE runs before GROUP BY; HAVING runs after GROUP BY.", ["Row filtering happens before grouping."], "SELECT customer_id, COUNT(*) FROM orders WHERE status = 'shipped' GROUP BY customer_id HAVING COUNT(*) > 5;", "WHERE filters rows first, then GROUP BY groups them, then HAVING filters groups."),
    ex("m03-l2-ex2", "fix", "Move aggregate to HAVING", "Fix this broken query that puts COUNT(*) in WHERE.", "SELECT customer_id, COUNT(*) AS orders FROM orders WHERE COUNT(*) > 5 GROUP BY customer_id;", "HAVING COUNT(*) > 5", ["Move COUNT(*) > 5 to HAVING after GROUP BY."], "SELECT customer_id, COUNT(*) AS orders FROM orders GROUP BY customer_id HAVING COUNT(*) > 5;", "HAVING filters aggregated groups."),
    ex("m03-l2-ex3", "complete", "Group by state and channel", "Complete the query to count customers by state and channel.", "SELECT state, channel, COUNT(*) AS customers\nFROM customers\nGROUP BY ___;", "state, channel", ["Include both non-aggregated columns in GROUP BY."], "SELECT state, channel, COUNT(*) AS customers\nFROM customers\nGROUP BY state, channel;", "Every non-aggregated SELECT column must be in GROUP BY."),
    ex("m03-l2-ex4", "build", "High-revenue categories", "List categories in products with average list_price > 100.", "SELECT category, AVG(list_price) AS avg_price FROM products GROUP BY category ___;", "HAVING AVG(list_price) > 100", ["Use HAVING AVG(list_price) > 100."], "SELECT category, AVG(list_price) AS avg_price FROM products GROUP BY category HAVING AVG(list_price) > 100;", "Filters categories by their average price."),
    ex("m03-l2-ex5", "build", "Frequent buyers", "Find customer_id and order count for customers with > 5 shipped orders.", "SELECT customer_id, COUNT(*) AS orders FROM orders WHERE ___ GROUP BY customer_id HAVING ___;", "status = 'shipped' ... COUNT(*) > 5", ["Combine WHERE status = 'shipped' with HAVING COUNT(*) > 5."], "SELECT customer_id, COUNT(*) AS orders FROM orders WHERE status = 'shipped' GROUP BY customer_id HAVING COUNT(*) > 5;", "Filters shipped orders first, then keeps frequent buyers."),
    ex("m03-l2-ex6", "challenge", "No alias in HAVING", "Why can't you write HAVING orders > 5 in PostgreSQL and Oracle?", "SELECT customer_id, COUNT(*) AS orders FROM orders GROUP BY customer_id HAVING orders > 5;", "HAVING is evaluated before SELECT, so the alias orders does not exist yet.", ["Repeat COUNT(*) > 5 in HAVING."], "SELECT customer_id, COUNT(*) AS orders FROM orders GROUP BY customer_id HAVING COUNT(*) > 5;", "Repeating the aggregate expression works in all three dialects."),
  ],
  takeaways: [
    "WHERE filters rows before grouping; HAVING filters groups after grouping.",
    "Every non-aggregated column in SELECT must be in GROUP BY.",
  ],
  next: { id: "m03-conditional-aggregation", label: "Lesson 3: Conditional aggregation and pivoting", connection: "Compare delivered vs cancelled revenue in a single row." },
});
