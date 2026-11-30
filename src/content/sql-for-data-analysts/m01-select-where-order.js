import { lesson, part, p, sql, sqlTabs, warn, ex } from "./_kit.js";

export default lesson({
  id: "m01-select-where-order",
  number: 1,
  module: 1,
  title: "SELECT, WHERE, and ORDER BY",
  subtitle: "Selecting columns, filtering rows, and sorting results.",
  minutes: 15,
  introduction: "Marketing wants a mailing list of ShopNova customers in California, sorted with the oldest signups first. This is the bread-and-butter query every analyst writes daily.",
  objectives: [
    "Select only the columns you need instead of SELECT *",
    "Filter rows with WHERE and combine conditions with AND / OR",
    "Sort results with ORDER BY ASC / DESC",
  ],
  parts: [
    part("select-where", "SELECT & WHERE", "1. Pick columns and filter rows", [
      p("Always list the exact columns you need. Filtering happens in WHERE before sorting in ORDER BY."),
      sql(
`SELECT customer_id, name, city, signup_date
FROM customers
WHERE state = 'CA'
ORDER BY signup_date ASC;`,
        {
          output:
`customer_id | name        | city          | signup_date
------------+-------------+---------------+------------
        104 | Maya Lin    | San Jose      | 2024-01-12
        118 | Omar Patel  | Los Angeles   | 2024-03-04`,
        },
      ),
    ]),
    part("dialects", "Date literals", "2. Date literals across dialects", [
      p("When filtering by a date in WHERE, ANSI DATE 'YYYY-MM-DD' works in PostgreSQL and Oracle, while MySQL also accepts quoted strings:"),
      sqlTabs(
        sql("SELECT order_id, order_date, order_total\nFROM orders\nWHERE order_date >= DATE '2025-01-01';"),
        sql("SELECT order_id, order_date, order_total\nFROM orders\nWHERE order_date >= '2025-01-01';"),
        sql("SELECT order_id, order_date, order_total\nFROM orders\nWHERE order_date >= DATE '2025-01-01';"),
      ),
    ]),
  ],
  mistakes: [
    warn("AND vs OR precedence", "AND binds tighter than OR. Always wrap OR conditions in parentheses when combining them with AND: WHERE state = 'CA' AND (channel = 'organic' OR channel = 'referral')."),
  ],
  exercises: [
    ex("m01-l1-ex1", "predict", "Predict sort order", "Which signup_date appears first when ORDER BY signup_date DESC is used?", "SELECT name, signup_date FROM customers ORDER BY signup_date DESC;", "The most recent signup_date appears first.", ["DESC sorts from highest/latest to lowest/earliest."], "SELECT name, signup_date FROM customers ORDER BY signup_date DESC;", "DESC puts the latest dates at the top."),
    ex("m01-l1-ex2", "fix", "Fix OR precedence", "Fix this query so it returns shipped orders only for CA or NY.", "SELECT order_id FROM orders WHERE status = 'shipped' AND state = 'CA' OR state = 'NY';", "Parentheses around state = 'CA' OR state = 'NY'", ["Without parentheses, all NY orders regardless of status are returned."], "SELECT order_id FROM orders WHERE status = 'shipped' AND (state = 'CA' OR state = 'NY');", "Parentheses ensure status = 'shipped' applies to both states."),
    ex("m01-l1-ex3", "complete", "Filter premium products", "Complete the query to list products in 'Electronics' priced above 100.", "SELECT product_id, product_name, list_price\nFROM products\nWHERE category = 'Electronics' ___ list_price > 100;", "AND", ["Use AND to require both conditions."], "SELECT product_id, product_name, list_price\nFROM products\nWHERE category = 'Electronics' AND list_price > 100;", "AND requires both conditions to be true."),
    ex("m01-l1-ex4", "build", "California mailing list", "Write a query returning customer_id, name, city, signup_date for state 'CA', oldest signups first.", "SELECT ___\nFROM customers\nWHERE ___\nORDER BY ___;", "Sorted CA customers", ["Use ORDER BY signup_date ASC."], "SELECT customer_id, name, city, signup_date\nFROM customers\nWHERE state = 'CA'\nORDER BY signup_date ASC;", "Filters to CA and sorts oldest signups first."),
    ex("m01-l1-ex5", "build", "High-value orders", "List order_id and order_total for orders >= 500, highest total first.", "SELECT ___\nFROM orders\nWHERE ___\nORDER BY ___;", "Orders >= 500 sorted DESC", ["Use ORDER BY order_total DESC."], "SELECT order_id, order_total\nFROM orders\nWHERE order_total >= 500\nORDER BY order_total DESC;", "Filters order_total >= 500 and sorts descending."),
    ex("m01-l1-ex6", "challenge", "Multi-column sort", "Sort orders by status alphabetically, then by order_total highest-to-lowest within each status.", "SELECT order_id, status, order_total FROM orders ORDER BY ___;", "status ASC, order_total DESC", ["Separate sort columns with a comma."], "SELECT order_id, status, order_total\nFROM orders\nORDER BY status ASC, order_total DESC;", "ORDER BY supports multiple columns with independent directions."),
  ],
  takeaways: [
    "Select explicit columns instead of SELECT *.",
    "Always parenthesize OR conditions when combined with AND.",
  ],
  next: { id: "m01-distinct-in-like", label: "Lesson 2: DISTINCT, IN, BETWEEN, and pattern matching", connection: "Filter lists, date ranges, and text patterns." },
});
