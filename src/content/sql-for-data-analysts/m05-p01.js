import { makeSqlPage, part, p, ul, sql } from "./_kit.js";

export default makeSqlPage({
  id: "m05-p01",
  number: 17,
  module: 5,
  kind: "project",
  eyebrow: "Module 5 · Project 1",
  title: "Project 1: Regional customer mailing list",
  subtitle: "Build a clean, sorted mailing list for California customers.",
  minutes: 15,
  introduction: "Marketing needs a mailing list of all customers in California (`CA`), ordered by oldest signup first.",
  objectives: ["Filter by normalised state", "Sort deterministically by signup_date ASC, customer_id ASC"],
  sections: [
    part("brief", "Brief", "1. Requirements", [
      ul([
        "Columns: customer_id, name, email, city, signup_date",
        "Filter to state 'CA' (handling any lowercase or whitespace)",
        "Order by signup_date ASC, customer_id ASC",
      ]),
    ]),
    part("solution", "Solution", "2. Worked solution", [
      p("Standard SQL (works in PostgreSQL, MySQL, and Oracle):"),
      sql(
`SELECT customer_id,
       name,
       LOWER(TRIM(email)) AS email,
       city,
       signup_date
FROM customers
WHERE UPPER(TRIM(state)) = 'CA'
ORDER BY signup_date ASC, customer_id ASC;`,
      ),
    ]),
  ],
  takeaways: ["Always normalise text filters and break sort ties with a unique ID."],
  next: { id: "m05-p02", label: "Project 2: Top-10 premium product catalogue", connection: "Move on to Project 2." },
});
