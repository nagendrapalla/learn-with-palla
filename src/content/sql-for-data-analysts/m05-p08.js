import { makeSqlPage, part, ul, sql } from "./_kit.js";

export default makeSqlPage({
  id: "m05-p08",
  number: 24,
  module: 5,
  kind: "project",
  eyebrow: "Module 5 · Project 8",
  title: "Project 8: Win-back list of customers with zero orders",
  subtitle: "Find customers who signed up but have never placed an order.",
  minutes: 15,
  introduction: "CRM wants a win-back list of customers who have never ordered, sorted by signup_date.",
  objectives: ["Use LEFT JOIN ... WHERE o.order_id IS NULL", "Verify no customer in the output has an order"],
  sections: [
    part("brief", "Brief", "1. Requirements", [
      ul(["Columns: customer_id, name, email, signup_date", "Only customers with zero orders"]),
    ]),
    part("solution", "Solution", "2. Worked solution", [
      sql(
`SELECT c.customer_id,
       c.name,
       LOWER(TRIM(c.email)) AS email,
       c.signup_date
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.customer_id
WHERE o.order_id IS NULL
ORDER BY c.signup_date ASC, c.customer_id ASC;`,
      ),
    ]),
  ],
  takeaways: ["Congratulations—you have completed Level 1: Beginner SQL!"],
  next: { id: "m05-overview", label: "Back to Module 5 overview", connection: "Level 2: Intermediate SQL is next." },
});
