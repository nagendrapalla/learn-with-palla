import { createSeededDb, runSqlQuery, formatSqlRows } from "../scripts/lib/sql-content.mjs";

const db = createSeededDb();
const queries = [
  "SELECT COUNT(*) AS customers FROM customers",
  "SELECT COUNT(DISTINCT customer_id) AS buyers FROM orders",
  `SELECT COUNT(DISTINCT c.customer_id) AS kept_customers
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.customer_id
WHERE o.status = 'shipped'`,
  `SELECT COUNT(DISTINCT c.customer_id) AS kept_customers
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.customer_id AND o.status = 'shipped'`,
  `SELECT customer_id, name, signup_date
FROM customers
ORDER BY signup_date DESC, customer_id ASC
LIMIT 3`,
];
for (const q of queries) {
  console.log("\n" + q.split("\n")[0] + "...");
  console.log(formatSqlRows(runSqlQuery(db, q)));
}
